"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCartLines } from "@/lib/supabase/cart-queries";
import {
  ORDER_CUTOFF_LABEL,
  isBeforeCutoff,
  orderableDeliveryDates,
  weekdayNameEs,
} from "@/lib/logistics/types";
import { planDays } from "@/lib/plan-pricing";
import { cartSubtotalCents, type CartLine } from "@/lib/cart";

export interface CartActionResult {
  error: string | null;
  /** Carrito actualizado (el cliente lo usa para reconciliar su estado). */
  lines: CartLine[];
}

export interface ConfirmExtraOrderResult extends CartActionResult {
  deliveryDate: string | null;
}

export interface DeliveryOptions {
  /** Si el usuario tiene una suscripcion activa (requisito para pedir). */
  hasSubscription: boolean;
  planName: string | null;
  /** Fechas (YYYY-MM-DD) que aun admiten pedidos, de la mas cercana en adelante. */
  dates: string[];
}

/** Cuantas fechas de entrega se ofrecen al confirmar un pedido. */
const DELIVERY_OPTIONS_COUNT = 6;

const MAX_QUANTITY = 20;

async function requireUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id ?? null };
}

const notLoggedIn: CartActionResult = {
  error: "Inicia sesión para usar el carrito.",
  lines: [],
};

/** Fija la cantidad de un producto en el carrito (0 lo elimina). */
export async function setCartQuantityAction(
  productId: string,
  quantity: number
): Promise<CartActionResult> {
  const { supabase, userId } = await requireUserId();
  if (!userId) return notLoggedIn;

  const nextQuantity = Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity)));

  const { error } =
    nextQuantity === 0
      ? await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", userId)
          .eq("product_id", productId)
      : await supabase
          .from("cart_items")
          .upsert(
            { user_id: userId, product_id: productId, quantity: nextQuantity },
            { onConflict: "user_id,product_id" }
          );

  if (error) {
    console.error("[setCartQuantityAction] Supabase error:", error);
    return { error: "No se pudo actualizar el carrito.", lines: await getCartLines(userId) };
  }

  return { error: null, lines: await getCartLines(userId) };
}

/** Suscripcion activa del usuario y los dias de reparto de su plan. */
async function getActivePlanDays(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
) {
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("id, subscription_plans ( name, delivery_days_of_week )")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!subscription) return null;
  return {
    planName: subscription.subscription_plans?.name ?? null,
    days: planDays(subscription.subscription_plans),
  };
}

/**
 * Fechas en las que el usuario puede recibir un pedido nuevo: dias de su plan
 * a partir de manana (o pasado manana si ya han pasado las 20:00).
 */
export async function getDeliveryOptionsAction(): Promise<DeliveryOptions> {
  const { supabase, userId } = await requireUserId();
  if (!userId) return { hasSubscription: false, planName: null, dates: [] };

  const plan = await getActivePlanDays(supabase, userId);
  if (!plan) return { hasSubscription: false, planName: null, dates: [] };

  return {
    hasSubscription: true,
    planName: plan.planName,
    dates: orderableDeliveryDates(plan.days, DELIVERY_OPTIONS_COUNT),
  };
}

/**
 * Convierte el carrito en un pedido para la fecha elegida. Solo se admiten
 * dias del plan del cliente y antes de la hora limite (20:00 del dia
 * anterior). Los precios se toman de la base de datos, no del cliente.
 */
export async function confirmExtraOrderAction(
  requestedDate?: string | null
): Promise<ConfirmExtraOrderResult> {
  const { supabase, userId } = await requireUserId();
  if (!userId) return { ...notLoggedIn, deliveryDate: null };

  const [lines, plan] = await Promise.all([
    getCartLines(userId),
    getActivePlanDays(supabase, userId),
  ]);

  const fail = (error: string): ConfirmExtraOrderResult => ({ error, lines, deliveryDate: null });

  if (lines.length === 0) return fail("Tu carrito está vacío.");
  if (!plan) {
    return fail("Necesitas una suscripción activa para recibir pedidos en casa.");
  }

  const deliveryDate =
    requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)
      ? requestedDate
      : (orderableDeliveryDates(plan.days, 1)[0] ?? null);

  if (!deliveryDate) {
    return fail("No hay fechas de entrega disponibles para tu plan.");
  }
  if (!isBeforeCutoff(deliveryDate)) {
    return fail(
      `Los pedidos se aceptan hasta las ${ORDER_CUTOFF_LABEL} del día anterior. Elige otra fecha.`
    );
  }
  if (!plan.days.includes(weekdayNameEs(deliveryDate) as (typeof plan.days)[number])) {
    return fail("Tu plan no incluye reparto ese día. Elige otra fecha.");
  }

  const { data: order, error: orderError } = await supabase
    .from("extra_orders")
    .insert({
      user_id: userId,
      status: "pending",
      total_cents: cartSubtotalCents(lines),
      delivery_date: deliveryDate,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error("[confirmExtraOrderAction] Supabase error:", orderError);
    return fail("No se pudo crear el pedido. Inténtalo de nuevo.");
  }

  const { error: itemsError } = await supabase.from("extra_order_items").insert(
    lines.map((line) => ({
      order_id: order.id,
      product_id: line.productId,
      quantity: line.quantity,
      price_cents: line.priceCents,
    }))
  );

  if (itemsError) {
    console.error("[confirmExtraOrderAction] Supabase error:", itemsError);
    await supabase.from("extra_orders").delete().eq("id", order.id);
    return fail("No se pudieron guardar los productos del pedido. Inténtalo de nuevo.");
  }

  await supabase.from("cart_items").delete().eq("user_id", userId);

  revalidatePath("/perfil");
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin/logistica");
  return { error: null, lines: [], deliveryDate };
}

/**
 * Cancela un pedido pendiente del usuario y devuelve sus productos al
 * carrito (sumando a lo que ya hubiera). Solo hasta la hora limite (20:00
 * del dia anterior a la entrega).
 */
export async function cancelExtraOrderAction(orderId: string): Promise<CartActionResult> {
  const { supabase, userId } = await requireUserId();
  if (!userId) return notLoggedIn;

  const { data: order } = await supabase
    .from("extra_orders")
    .select("id, status, delivery_date, extra_order_items ( product_id, quantity )")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!order || order.status !== "pending") {
    return { error: "Este pedido ya no se puede cancelar.", lines: await getCartLines(userId) };
  }
  if (!isBeforeCutoff(order.delivery_date)) {
    return {
      error: `Los pedidos solo se pueden cancelar hasta las ${ORDER_CUTOFF_LABEL} del día anterior.`,
      lines: await getCartLines(userId),
    };
  }

  const { error: cancelError } = await supabase
    .from("extra_orders")
    .update({ status: "cancelled" })
    .eq("id", order.id)
    .eq("user_id", userId)
    .eq("status", "pending");

  if (cancelError) {
    console.error("[cancelExtraOrderAction] Supabase error:", cancelError);
    return { error: "No se pudo cancelar el pedido.", lines: await getCartLines(userId) };
  }

  const { data: cartRows } = await supabase
    .from("cart_items")
    .select("product_id, quantity")
    .eq("user_id", userId);
  const current = new Map((cartRows ?? []).map((row) => [row.product_id, row.quantity]));

  const returned = new Map<string, number>();
  for (const item of order.extra_order_items) {
    returned.set(item.product_id, (returned.get(item.product_id) ?? 0) + item.quantity);
  }

  let cartError = null;
  if (returned.size > 0) {
    ({ error: cartError } = await supabase.from("cart_items").upsert(
      Array.from(returned, ([productId, quantity]) => ({
        user_id: userId,
        product_id: productId,
        quantity: Math.min(MAX_QUANTITY, (current.get(productId) ?? 0) + quantity),
      })),
      { onConflict: "user_id,product_id" }
    ));
    if (cartError) console.error("[cancelExtraOrderAction] cart upsert error:", cartError);
  }

  revalidatePath("/perfil");
  revalidatePath("/plan");
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin/logistica");
  return {
    error: cartError
      ? "Pedido cancelado, pero no se pudieron devolver los productos al carrito."
      : null,
    lines: await getCartLines(userId),
  };
}

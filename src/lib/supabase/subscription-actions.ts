"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { planDays } from "@/lib/plan-pricing";

export interface SubscriptionActionState {
  error: string | null;
}

async function getActivePlan(supabase: Awaited<ReturnType<typeof createClient>>, planId: string) {
  if (!planId) return null;
  const { data } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("id", planId)
    .eq("is_active", true)
    .maybeSingle();
  return data;
}

/**
 * Alta de la suscripcion (cuota mensual). No incluye productos: el cliente
 * los pide despues desde el catalogo. Los dias de reparto del perfil se fijan
 * a los del plan (L-V o L-D) y son los que admiten pedidos.
 */
export async function createSubscriptionAction(
  _prevState: SubscriptionActionState,
  formData: FormData
): Promise<SubscriptionActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/plan");
  }

  const plan = await getActivePlan(supabase, String(formData.get("planId") ?? ""));
  if (!plan) {
    return { error: "Selecciona un plan para continuar." };
  }

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", user.id)
    .in("status", ["active", "paused", "past_due"])
    .limit(1)
    .maybeSingle();

  if (existing) {
    return { error: "Ya tienes una suscripción en curso. Puedes cambiar de plan desde Mi plan." };
  }

  const { error: subscriptionError } = await supabase
    .from("subscriptions")
    .insert({ user_id: user.id, plan_id: plan.id, status: "active" });

  if (subscriptionError) {
    console.error("[createSubscriptionAction] Supabase error:", subscriptionError);
    return { error: "No se pudo crear la suscripción. Inténtalo de nuevo." };
  }

  await supabase.from("profiles").update({ delivery_days: planDays(plan) }).eq("id", user.id);

  revalidatePath("/perfil");
  revalidatePath("/plan");
  redirect("/plan?bienvenida=1");
}

async function updateOwnSubscriptionStatus(subscriptionId: string, status: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await supabase
    .from("subscriptions")
    .update({ status })
    .eq("id", subscriptionId)
    .eq("user_id", user.id);

  revalidatePath("/perfil");
  revalidatePath("/plan");
}

export async function pauseSubscriptionAction(subscriptionId: string) {
  await updateOwnSubscriptionStatus(subscriptionId, "paused");
}

export async function resumeSubscriptionAction(subscriptionId: string) {
  await updateOwnSubscriptionStatus(subscriptionId, "active");
}

export async function cancelSubscriptionAction(subscriptionId: string) {
  await updateOwnSubscriptionStatus(subscriptionId, "cancelled");
}

/** Cambia la suscripcion del usuario a otro plan (Hogar <-> Hogar Plus). */
export async function changePlanAction(
  subscriptionId: string,
  _prevState: SubscriptionActionState,
  formData: FormData
): Promise<SubscriptionActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/plan");
  }

  const plan = await getActivePlan(supabase, String(formData.get("planId") ?? ""));
  if (!plan) {
    return { error: "Selecciona un plan disponible." };
  }

  const { data: updated, error: planError } = await supabase
    .from("subscriptions")
    .update({ plan_id: plan.id })
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (planError || !updated) {
    console.error("[changePlanAction] Supabase error:", planError);
    return { error: "No se pudo cambiar de plan. Inténtalo de nuevo." };
  }

  await supabase.from("profiles").update({ delivery_days: planDays(plan) }).eq("id", user.id);

  revalidatePath("/perfil");
  revalidatePath("/plan");
  return { error: null };
}

/**
 * Cambia el estado de la suscripcion de CUALQUIER usuario. Pensada para el
 * panel admin: no filtra por user_id, se apoya en la RLS de subscriptions
 * ("... or public.is_admin()") para autorizar o rechazar la operacion.
 */
export async function adminSetSubscriptionStatusAction(
  subscriptionId: string,
  status: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await supabase.from("subscriptions").update({ status }).eq("id", subscriptionId);

  revalidatePath("/admin/suscriptores");
}

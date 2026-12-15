"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { deliveryModeDays, parseDeliveryMode } from "@/lib/constants";

export interface PlanActionState {
  error: string | null;
}

/**
 * Plan = cuota mensual de acceso al reparto. Los productos se cobran aparte
 * en cada pedido, asi que el plan solo define precio, dias y ventajas.
 */
const planSchema = z.object({
  name: z.string().trim().min(1, "El nombre del plan es obligatorio."),
  description: z.string().trim().max(280, "La descripción debe ser corta (máx. 280 caracteres)."),
  monthlyPrice: z.preprocess(
    (value) => String(value ?? "").trim().replace(",", "."),
    z.coerce
      .number({ error: "Introduce una cuota mensual válida." })
      .min(0, "La cuota no puede ser negativa.")
  ),
  deliveryMode: z.enum(["weekdays", "full_week"], { error: "Elige los días de reparto." }),
  features: z.array(z.string().trim().min(1)).max(8, "Máximo 8 ventajas por plan."),
  isActive: z.boolean(),
});

function readPlanForm(formData: FormData) {
  const result = planSchema.safeParse({
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    monthlyPrice: formData.get("monthlyPrice"),
    deliveryMode: parseDeliveryMode(formData.get("deliveryMode")),
    features: String(formData.get("features") ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    isActive: formData.get("isActive") === "on",
  });

  if (!result.success) {
    return { error: result.error.issues[0]?.message ?? "Datos del plan no válidos.", values: null };
  }

  const { name, description, monthlyPrice, deliveryMode, features, isActive } = result.data;

  return {
    error: null,
    values: {
      name,
      description: description || null,
      price_cents: Math.round(monthlyPrice * 100),
      delivery_days_of_week: deliveryModeDays(deliveryMode),
      features,
      delivery_frequency: "mensual",
      is_active: isActive,
      // Columnas del modelo anterior (barras por entrega y precios
      // semanales): ya no se usan.
      max_breads: 0,
      weekly_price_cents: null,
      price_weekdays_cents: null,
      price_full_week_cents: null,
      promo_weekdays_cents: null,
      promo_full_week_cents: null,
      commercial_day_price_cents: null,
      commercial_day_promo_cents: null,
      promo_active: false,
    },
  };
}

export async function createPlanAction(
  _prevState: PlanActionState,
  formData: FormData
): Promise<PlanActionState> {
  const { error: validationError, values } = readPlanForm(formData);
  if (!values) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase.from("subscription_plans").insert(values);

  if (error) {
    console.error("[createPlanAction] Supabase error:", error);
    return { error: "No se pudo crear el plan. Inténtalo de nuevo." };
  }

  revalidatePath("/admin/planes");
  revalidatePath("/plan");
  revalidatePath("/");
  return { error: null };
}

export async function updatePlanAction(
  planId: string,
  _prevState: PlanActionState,
  formData: FormData
): Promise<PlanActionState> {
  const { error: validationError, values } = readPlanForm(formData);
  if (!values) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase.from("subscription_plans").update(values).eq("id", planId);

  if (error) {
    console.error("[updatePlanAction] Supabase error:", error);
    return { error: "No se pudo actualizar el plan. Inténtalo de nuevo." };
  }

  revalidatePath("/admin/planes");
  revalidatePath("/plan");
  revalidatePath("/");
  return { error: null };
}

export async function deletePlanAction(planId: string): Promise<PlanActionState> {
  const supabase = await createClient();
  const { error } = await supabase.from("subscription_plans").delete().eq("id", planId);

  if (error) {
    console.error("[deletePlanAction] Supabase error:", error);
    // 23503: subscriptions.plan_id referencia el plan (on delete restrict).
    return {
      error:
        error.code === "23503"
          ? "Este plan tiene suscripciones asociadas. Desactívalo en lugar de eliminarlo."
          : "No se pudo eliminar el plan. Inténtalo de nuevo.",
    };
  }

  revalidatePath("/admin/planes");
  revalidatePath("/plan");
  revalidatePath("/");
  return { error: null };
}

export async function togglePlanActiveAction(planId: string, nextActive: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("subscription_plans")
    .update({ is_active: nextActive })
    .eq("id", planId);
  if (error) {
    console.error("[togglePlanActiveAction] Supabase error:", error);
  }
  revalidatePath("/admin/planes");
  revalidatePath("/plan");
  revalidatePath("/");
}

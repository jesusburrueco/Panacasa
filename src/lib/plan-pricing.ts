import {
  ALL_DAYS,
  WEEKDAYS,
  deliveryModeFromDays,
  sortDays,
  type DayOfWeek,
  type DeliveryMode,
} from "@/lib/constants";
import type { Tables } from "@/lib/supabase/types";

type Plan = Tables<"subscription_plans">;

/**
 * Modelo delivery: cada plan es una cuota mensual (price_cents) que da acceso
 * al reparto a domicilio en unos dias concretos (delivery_days_of_week). Los
 * productos se pagan por separado en cada pedido.
 *
 *  - PanAcasa Hogar:      lunes a viernes.
 *  - PanAcasa Hogar Plus: lunes a domingo.
 */
export type PlanModality = DeliveryMode;

export const PLAN_MODALITIES: { value: PlanModality; label: string; short: string }[] = [
  { value: "weekdays", label: "Lunes a viernes", short: "L-V" },
  { value: "full_week", label: "Lunes a domingo", short: "L-D" },
];

export function modalityLabel(modality: PlanModality): string {
  return PLAN_MODALITIES.find((m) => m.value === modality)?.label ?? modality;
}

export function modalityDays(modality: PlanModality): DayOfWeek[] {
  return [...(modality === "full_week" ? ALL_DAYS : WEEKDAYS)];
}

/** Modalidad de un conjunto de dias: cualquier dia de fin de semana -> L-D. */
export function modalityFromDays(days: readonly string[] | null | undefined): PlanModality {
  return days?.some((day) => day === "sabado" || day === "domingo") ? "full_week" : "weekdays";
}

/** Dias de reparto que incluye un plan (lunes a viernes si no define ninguno). */
export function planDays(plan: Pick<Plan, "delivery_days_of_week"> | null | undefined): DayOfWeek[] {
  const days = sortDays(plan?.delivery_days_of_week ?? []);
  return days.length > 0 ? days : [...WEEKDAYS];
}

export function planModality(plan: Pick<Plan, "delivery_days_of_week"> | null | undefined): PlanModality {
  return deliveryModeFromDays(planDays(plan)) ?? modalityFromDays(planDays(plan));
}

/** "Lunes a viernes", "Lunes a domingo" o la lista de dias del plan. */
export function planDaysLabel(plan: Pick<Plan, "delivery_days_of_week"> | null | undefined): string {
  const days = planDays(plan);
  const mode = deliveryModeFromDays(days);
  if (mode) return modalityLabel(mode);
  return days.map((day) => day.charAt(0).toUpperCase() + day.slice(1)).join(", ");
}

/** Cuota mensual del plan en centimos. */
export function planMonthlyCents(plan: Pick<Plan, "price_cents"> | null | undefined): number {
  return plan?.price_cents ?? 0;
}

/** Ordena los planes de la cuota mas barata a la mas cara. */
export function sortPlansByPrice<T extends Pick<Plan, "price_cents">>(plans: T[]): T[] {
  return [...plans].sort((a, b) => a.price_cents - b.price_cents);
}

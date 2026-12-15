import { cn } from "@/lib/utils";
import { planDaysLabel, planMonthlyCents } from "@/lib/plan-pricing";
import type { Tables } from "@/lib/supabase/types";
import { PlanPriceTag } from "./PlanPriceTag";

type Plan = Tables<"subscription_plans">;

export const PRODUCTS_PAID_SEPARATELY = "Productos abonados por separado.";

/** Ventajas del plan; si el admin no ha escrito ninguna, se usan los dias. */
export function planFeatures(plan: Plan): string[] {
  return plan.features?.length ? plan.features : [planDaysLabel(plan), "Entregas a domicilio"];
}

function PlanCardBody({ plan, badge }: { plan: Plan; badge?: string }) {
  return (
    <>
      <div className="pr-8">
        {badge && (
          <span className="mb-2 inline-block rounded-full bg-tertiary px-2.5 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wide text-on-tertiary">
            {badge}
          </span>
        )}
        <h3 className="font-heading text-headline-sm text-on-surface">{plan.name}</h3>
        {plan.description && (
          <p className="mt-1 font-sans text-label-sm text-on-surface-variant">{plan.description}</p>
        )}
      </div>

      <PlanPriceTag monthlyCents={planMonthlyCents(plan)} />

      <div className="flex flex-1 flex-col gap-4 border-t border-outline-variant pt-4">
        <ul className="space-y-2.5 font-sans text-body-md text-on-surface">
          {planFeatures(plan).map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <span className="material-symbols-outlined icon-fill mt-0.5 text-[20px] text-primary">
                check_circle
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <p className="mt-auto font-sans text-label-sm text-on-surface-variant">
          {PRODUCTS_PAID_SEPARATELY}
        </p>
      </div>
    </>
  );
}

/**
 * Tarjeta de un plan (cuota mensual + ventajas). Con `onSelect` funciona como
 * radio seleccionable; sin el, es una tarjeta informativa (portada).
 */
export function PlanCard({
  plan,
  selected = false,
  onSelect,
  name = "plan",
  badge,
  className,
}: {
  plan: Plan;
  selected?: boolean;
  onSelect?: () => void;
  name?: string;
  badge?: string;
  className?: string;
}) {
  const base =
    "relative flex h-full flex-col gap-4 rounded-xl border p-5 transition-all md:p-7";

  if (!onSelect) {
    return (
      <article className={cn(base, "border-outline-variant bg-surface", className)}>
        <PlanCardBody plan={plan} badge={badge} />
      </article>
    );
  }

  return (
    <label
      className={cn(
        base,
        "cursor-pointer hover:shadow-soft-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary",
        selected
          ? "border-primary bg-primary-fixed/40 ring-2 ring-primary"
          : "border-outline-variant bg-surface",
        className
      )}
    >
      <input
        type="radio"
        name={name}
        value={plan.id}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      {selected && (
        <span className="material-symbols-outlined icon-fill absolute right-4 top-4 text-primary">
          check_circle
        </span>
      )}
      <PlanCardBody plan={plan} badge={badge} />
    </label>
  );
}

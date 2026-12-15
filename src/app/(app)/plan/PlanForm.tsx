"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { PlanCard } from "@/components/plan/PlanCard";
import { formatPrice } from "@/lib/utils";
import type { Tables } from "@/lib/supabase/types";
import {
  createSubscriptionAction,
  type SubscriptionActionState,
} from "@/lib/supabase/subscription-actions";

type Plan = Tables<"subscription_plans">;

const initialState: SubscriptionActionState = { error: null };

export function PlanForm({ plans, preselectedPlanId }: { plans: Plan[]; preselectedPlanId?: string }) {
  const [planId, setPlanId] = useState(
    () => plans.find((plan) => plan.id === preselectedPlanId)?.id ?? plans[0]?.id ?? ""
  );
  const [state, formAction, isPending] = useActionState(createSubscriptionAction, initialState);
  const selectedPlan = plans.find((plan) => plan.id === planId);

  return (
    <form action={formAction} className="space-y-10">
      <input type="hidden" name="planId" value={planId} />

      {state.error && (
        <p
          role="alert"
          className="rounded bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container"
        >
          {state.error}
        </p>
      )}

      {plans.length === 0 ? (
        <p className="text-center font-sans text-body-md text-on-surface-variant">
          No hay planes disponibles en este momento.
        </p>
      ) : (
        <div role="radiogroup" aria-label="Planes" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              selected={plan.id === planId}
              onSelect={() => setPlanId(plan.id)}
            />
          ))}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={isPending || !selectedPlan}>
        {isPending
          ? "Guardando..."
          : selectedPlan
            ? `Suscribirme por ${formatPrice(selectedPlan.price_cents)}/mes`
            : "Elige un plan"}
      </Button>
    </form>
  );
}

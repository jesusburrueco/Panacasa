"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { PlanCard } from "@/components/plan/PlanCard";
import type { Tables } from "@/lib/supabase/types";
import {
  changePlanAction,
  type SubscriptionActionState,
} from "@/lib/supabase/subscription-actions";

type Plan = Tables<"subscription_plans">;

const initialState: SubscriptionActionState = { error: null };

export function ChangePlanPanel({
  subscriptionId,
  currentPlanId,
  plans,
}: {
  subscriptionId: string;
  currentPlanId: string | null;
  plans: Plan[];
}) {
  const [open, setOpen] = useState(false);
  const [planId, setPlanId] = useState("");
  const [state, formAction, isPending] = useActionState(
    changePlanAction.bind(null, subscriptionId),
    initialState
  );
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !isPending && !state.error) {
      setOpen(false);
      setPlanId("");
    }
    wasPending.current = isPending;
  }, [isPending, state.error]);

  const currentPlan = plans.find((plan) => plan.id === currentPlanId);
  const selectedPlan = plans.find((plan) => plan.id === planId);
  const direction =
    !selectedPlan || !currentPlan || selectedPlan.price_cents === currentPlan.price_cents
      ? "Cambiar"
      : selectedPlan.price_cents > currentPlan.price_cents
        ? "Mejorar"
        : "Reducir";

  if (!open) {
    return (
      <Button type="button" size="md" onClick={() => setOpen(true)}>
        <span className="material-symbols-outlined">swap_horiz</span>
        Cambiar de plan
      </Button>
    );
  }

  return (
    <form action={formAction} className="space-y-6 rounded-lg bg-surface-container p-6 shadow-soft md:p-8">
      <input type="hidden" name="planId" value={planId} />

      <div>
        <h2 className="font-heading text-headline-sm text-on-surface">Cambiar de plan</h2>
        <p className="font-sans text-body-md text-on-surface-variant">
          Elige el plan que mejor se adapte a tu familia. Tus días de reparto se ajustarán al
          nuevo plan.
        </p>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container"
        >
          {state.error}
        </p>
      )}

      <div role="radiogroup" aria-label="Planes disponibles" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            name="newPlan"
            badge={plan.id === currentPlanId ? "Plan actual" : undefined}
            selected={plan.id === planId}
            onSelect={() => setPlanId(plan.id === currentPlanId ? "" : plan.id)}
          />
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Cerrar
        </Button>
        <Button type="submit" disabled={isPending || !planId}>
          {isPending ? "Guardando..." : `${direction} plan`}
        </Button>
      </div>
    </form>
  );
}

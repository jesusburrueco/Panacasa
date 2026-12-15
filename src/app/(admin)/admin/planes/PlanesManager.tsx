"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { cn, formatPrice } from "@/lib/utils";
import type { Tables } from "@/lib/supabase/types";
import { DAYS_OF_WEEK, type DayOfWeek, type DeliveryMode } from "@/lib/constants";
import { DeliveryModeSelector } from "@/components/shared/DeliveryModeSelector";
import { planFeatures } from "@/components/plan/PlanCard";
import {
  createPlanAction,
  deletePlanAction,
  togglePlanActiveAction,
  updatePlanAction,
  type PlanActionState,
} from "@/lib/supabase/plan-actions";
import { planDays, planDaysLabel, planModality } from "@/lib/plan-pricing";

type Plan = Tables<"subscription_plans">;

const initialState: PlanActionState = { error: null };

const inputClass =
  "mt-1 block w-full rounded-lg border border-outline-variant bg-surface p-3 font-sans text-body-md shadow-inset focus:border-primary focus:ring-2 focus:ring-primary";

export function PlanesManager({ plans }: { plans: Plan[] }) {
  const [modalPlan, setModalPlan] = useState<Plan | null | undefined>(undefined);
  const [isToggling, startToggle] = useTransition();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <InfoNotice />
        <button
          type="button"
          onClick={() => setModalPlan(null)}
          className="flex shrink-0 items-center justify-center gap-3 rounded-full bg-primary px-8 py-4 font-sans text-label-md text-on-primary shadow-soft-lg transition-all hover:scale-105 active:scale-95"
        >
          <span className="material-symbols-outlined">add</span>
          Crear Plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-lg bg-surface-container-low p-12 text-center shadow-soft">
          <span className="material-symbols-outlined mb-4 text-5xl text-outline">
            event_repeat
          </span>
          <p className="font-sans text-body-lg text-on-surface-variant">
            Todavía no hay planes. Crea el primero para que tus clientes puedan suscribirse.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-surface-container-low shadow-soft">
          {/* Cabecera de tabla (solo desktop) */}
          <div className="hidden grid-cols-[2fr_1fr_1.6fr_2fr_1fr_auto] gap-4 border-b border-outline-variant px-6 py-4 lg:grid">
            {["Plan", "Cuota", "Días de reparto", "Ventajas", "Estado", ""].map(
              (heading) => (
                <span
                  key={heading}
                  className="font-sans text-label-sm uppercase tracking-widest text-on-surface-variant"
                >
                  {heading}
                </span>
              )
            )}
          </div>

          <ul className="divide-y divide-outline-variant/50">
            {plans.map((plan) => {
              const days = planDays(plan);
              return (
                <li
                  key={plan.id}
                  className={cn(
                    "grid grid-cols-1 gap-4 px-6 py-5 transition-colors hover:bg-surface-container lg:grid-cols-[2fr_1fr_1.6fr_2fr_1fr_auto] lg:items-center",
                    !plan.is_active && "opacity-60"
                  )}
                >
                  <div>
                    <h3 className="font-heading text-headline-sm text-on-surface">{plan.name}</h3>
                    {plan.description && (
                      <p className="line-clamp-2 font-sans text-label-sm text-on-surface-variant">
                        {plan.description}
                      </p>
                    )}
                  </div>

                  <p className="font-sans text-label-md text-on-surface">
                    <span className="font-heading text-headline-sm">{formatPrice(plan.price_cents)}</span>
                    <span className="text-on-surface-variant"> /mes</span>
                  </p>

                  <div className="space-y-2">
                    <DayChips days={days} />
                    <p className="font-sans text-label-sm text-on-surface-variant">
                      {planDaysLabel(plan)}
                    </p>
                  </div>

                  <ul className="space-y-1 font-sans text-label-sm text-on-surface-variant">
                    {planFeatures(plan).map((feature) => (
                      <li key={feature} className="flex items-start gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-primary-container">
                          check
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <label className="relative inline-flex w-fit cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={plan.is_active}
                      disabled={isToggling}
                      onChange={() =>
                        startToggle(() => {
                          togglePlanActiveAction(plan.id, !plan.is_active);
                        })
                      }
                    />
                    <div className="relative h-6 w-11 rounded-full bg-surface-variant transition-colors peer-checked:bg-green-500" />
                    <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
                    <span className="font-sans text-label-sm text-on-surface-variant">
                      {plan.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </label>

                  <div className="flex gap-1 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => setModalPlan(plan)}
                      aria-label={`Editar ${plan.name}`}
                      className="rounded-full p-2 text-primary transition-colors hover:bg-surface-variant"
                    >
                      <span className="material-symbols-outlined">edit</span>
                    </button>
                    <DeletePlanButton plan={plan} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {modalPlan !== undefined && (
        <PlanModal plan={modalPlan} onClose={() => setModalPlan(undefined)} />
      )}
    </div>
  );
}

function InfoNotice() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-tertiary/30 bg-tertiary-fixed/40 px-5 py-4">
      <span className="material-symbols-outlined text-tertiary">info</span>
      <p className="font-sans text-label-md text-on-surface">
        La cuota mensual da acceso al reparto a domicilio en los días del plan. Los productos se
        abonan por separado en cada pedido.
      </p>
    </div>
  );
}

function DayChips({ days }: { days: readonly DayOfWeek[] }) {
  return (
    <div className="flex gap-1">
      {DAYS_OF_WEEK.map((day) => {
        const selected = days.includes(day.value);
        return (
          <span
            key={day.value}
            title={day.label}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full font-sans text-[12px] font-semibold",
              selected
                ? "bg-primary text-on-primary"
                : "bg-surface-container-highest text-outline"
            )}
          >
            {day.short}
          </span>
        );
      })}
    </div>
  );
}

function DeletePlanButton({ plan }: { plan: Plan }) {
  const [isDeleting, startDelete] = useTransition();

  const handleDelete = () => {
    if (!confirm(`¿Eliminar el plan "${plan.name}"? Esta acción no se puede deshacer.`)) return;
    startDelete(async () => {
      const { error } = await deletePlanAction(plan.id);
      if (error) alert(error);
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      aria-label={`Eliminar ${plan.name}`}
      className="rounded-full p-2 text-error transition-colors hover:bg-error-container disabled:opacity-40"
    >
      <span className="material-symbols-outlined">
        {isDeleting ? "hourglass_empty" : "delete"}
      </span>
    </button>
  );
}

function PlanModal({ plan, onClose }: { plan: Plan | null; onClose: () => void }) {
  const action = plan ? updatePlanAction.bind(null, plan.id) : createPlanAction;
  const [state, formAction, isPending] = useActionState(action, initialState);
  const wasPending = useRef(false);

  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(() =>
    plan ? planModality(plan) : "weekdays"
  );

  useEffect(() => {
    if (wasPending.current && !isPending && !state.error) {
      onClose();
    }
    wasPending.current = isPending;
  }, [isPending, state.error, onClose]);

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-modal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-surface-container-low shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-outline-variant p-6">
          <h3 id="plan-modal-title" className="font-heading text-headline-sm text-on-surface">
            {plan ? "Editar Plan" : "Crear Plan"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full p-2 transition-colors hover:bg-surface-variant"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form action={formAction} className="space-y-6 p-6">
          {state.error && (
            <p
              role="alert"
              className="rounded bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container"
            >
              {state.error}
            </p>
          )}

          <label className="block">
            <span className="font-sans text-label-md text-on-surface-variant">Nombre del plan</span>
            <input
              name="name"
              type="text"
              required
              placeholder="PanAcasa Hogar"
              defaultValue={plan?.name}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="font-sans text-label-md text-on-surface-variant">
              Cuota mensual (€/mes)
            </span>
            <input
              name="monthlyPrice"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="6.90"
              defaultValue={plan ? (plan.price_cents / 100).toFixed(2) : undefined}
              className={inputClass}
            />
          </label>

          <fieldset>
            <legend className="mb-2 font-sans text-label-md text-on-surface-variant">
              Días de reparto
            </legend>
            <DeliveryModeSelector name="deliveryMode" value={deliveryMode} onChange={setDeliveryMode} />
          </fieldset>

          <label className="block">
            <span className="font-sans text-label-md text-on-surface-variant">
              Ventajas (una por línea)
            </span>
            <textarea
              name="features"
              rows={4}
              placeholder={"Lunes a viernes\nEntregas a domicilio\nAcceso a todo el catálogo"}
              defaultValue={plan?.features?.join("\n") ?? ""}
              className={inputClass}
            />
            <span className="mt-1 block font-sans text-label-sm text-outline">
              Se muestran con un check en la tarjeta del plan. Debajo siempre aparece
              &quot;Productos abonados por separado.&quot;
            </span>
          </label>

          <label className="block">
            <span className="font-sans text-label-md text-on-surface-variant">
              Descripción corta
            </span>
            <textarea
              name="description"
              rows={2}
              maxLength={280}
              placeholder="Recibe tus pedidos en casa de lunes a viernes."
              defaultValue={plan?.description ?? ""}
              className={inputClass}
            />
          </label>

          <label className="flex items-center gap-3">
            <input
              name="isActive"
              type="checkbox"
              defaultChecked={plan?.is_active ?? true}
              className="h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span className="font-sans text-label-md text-on-surface-variant">
              Plan activo (visible para los clientes)
            </span>
          </label>

          <div className="flex justify-end gap-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-primary px-6 py-3 font-sans text-label-md text-primary transition-colors hover:bg-surface-variant"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-primary px-8 py-3 font-sans text-label-md text-on-primary shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
            >
              {isPending ? "Guardando..." : plan ? "Guardar Cambios" : "Crear Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

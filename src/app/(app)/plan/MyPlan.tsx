import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PlanPriceTag } from "@/components/plan/PlanPriceTag";
import { PRODUCTS_PAID_SEPARATELY, planFeatures } from "@/components/plan/PlanCard";
import { cn } from "@/lib/utils";
import { DAYS_OF_WEEK } from "@/lib/constants";
import { planDays, planDaysLabel, planMonthlyCents } from "@/lib/plan-pricing";
import { ORDER_CUTOFF_LABEL, formatDateEs, nextOrderDeliveryDate } from "@/lib/logistics/types";
import type { Tables } from "@/lib/supabase/types";
import {
  pauseSubscriptionAction,
  resumeSubscriptionAction,
} from "@/lib/supabase/subscription-actions";
import { ChangePlanPanel } from "./ChangePlanPanel";
import { PendingExtraOrders } from "@/components/cart/PendingExtraOrders";
import type { PendingExtraOrder } from "@/lib/supabase/cart-queries";
import { CancelSubscriptionButton } from "./CancelSubscriptionButton";

type Plan = Tables<"subscription_plans">;

export interface MyPlanSubscription {
  id: string;
  status: string;
  subscription_plans: Plan | null;
}

const statusLabel: Record<string, { label: string; className: string }> = {
  active: { label: "Activa", className: "bg-primary text-on-primary" },
  paused: { label: "Pausada", className: "bg-tertiary-fixed text-on-tertiary-fixed" },
  past_due: { label: "Pago pendiente", className: "bg-error-container text-on-error-container" },
};

export function MyPlan({
  subscription,
  plans,
  orders,
  today,
  welcome = false,
}: {
  subscription: MyPlanSubscription;
  plans: Plan[];
  orders: PendingExtraOrder[];
  today: string;
  welcome?: boolean;
}) {
  const plan = subscription.subscription_plans;
  const days = planDays(plan);
  const status = statusLabel[subscription.status];
  const nextDate = subscription.status === "active" ? nextOrderDeliveryDate(days) : null;

  return (
    <main className="mx-auto w-full max-w-5xl px-margin-mobile py-section-gap md:px-margin-desktop">
      <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="mb-2 font-heading text-display-lg-mobile text-on-surface md:text-display-lg">
            Mi plan
          </h1>
          <p className="font-sans text-body-lg text-on-surface-variant">
            Revisa tu suscripción, haz tus pedidos o pausa el servicio cuando lo necesites.
          </p>
        </div>
        <Link
          href="/perfil"
          className="flex w-fit items-center gap-2 font-sans text-label-md text-primary hover:underline"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          Volver a mi perfil
        </Link>
      </div>

      {welcome && (
        <div
          role="status"
          className="mb-gutter flex items-start gap-3 rounded-lg border border-green-600/30 bg-green-600/10 p-5"
        >
          <span className="material-symbols-outlined text-green-700">celebration</span>
          <p className="font-sans text-body-md text-green-800">
            ¡Bienvenido a PanAcasa! Tu suscripción ya está activa. Elige tus productos en el
            catálogo antes de las {ORDER_CUTOFF_LABEL} y te los llevamos a casa al día siguiente.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
        {/* Resumen del plan */}
        <section className="lg:col-span-5">
          <div className="h-full rounded-lg border border-tertiary-fixed-dim/30 bg-tertiary-fixed p-6 text-on-tertiary-fixed shadow-soft md:p-8">
            <div className="mb-6 flex items-start justify-between">
              <span
                className={cn(
                  "rounded-full px-3 py-1 font-sans text-label-sm uppercase tracking-widest",
                  status?.className
                )}
              >
                {status?.label ?? subscription.status}
              </span>
              <span
                className="material-symbols-outlined text-2xl text-on-tertiary-fixed-variant"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                stars
              </span>
            </div>

            <h2 className="mb-4 font-heading text-headline-md">{plan?.name ?? "Plan"}</h2>
            <PlanPriceTag monthlyCents={planMonthlyCents(plan)} size="lg" className="mb-6" />

            {plan && (
              <ul className="space-y-2 border-t border-on-tertiary-fixed/15 pt-6 font-sans text-body-md">
                {planFeatures(plan).map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span className="material-symbols-outlined mt-0.5 text-[20px]">check</span>
                    {feature}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 font-sans text-label-sm opacity-80">{PRODUCTS_PAID_SEPARATELY}</p>
          </div>
        </section>

        <div className="flex flex-col gap-gutter lg:col-span-7">
          {/* Hacer pedido */}
          <section>
            <Card className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="material-symbols-outlined flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
                  schedule
                </span>
                <div>
                  <h2 className="font-heading text-headline-sm text-on-surface">Haz tu pedido</h2>
                  <p className="font-sans text-body-md text-on-surface-variant">
                    Pide hasta las <strong className="text-on-surface">{ORDER_CUTOFF_LABEL}</strong>{" "}
                    del día anterior y lo recibes en casa.
                    {nextDate && (
                      <>
                        {" "}
                        Próxima entrega disponible:{" "}
                        <strong className="text-on-surface">{formatDateEs(nextDate)}</strong>.
                      </>
                    )}
                  </p>
                </div>
              </div>
              {subscription.status === "active" ? (
                <Link
                  href="/catalogo"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-sans text-label-md text-on-primary shadow-soft transition-all hover:brightness-110 active:scale-95"
                >
                  <span className="material-symbols-outlined">storefront</span>
                  Ir al catálogo
                </Link>
              ) : (
                <p className="rounded bg-surface-container-high px-4 py-3 font-sans text-label-md text-on-surface-variant">
                  Reanuda tu suscripción para volver a hacer pedidos.
                </p>
              )}
            </Card>
          </section>

          <PendingExtraOrders orders={orders} today={today} />

          {/* Dias de entrega */}
          <section>
            <h2 className="mb-4 font-heading text-headline-sm text-on-surface">Días de reparto</h2>
            <Card className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => (
                  <span
                    key={day.value}
                    title={day.label}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full font-sans text-label-md",
                      days.includes(day.value)
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container-highest text-outline"
                    )}
                  >
                    {day.short}
                  </span>
                ))}
              </div>
              <p className="font-sans text-body-md text-on-surface-variant">
                Tu plan incluye reparto de {planDaysLabel(plan).toLowerCase()}. Para recibir
                pedidos otros días, cambia de plan.
              </p>
            </Card>
          </section>
        </div>
      </div>

      {/* Acciones */}
      <section className="mt-section-gap">
        <ChangePlanPanel
          subscriptionId={subscription.id}
          currentPlanId={plan?.id ?? null}
          plans={plans}
        />

        <div className="mt-8 flex flex-wrap gap-3">
          {subscription.status === "active" && (
            <form action={pauseSubscriptionAction.bind(null, subscription.id)}>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-full border-2 border-primary px-6 py-3 font-sans text-label-md text-primary transition-all hover:bg-primary/5 active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">pause_circle</span>
                Pausar suscripción
              </button>
            </form>
          )}
          {subscription.status === "paused" && (
            <form action={resumeSubscriptionAction.bind(null, subscription.id)}>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-sans text-label-md text-on-primary shadow-soft transition-all hover:brightness-110 active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">play_circle</span>
                Reanudar suscripción
              </button>
            </form>
          )}
          <CancelSubscriptionButton subscriptionId={subscription.id} />
        </div>
      </section>
    </main>
  );
}

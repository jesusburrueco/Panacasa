import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { planDaysLabel, planMonthlyCents } from "@/lib/plan-pricing";
import { PlanPriceTag } from "@/components/plan/PlanPriceTag";
import {
  cancelSubscriptionAction,
  pauseSubscriptionAction,
  resumeSubscriptionAction,
} from "@/lib/supabase/subscription-actions";
import {
  ORDER_CUTOFF_LABEL,
  formatDateEs,
  nextOrderDeliveryDate,
  todayIsoMadrid,
} from "@/lib/logistics/types";
import { planDays } from "@/lib/plan-pricing";
import { getPendingExtraOrders } from "@/lib/supabase/cart-queries";
import { PendingExtraOrders } from "@/components/cart/PendingExtraOrders";
import { EditProfileModal } from "./EditProfileModal";

const subscriptionStatusLabel: Record<string, { label: string; className: string }> = {
  active: { label: "Activa", className: "bg-primary text-on-primary" },
  paused: { label: "Pausada", className: "bg-tertiary-fixed text-on-tertiary-fixed" },
  cancelled: {
    label: "Cancelada",
    className: "bg-surface-container-highest text-on-surface-variant",
  },
  past_due: { label: "Pago pendiente", className: "bg-error-container text-on-error-container" },
};

export default async function PerfilPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/perfil");
  }

  const today = todayIsoMadrid();
  const [{ data: profile }, { data: subscription }, extraOrders] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("subscriptions")
      .select("*, subscription_plans(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    getPendingExtraOrders(user.id, today),
  ]);

  const nextDate =
    subscription?.status === "active"
      ? nextOrderDeliveryDate(planDays(subscription.subscription_plans))
      : null;

  const memberSince = profile?.created_at
    ? new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" }).format(
        new Date(profile.created_at)
      )
    : "";

  const status = subscription ? subscriptionStatusLabel[subscription.status] : null;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-margin-mobile py-section-gap md:px-margin-desktop">
      {/* Cabecera de usuario */}
      <header className="mb-12 flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:justify-between md:text-left">
        <div className="flex flex-col items-center gap-6 md:flex-row">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-surface-container-highest bg-surface-container shadow-soft-lg">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant">
              person
            </span>
          </div>
          <div>
            <h1 className="font-heading text-display-lg-mobile text-on-surface md:text-display-lg">
              Hola, {profile?.full_name?.split(" ")[0] ?? "de nuevo"}
            </h1>
            <p className="font-sans text-body-lg text-on-surface-variant">
              {memberSince && `Miembro desde ${memberSince}`}
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          {profile && <EditProfileModal profile={profile} />}
          <Link
            href="/plan"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-sans text-label-md font-semibold text-on-primary shadow-soft transition-all duration-200 hover:brightness-110 active:scale-95"
          >
            Gestionar Entrega
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
        {/* Columna izquierda: cuenta y suscripcion */}
        <div className="flex flex-col gap-gutter lg:col-span-4">
          {/* Datos personales */}
          <section className="flex flex-col gap-4">
            <h2 className="font-heading text-headline-sm text-on-surface">Datos Personales</h2>
            <Card className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">mail</span>
                <div>
                  <p className="font-sans text-label-sm text-on-surface-variant">Correo</p>
                  <p className="font-sans text-body-md text-on-surface">{user.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">call</span>
                <div>
                  <p className="font-sans text-label-sm text-on-surface-variant">Teléfono</p>
                  <p className="font-sans text-body-md text-on-surface">
                    {profile?.phone || "Sin definir"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">home</span>
                <div>
                  <p className="font-sans text-label-sm text-on-surface-variant">Dirección</p>
                  <p className="font-sans text-body-md text-on-surface">
                    {profile?.address ? (
                      <>
                        {profile.address}
                        <br />
                        {[profile.postal_code, profile.city].filter(Boolean).join(" ")}
                      </>
                    ) : (
                      "Sin definir"
                    )}
                  </p>
                </div>
              </div>
            </Card>
          </section>

          {/* Suscripcion */}
          <section className="flex flex-col gap-4">
            <h2 className="font-heading text-headline-sm text-on-surface">Tu Suscripción</h2>
            {subscription ? (
              <div className="relative overflow-hidden rounded-lg border border-tertiary-fixed-dim/30 bg-tertiary-fixed p-6 text-on-tertiary-fixed shadow-soft">
                <div className="mb-6 flex items-start justify-between">
                  <span
                    className={`rounded-full px-3 py-1 font-sans text-label-sm uppercase tracking-widest ${status?.className ?? ""}`}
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
                <h3 className="mb-2 font-heading text-headline-sm">
                  {subscription.subscription_plans?.name}
                </h3>
                {subscription.subscription_plans && (
                  <>
                    <PlanPriceTag
                      monthlyCents={planMonthlyCents(subscription.subscription_plans)}
                      size="lg"
                      className="mb-2"
                    />
                    <p className="mb-6 font-sans text-label-md">
                      Reparto de {planDaysLabel(subscription.subscription_plans).toLowerCase()}
                    </p>
                  </>
                )}
                <Link
                  href="/plan"
                  className="mb-6 inline-flex items-center gap-1 font-sans text-label-md underline-offset-4 hover:underline"
                >
                  Ver mi plan
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
                <div className="flex flex-wrap gap-3">
                  {subscription.status === "active" && (
                    <form action={pauseSubscriptionAction.bind(null, subscription.id)}>
                      <button
                        type="submit"
                        className="flex items-center justify-center gap-2 rounded-full bg-primary py-3 px-6 font-sans text-label-md text-on-primary shadow-sm transition-all hover:opacity-90 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-sm">pause_circle</span>
                        Pausar
                      </button>
                    </form>
                  )}
                  {subscription.status === "paused" && (
                    <form action={resumeSubscriptionAction.bind(null, subscription.id)}>
                      <button
                        type="submit"
                        className="flex items-center justify-center gap-2 rounded-full bg-primary py-3 px-6 font-sans text-label-md text-on-primary shadow-sm transition-all hover:opacity-90 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-sm">play_circle</span>
                        Reanudar
                      </button>
                    </form>
                  )}
                  {subscription.status !== "cancelled" && (
                    <form action={cancelSubscriptionAction.bind(null, subscription.id)}>
                      <button
                        type="submit"
                        className="flex items-center justify-center gap-2 rounded-full border-2 border-on-tertiary-fixed px-6 py-3 font-sans text-label-md transition-all hover:bg-black/5 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-sm">cancel</span>
                        Cancelar
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <Card className="space-y-4 border border-outline-variant/30 text-center">
                <p className="font-sans text-body-md text-on-surface-variant">
                  Todavía no tienes ninguna suscripción activa.
                </p>
                <Link
                  href="/plan"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-sans text-label-md text-on-primary shadow-sm"
                >
                  Ver planes
                </Link>
              </Card>
            )}
          </section>
        </div>

        {/* Columna derecha: como pedir y pedidos pendientes */}
        <div className="flex flex-col gap-gutter lg:col-span-8">
          <section>
            <h2 className="mb-6 font-heading text-headline-sm text-on-surface">Haz tu pedido</h2>
            <Card className="space-y-4 border border-outline-variant/30">
              <div className="flex items-start gap-4">
                <span className="material-symbols-outlined flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary">
                  schedule
                </span>
                <p className="font-sans text-body-md text-on-surface-variant">
                  {subscription?.status === "active" ? (
                    <>
                      Elige tus productos antes de las{" "}
                      <strong className="text-on-surface">{ORDER_CUTOFF_LABEL}</strong> del día
                      anterior y te los llevamos a casa.
                      {nextDate && (
                        <>
                          {" "}
                          Próxima entrega disponible:{" "}
                          <strong className="text-on-surface">{formatDateEs(nextDate)}</strong>.
                        </>
                      )}
                    </>
                  ) : (
                    "Con una suscripción activa podrás pedir pan, bollería, desayunos y productos del Mercadito para recibirlos en casa."
                  )}
                </p>
              </div>
              <Link
                href={subscription?.status === "active" ? "/catalogo" : "/plan"}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-sans text-label-md text-on-primary shadow-soft transition-all hover:brightness-110 active:scale-95"
              >
                <span className="material-symbols-outlined">storefront</span>
                {subscription?.status === "active" ? "Ir al catálogo" : "Ver planes"}
              </Link>
            </Card>
          </section>

          <PendingExtraOrders orders={extraOrders} today={today} />
        </div>
      </div>
    </main>
  );
}

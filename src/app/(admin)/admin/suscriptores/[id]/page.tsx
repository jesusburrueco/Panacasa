import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adminSetSubscriptionStatusAction } from "@/lib/supabase/subscription-actions";
import { formatDateEs } from "@/lib/logistics/types";
import { cn, formatPrice } from "@/lib/utils";
import { planDaysLabel } from "@/lib/plan-pricing";

const orderStatus: Record<string, { label: string; className: string }> = {
  pending: { label: "Pendiente", className: "bg-orange-100 text-orange-800" },
  delivered: { label: "Entregado", className: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelado", className: "bg-surface-variant text-on-surface-variant" },
};

const statusLabel: Record<string, { label: string; className: string }> = {
  active: { label: "Activa", className: "bg-primary text-on-primary" },
  paused: { label: "Pausada", className: "bg-tertiary-fixed text-on-tertiary-fixed" },
  cancelled: {
    label: "Cancelada",
    className: "bg-surface-container-highest text-on-surface-variant",
  },
  past_due: { label: "Pago pendiente", className: "bg-error-container text-on-error-container" },
};

export default async function SuscriptorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  const email = profile.email;

  const [{ data: subscription }, { data: orders }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("*, subscription_plans(*)")
      .eq("user_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("extra_orders")
      .select("id, status, total_cents, delivery_date, extra_order_items ( quantity, products ( name ) )")
      .eq("user_id", id)
      .order("delivery_date", { ascending: false })
      .limit(15),
  ]);

  const status = subscription ? statusLabel[subscription.status] : null;

  return (
    <main className="flex-1 px-margin-mobile py-8 md:px-margin-desktop">
      <nav className="mb-8 flex items-center gap-2 font-sans text-body-md text-on-surface-variant">
        <Link href="/admin/suscriptores" className="hover:text-primary">
          Directorio
        </Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="border-b border-primary font-semibold text-primary">
          {profile.full_name ?? "Suscriptor"}
        </span>
      </nav>

      <header className="mb-10 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-on-secondary-fixed">
            <span className="material-symbols-outlined text-4xl">person</span>
          </div>
          <div>
            <h1 className="mb-2 font-heading text-headline-md text-on-surface">
              {profile.full_name ?? "Suscriptor"}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <span className="font-sans text-label-sm text-on-surface-variant">{email}</span>
              {status && (
                <span
                  className={`rounded-full px-3 py-1 font-sans text-label-sm font-bold uppercase tracking-wider ${status.className}`}
                >
                  {status.label}
                </span>
              )}
            </div>
          </div>
        </div>

        {subscription && (
          <div className="flex flex-wrap gap-3">
            {subscription.status !== "active" && (
              <form
                action={adminSetSubscriptionStatusAction.bind(null, subscription.id, "active")}
              >
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-sans text-label-md text-on-primary shadow-soft transition-all hover:brightness-110 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">play_circle</span>
                  Activar
                </button>
              </form>
            )}
            {subscription.status === "active" && (
              <form
                action={adminSetSubscriptionStatusAction.bind(null, subscription.id, "paused")}
              >
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-full border-2 border-outline-variant px-6 py-3 font-sans text-label-md text-on-surface-variant transition-all hover:bg-surface-container-low active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">pause_circle</span>
                  Pausar
                </button>
              </form>
            )}
            {subscription.status !== "cancelled" && (
              <form
                action={adminSetSubscriptionStatusAction.bind(null, subscription.id, "cancelled")}
              >
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-full border-2 border-error px-6 py-3 font-sans text-label-md text-error transition-all hover:bg-error/5 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  Cancelar
                </button>
              </form>
            )}
          </div>
        )}
      </header>

      <div className="mb-12 grid grid-cols-1 gap-gutter lg:grid-cols-3">
        <div className="rounded-lg bg-surface-container-low p-8 shadow-soft lg:col-span-2">
          <h2 className="mb-6 font-heading text-headline-sm text-on-surface">Datos de Suscripción</h2>
          {subscription ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <p className="mb-1 font-sans text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Plan Actual
                  </p>
                  <p className="font-heading text-headline-sm text-on-surface">
                    {subscription.subscription_plans?.name}
                  </p>
                </div>
                <div>
                  <p className="mb-1 font-sans text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Días de reparto
                  </p>
                  <p className="font-heading text-headline-sm text-on-surface">
                    {planDaysLabel(subscription.subscription_plans)}
                  </p>
                </div>
                <div>
                  <p className="mb-1 font-sans text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Cuota
                  </p>
                  <p className="font-heading text-headline-sm text-on-surface">
                    {formatPrice(subscription.subscription_plans?.price_cents ?? 0)}/mes
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="font-sans text-body-md text-on-surface-variant">
              Este usuario todavía no tiene ninguna suscripción.
            </p>
          )}
        </div>

        <div className="rounded-lg bg-surface-container-low p-8 shadow-soft">
          <h2 className="mb-6 font-heading text-headline-sm text-on-surface">Datos de Contacto</h2>
          <div className="space-y-4 font-sans text-body-md text-on-surface">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-outline">call</span>
              {profile.phone ?? "Sin definir"}
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-outline">home</span>
              <span>
                {profile.address ?? "Sin definir"}
                {profile.city && (
                  <>
                    <br />
                    {profile.postal_code} {profile.city}
                  </>
                )}
              </span>
            </div>
            <Link
              href="/admin/direcciones"
              className="flex items-center gap-3 text-primary hover:underline"
            >
              <span className="material-symbols-outlined">map</span>
              {profile.lat != null ? "Ver en el mapa de direcciones" : "Ubicar en el mapa"}
            </Link>
          </div>
        </div>
      </div>

      <section className="rounded-lg bg-surface-container-low p-8 shadow-soft">
        <h2 className="mb-6 font-heading text-headline-sm text-on-surface">Pedidos</h2>
        {!orders || orders.length === 0 ? (
          <p className="font-sans text-body-md text-on-surface-variant">
            Este cliente todavía no ha hecho ningún pedido.
          </p>
        ) : (
          <ul className="divide-y divide-outline-variant/50">
            {orders.map((order) => {
              const status = orderStatus[order.status];
              return (
                <li key={order.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="flex items-center gap-2 font-sans text-label-md text-on-surface">
                      Entrega {formatDateEs(order.delivery_date)}
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          status?.className ?? "bg-surface-variant text-on-surface-variant"
                        )}
                      >
                        {status?.label ?? order.status}
                      </span>
                    </p>
                    <p className="font-sans text-label-sm text-on-surface-variant">
                      {order.extra_order_items
                        .map((item) => `${item.quantity}× ${item.products?.name ?? "Producto"}`)
                        .join(", ")}
                    </p>
                  </div>
                  <span className="font-heading text-headline-sm text-on-surface">
                    {formatPrice(order.total_cents)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

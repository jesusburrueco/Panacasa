import { createClient } from "@/lib/supabase/server";
import { DeliveryChecker } from "@/components/shared/DeliveryChecker";
import { HowItWorks } from "@/components/shared/HowItWorks";
import { PlanForm } from "./PlanForm";
import { MyPlan } from "./MyPlan";
import { getPendingExtraOrders } from "@/lib/supabase/cart-queries";
import { ORDER_CUTOFF_LABEL, todayIsoMadrid } from "@/lib/logistics/types";

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; bienvenida?: string }>;
}) {
  const { plan: preselectedPlanId, bienvenida } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // /plan es publico: se puede ver sin sesion. El login solo se exige al
  // confirmar la suscripcion (ver createSubscriptionAction).
  const [{ data: plans }, { data: subscription }] = await Promise.all([
    supabase.from("subscription_plans").select("*").eq("is_active", true).order("price_cents"),
    user
      ? supabase
          .from("subscriptions")
          .select("id, status, subscription_plans(*)")
          .eq("user_id", user.id)
          .in("status", ["active", "paused", "past_due"])
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  // Con una suscripcion en curso, /plan pasa a ser "Mi plan".
  if (subscription && user) {
    const today = todayIsoMadrid();
    const orders = await getPendingExtraOrders(user.id, today);
    return (
      <MyPlan
        subscription={subscription}
        plans={plans ?? []}
        orders={orders}
        today={today}
        welcome={bienvenida === "1"}
      />
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-margin-mobile py-section-gap md:px-margin-desktop">
      <div className="mb-12 text-center">
        <span className="mb-3 block font-sans text-label-md uppercase tracking-widest text-primary-container">
          Suscripciones PanAcasa
        </span>
        <h1 className="mb-3 font-heading text-display-lg-mobile text-on-surface md:text-display-lg">
          Elige tu plan
        </h1>
        <p className="mx-auto max-w-2xl font-sans text-body-lg text-on-surface-variant">
          Con tu suscripción recibes en casa pan recién horneado, bollería, desayunos y todo lo
          que necesites. Los productos se abonan por separado y los pides cada día hasta las{" "}
          {ORDER_CUTOFF_LABEL} del día anterior.
        </p>
      </div>

      <PlanForm plans={plans ?? []} preselectedPlanId={preselectedPlanId} />

      <DeliveryChecker className="mt-section-gap" />

      <section className="mt-section-gap">
        <h2 className="mb-8 text-center font-heading text-headline-md text-on-surface">
          ¿Cómo funciona PanAcasa?
        </h2>
        <HowItWorks layout="list" className="mx-auto max-w-xl" />
      </section>
    </main>
  );
}

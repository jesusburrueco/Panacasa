import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { FadeIn } from "@/components/shared/FadeIn";
import { DeliveryChecker } from "@/components/shared/DeliveryChecker";
import { HowItWorks } from "@/components/shared/HowItWorks";
import { CutoffCountdown } from "@/components/shared/CutoffCountdown";
import { PlanCard } from "@/components/plan/PlanCard";
import { ProductRow } from "@/components/catalogo/ProductRow";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";
import { ORDER_CUTOFF_LABEL } from "@/lib/logistics/types";
import { formatPrice } from "@/lib/utils";

// Fotos de referencia (exportacion de Stitch). Sustituibles por fotos propias.
const heroImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB6n0TiU22HnQDUTPfNAcBb2ZLca21ic3qNXTQMvtBNWf37DzzsOZeIo3hqRwQq6tsF5kFmXPDoW6tqSAh7a7GAsG006ljR1cWDZLLzzWY-xSpaqvZ_sy46eYgPXludjC4u41Ya4VNyg8sIcDaDKFpT5SLjH-Fe4eyX5N_v6V8Usge0hryZb3Dxf4J118OqGD8kN0A752HoSbajTG6AVHcAYFQ5Jq7iWt1uwC1S0IQ2-IFN33i-j3F1OiLnTfi8m9Ptja4Wdc-AhH0";

const promoImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCNL93Ms4uzZr_PxF_aPp8ymQ8ePCH6sARDln9ggh7nYc84iDXe94AAhBINnU5-YMHpg_3TB-qD-g8hou7HQkdDyrmYi8KeO-BkOanjAYwz1yexQF-Xxer2bKJTeXCI1ZOChAL-9kWEQS9WfccfFE3oTQEnMWBwhuBwUDATxHSCHqoqUX7wnRaArnw05cK8VYUCl-8yxqC2VXRV5MagsXCX36TNlynixKzdcON1L2ADtzQv83iZq2gJ";

const differentiators = [
  {
    icon: "storefront",
    title: "Calidad y variedad",
    description: "Pan, bollería, desayunos y productos seleccionados de nuestros proveedores.",
  },
  {
    icon: "touch_app",
    title: "Compra solo lo que necesitas",
    description: "Elige tus productos cada día, sin obligación de realizar pedidos diarios.",
  },
  {
    icon: "door_front",
    title: "Comodidad cada mañana",
    description: "Recibe tus pedidos sin tener que salir de casa.",
  },
];

async function getLandingData() {
  const supabase = await createClient();
  const [{ data: plans }, { data: products }] = await Promise.all([
    supabase.from("subscription_plans").select("*").eq("is_active", true).order("price_cents"),
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);
  return { plans: plans ?? [], products: products ?? [] };
}

export default async function LandingPage() {
  const { plans, products } = await getLandingData();
  const fromCents = plans[0]?.price_cents ?? null;

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-primary-container/60"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 left-1/3 h-[360px] w-[360px] rounded-full bg-inverse-primary/20"
        />
        <div className="relative mx-auto grid w-full max-w-content grid-cols-1 items-center gap-10 px-margin-mobile py-10 md:grid-cols-[1.1fr_1fr] md:px-margin-desktop md:py-20">
          <div className="animate-fade-up text-on-primary">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-on-primary/15 px-3 py-1.5 font-sans text-label-sm font-semibold backdrop-blur">
              <span className="material-symbols-outlined icon-fill text-[16px]">bolt</span>
              PanAcasa · Tu mañana empieza aquí
            </span>
            <h1 className="max-w-xl font-heading text-[40px] font-extrabold leading-[44px] tracking-tight md:text-[60px] md:leading-[64px]">
              Despierta con el desayuno en casa.
            </h1>
            <p className="mt-4 max-w-md font-sans text-body-lg text-on-primary/90">
              Pan recién horneado, bollería, desayunos y mucho más, sin salir de casa.
            </p>

            <DeliveryChecker variant="hero" className="mt-8 max-w-lg" />

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-label-md text-on-primary/90">
              {fromCents != null && (
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined icon-fill text-[18px]">sell</span>
                  Desde {formatPrice(fromCents)}/mes
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined icon-fill text-[18px]">schedule</span>
                Pide hasta las {ORDER_CUTOFF_LABEL}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined icon-fill text-[18px]">verified</span>
                Sin permanencia
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md md:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-soft-lg md:aspect-square">
              <Image
                src={heroImage}
                alt="Familia compartiendo pan recién horneado en el desayuno"
                fill
                priority
                sizes="(min-width: 768px) 45vw, 90vw"
                className="object-cover"
              />
            </div>
            {/* Tarjetas flotantes tipo notificacion */}
            <div className="absolute -left-3 top-8 flex animate-fade-up items-center gap-3 rounded-lg bg-surface p-3 pr-4 shadow-soft-lg md:-left-10">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary-container">
                <span className="material-symbols-outlined icon-fill">task_alt</span>
              </span>
              <div>
                <p className="font-sans text-label-md text-on-surface">Pedido confirmado</p>
                <p className="font-sans text-label-sm text-on-surface-variant">Llega mañana a casa</p>
              </div>
            </div>
            <div className="absolute -right-2 bottom-8 flex animate-fade-up items-center gap-3 rounded-lg bg-surface p-3 pr-4 shadow-soft-lg md:-right-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tertiary-container text-tertiary">
                <span className="material-symbols-outlined icon-fill">breakfast_dining</span>
              </span>
              <div>
                <p className="font-sans text-label-md text-on-surface">Croissants, pan y zumo</p>
                <p className="font-sans text-label-sm text-on-surface-variant">Elige lo que quieras cada día</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-content space-y-section-gap px-margin-mobile py-section-gap md:px-margin-desktop">
        {/* Categorias */}
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-heading text-headline-md text-on-surface">¿Qué te apetece?</h2>
            <Link
              href="/catalogo"
              className="flex items-center gap-0.5 rounded-full px-3 py-1.5 font-sans text-label-md text-primary-container hover:bg-primary-fixed"
            >
              Ver catálogo
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </Link>
          </div>
          <ul className="scrollbar-none -mx-margin-mobile flex gap-4 overflow-x-auto px-margin-mobile pb-2 md:mx-0 md:grid md:grid-cols-6 md:px-0">
            {PRODUCT_CATEGORIES.map((category) => (
              <li key={category.value} className="w-24 shrink-0 md:w-auto">
                <Link href={`/catalogo?categoria=${category.value}`} className="group flex flex-col items-center gap-2 text-center">
                  <span className="relative aspect-square w-full overflow-hidden rounded-full bg-surface-container ring-1 ring-outline-variant transition-transform group-hover:scale-105">
                    <Image
                      src={category.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 15vw, 96px"
                      className="object-cover"
                    />
                  </span>
                  <span className="font-sans text-label-md text-on-surface">{category.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Productos */}
        {products.length > 0 && (
          <FadeIn>
            <ProductRow
              title="Novedades en PanAcasa"
              subtitle="Añádelos a tu cesta y recíbelos mañana"
              href="/catalogo?orden=recientes"
              products={products}
            />
          </FadeIn>
        )}

        {/* Que nos hace diferentes */}
        <section>
          <h2 className="mb-6 font-heading text-headline-md text-on-surface">¿Qué nos hace diferentes?</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {differentiators.map((item, i) => (
              <FadeIn key={item.title} delay={i * 100} className="h-full">
                <article className="flex h-full items-start gap-4 rounded-xl bg-surface-container-low p-6 md:flex-col">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-surface text-primary-container shadow-soft">
                    <span className="material-symbols-outlined icon-fill">{item.icon}</span>
                  </span>
                  <div>
                    <h3 className="font-heading text-body-lg font-bold text-on-surface">{item.title}</h3>
                    <p className="mt-1 font-sans text-body-md text-on-surface-variant">{item.description}</p>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Suscripciones */}
        <section id="planes" className="scroll-mt-32">
          <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-heading text-headline-md text-on-surface">Elige tu suscripción</h2>
              <p className="font-sans text-body-md text-on-surface-variant">
                Una cuota mensual con el reparto a domicilio incluido. Pagas solo lo que pides.
              </p>
            </div>
            <CutoffCountdown variant="pill" />
          </div>
          {plans.length === 0 ? (
            <p className="font-sans text-body-md text-on-surface-variant">
              Muy pronto publicaremos nuestros planes.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:max-w-4xl">
              {plans.map((plan, i) => (
                <FadeIn key={plan.id} delay={i * 100} className="flex h-full flex-col">
                  <div className="flex h-full flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-1.5">
                    <PlanCard
                      plan={plan}
                      badge={i === plans.length - 1 && plans.length > 1 ? "Más completo" : undefined}
                      className="flex-1 border-none"
                    />
                    <Link
                      href={`/plan?plan=${plan.id}`}
                      className={
                        i === plans.length - 1 && plans.length > 1
                          ? "flex h-12 items-center justify-center rounded-lg bg-primary font-sans text-label-md text-on-primary transition-colors hover:bg-primary-container"
                          : "flex h-12 items-center justify-center rounded-lg bg-inverse-surface font-sans text-label-md text-inverse-on-surface transition-colors hover:bg-black"
                      }
                    >
                      Elegir {plan.name}
                    </Link>
                  </div>
                </FadeIn>
              ))}
            </div>
          )}
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="scroll-mt-32 rounded-xl bg-surface-container-low p-6 md:p-10">
          <h2 className="mb-6 font-heading text-headline-md text-on-surface">¿Cómo funciona PanAcasa?</h2>
          <HowItWorks />
        </section>

        {/* Promocion de lanzamiento */}
        <FadeIn>
          <article className="relative grid grid-cols-1 overflow-hidden rounded-xl bg-tertiary text-on-tertiary md:grid-cols-2">
            <div className="relative z-10 flex flex-col justify-center gap-4 p-6 md:p-12">
              <span className="w-fit rounded-full bg-on-tertiary/20 px-3 py-1 font-sans text-label-sm font-bold uppercase tracking-wide">
                Promoción de bienvenida
              </span>
              <h2 className="font-heading text-headline-md md:text-[40px] md:leading-[44px]">
                ¡Tu primer desayuno familiar te lo regalamos!
              </h2>
              <p className="font-sans text-body-lg text-on-tertiary/90">
                Suscríbete a PanAcasa durante nuestra campaña de lanzamiento y disfruta de un
                desayuno en familia el primer fin de semana.
              </p>
              <Link
                href="/plan"
                className="mt-2 flex h-12 w-fit items-center gap-2 rounded-full bg-surface px-6 font-sans text-label-md text-on-surface transition-transform hover:scale-[1.02]"
              >
                Quiero mi desayuno
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </Link>
            </div>
            <div className="relative h-56 md:h-auto md:min-h-[380px]">
              <Image
                src={promoImage}
                alt="Mesa de desayuno familiar con pan, miel, mantequilla y café"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </article>
        </FadeIn>

        {/* CTA final */}
        <section className="overflow-hidden rounded-xl bg-inverse-surface px-6 py-12 text-center text-inverse-on-surface md:py-16">
          <h2 className="font-heading text-headline-md md:text-display-lg">Tu mañana empieza aquí.</h2>
          <p className="mx-auto mt-3 max-w-xl font-sans text-body-lg text-inverse-on-surface/80">
            Suscríbete, elige lo que te apetezca cada día y te lo llevamos a casa.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/plan"
              className="flex h-12 items-center justify-center rounded-full bg-primary px-8 font-sans text-label-md text-on-primary transition-colors hover:bg-primary-container"
            >
              Ver planes
            </Link>
            <Link
              href="/catalogo"
              className="flex h-12 items-center justify-center rounded-full bg-inverse-on-surface/10 px-8 font-sans text-label-md text-inverse-on-surface transition-colors hover:bg-inverse-on-surface/20"
            >
              Explorar el catálogo
            </Link>
          </div>
          <p className="mt-6 font-sans text-label-sm text-inverse-on-surface/60">
            Sin permanencia. Pausa o cancela cuando quieras.
          </p>
        </section>
      </div>
    </main>
  );
}

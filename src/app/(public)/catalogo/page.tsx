import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { CategoryRail } from "@/components/catalogo/CategoryRail";
import { SortSelect } from "@/components/catalogo/ProductFilters";
import { ProductGrid } from "@/components/catalogo/ProductGrid";
import { ProductRow } from "@/components/catalogo/ProductRow";
import { CutoffCountdown } from "@/components/shared/CutoffCountdown";
import { PRODUCT_CATEGORIES, isProductCategory } from "@/lib/catalog";

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; orden?: string; q?: string }>;
}) {
  const { categoria, orden, q } = await searchParams;
  const supabase = await createClient();
  const activeCategory = PRODUCT_CATEGORIES.find((category) => category.value === categoria) ?? null;
  const search = q?.trim().slice(0, 60) ?? "";

  let query = supabase.from("products").select("*").eq("is_active", true);

  if (isProductCategory(categoria)) {
    query = query.eq("category", categoria);
  }
  if (search) {
    // Comodines de ilike escapados para que "%" o "_" se busquen literalmente.
    const pattern = `%${search.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
    query = query.or(`name.ilike.${JSON.stringify(pattern)},description.ilike.${JSON.stringify(pattern)}`);
  }

  if (orden === "precio-asc") {
    query = query.order("price_cents", { ascending: true });
  } else if (orden === "recientes") {
    query = query.order("created_at", { ascending: false });
  } else {
    query = query.order("name", { ascending: true });
  }

  const { data: products, error } = await query;
  const list = products ?? [];
  const showSections = !activeCategory && !search;

  return (
    <main className="mx-auto w-full max-w-content px-margin-mobile pb-section-gap md:px-margin-desktop">
      {/* Cabecera de tienda */}
      <header className="flex flex-col gap-4 pb-4 pt-6 md:flex-row md:items-end md:justify-between md:pt-10">
        <div>
          <h1 className="font-heading text-display-lg-mobile text-on-surface md:text-display-lg">
            {search ? `“${search}”` : (activeCategory?.label ?? "PanAcasa Market")}
          </h1>
          <p className="mt-1 font-sans text-body-md text-on-surface-variant">
            {search
              ? `${list.length} ${list.length === 1 ? "resultado" : "resultados"}`
              : (activeCategory?.description ??
                "Pan, bollería, desayunos, gourmet y todo lo del Mercadito, a domicilio.")}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <CutoffCountdown variant="pill" />
            <span className="flex items-center gap-1.5 rounded-full bg-primary-fixed px-3 py-1.5 font-sans text-label-sm font-semibold text-on-primary-fixed-variant">
              <span className="material-symbols-outlined icon-fill text-[16px]">local_shipping</span>
              Envío incluido en tu plan
            </span>
          </div>
        </div>
        {!showSections && (
          <div className="flex items-center gap-2">
            {search && (
              <Link
                href={activeCategory ? `/catalogo?categoria=${activeCategory.value}` : "/catalogo"}
                className="flex items-center gap-1 rounded-full bg-surface-container px-3 py-2 font-sans text-label-md text-on-surface hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
                Quitar búsqueda
              </Link>
            )}
            <Suspense fallback={null}>
              <SortSelect />
            </Suspense>
          </div>
        )}
      </header>

      <CategoryRail active={activeCategory?.value ?? null} />

      <div className="pt-6">
        {error ? (
          <p className="rounded-lg bg-error-container px-6 py-4 font-sans text-body-md text-on-error-container">
            No se pudo cargar el catálogo. Inténtalo de nuevo más tarde.
          </p>
        ) : showSections && list.length > 0 ? (
          <div className="space-y-10">
            {PRODUCT_CATEGORIES.map((category) => {
              const inCategory = list.filter((product) => product.category === category.value);
              return (
                <ProductRow
                  key={category.value}
                  title={category.label}
                  subtitle={category.description}
                  href={`/catalogo?categoria=${category.value}`}
                  products={inCategory.slice(0, 12)}
                />
              );
            })}
          </div>
        ) : (
          <ProductGrid products={list} />
        )}
      </div>
    </main>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Tables } from "@/lib/supabase/types";
import { cn, formatPrice } from "@/lib/utils";
import { AddToCartControls } from "@/components/cart/AddToCartControls";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";

export type Product = Tables<"products">;

/**
 * Tarjeta de producto de tienda: imagen cuadrada con boton "+" superpuesto,
 * precio destacado y nombre. "compact" para los carruseles horizontales.
 */
export function ProductCard({
  product,
  variant = "grid",
}: {
  product: Product;
  variant?: "grid" | "compact";
}) {
  const icon =
    PRODUCT_CATEGORIES.find((category) => category.value === product.category)?.icon ??
    "shopping_bag";

  return (
    // El enlace al detalle cubre la tarjeta (::after) para que los controles
    // de la cesta no queden anidados dentro de un <a>.
    <article className={cn("group relative flex h-full flex-col", variant === "compact" && "w-40 shrink-0 sm:w-48")}>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-surface-container">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes={variant === "compact" ? "192px" : "(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="material-symbols-outlined absolute inset-0 m-auto h-fit w-fit text-[48px] text-outline">
            {icon}
          </span>
        )}
        {product.tags?.[0] && (
          <span className="absolute left-2 top-2 rounded-full bg-surface/95 px-2 py-0.5 font-sans text-[11px] font-semibold text-on-surface shadow-sm">
            {product.tags[0]}
          </span>
        )}
        <div className="absolute bottom-2 right-2 z-10">
          <AddToCartControls
            product={{
              productId: product.id,
              name: product.name,
              slug: product.slug,
              priceCents: product.price_cents,
              imageUrl: product.image_url,
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-0.5 pt-2.5">
        <span className="font-sans text-body-md font-bold text-on-surface">
          {formatPrice(product.price_cents)}
        </span>
        <h3 className="line-clamp-2 font-sans text-label-md font-medium text-on-surface-variant">
          <Link href={`/catalogo/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
      </div>
    </article>
  );
}

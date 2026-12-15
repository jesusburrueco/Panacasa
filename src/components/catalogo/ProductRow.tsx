import Link from "next/link";
import { ProductCard, type Product } from "./ProductCard";

/** Fila con scroll horizontal de productos ("Lo más pedido", una categoria...). */
export function ProductRow({
  title,
  subtitle,
  href,
  products,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  products: Product[];
}) {
  if (products.length === 0) return null;

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-headline-sm text-on-surface">{title}</h2>
          {subtitle && (
            <p className="font-sans text-label-sm text-on-surface-variant">{subtitle}</p>
          )}
        </div>
        {href && (
          <Link
            href={href}
            className="flex shrink-0 items-center gap-0.5 rounded-full px-3 py-1.5 font-sans text-label-md text-primary-container transition-colors hover:bg-primary-fixed"
          >
            Ver todo
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        )}
      </div>
      <div className="scrollbar-none -mx-margin-mobile flex gap-3 overflow-x-auto px-margin-mobile pb-2 md:-mx-margin-desktop md:gap-4 md:px-margin-desktop">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} variant="compact" />
        ))}
      </div>
    </section>
  );
}

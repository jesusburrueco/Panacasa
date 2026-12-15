import { ProductCard, type Product } from "./ProductCard";

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg bg-surface-container-low px-6 py-16 text-center">
        <span className="material-symbols-outlined text-[48px] text-outline">search_off</span>
        <p className="font-heading text-headline-sm text-on-surface">No hay productos aquí todavía</p>
        <p className="font-sans text-body-md text-on-surface-variant">
          Prueba con otra categoría o búsqueda. ¡Añadimos productos cada semana!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

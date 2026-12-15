"use client";

import { cn } from "@/lib/utils";
import { useCart, type CartProduct } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";

/**
 * Boton "+" circular (añadir rapido) que pasa a contador -/+ cuando el
 * producto ya esta en la cesta.
 */
export function AddToCartControls({
  product,
  className,
}: {
  product: CartProduct;
  className?: string;
}) {
  const { quantityOf, setQuantity } = useCart();
  const quantity = quantityOf(product.productId);

  if (quantity > 0) {
    return (
      <div className={cn("animate-pop-in", className)}>
        <QuantityStepper
          size="sm"
          tone="solid"
          quantity={quantity}
          label={product.name}
          onChange={(next) => setQuantity(product, next)}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setQuantity(product, 1)}
      aria-label={`Añadir ${product.name} a la cesta`}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-surface text-on-surface shadow-soft-lg ring-1 ring-black/5 transition-all hover:scale-105 hover:bg-primary hover:text-on-primary active:scale-95",
        className
      )}
    >
      <span className="material-symbols-outlined">add</span>
    </button>
  );
}

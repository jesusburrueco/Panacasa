"use client";

import { cn, formatPrice } from "@/lib/utils";
import { cartSubtotalCents, cartUnits } from "@/lib/cart";
import { useCart } from "./CartProvider";

/** Boton de la cesta en la cabecera: icono con contador y, si hay productos, el total. */
export function CartButton() {
  const { lines, open } = useCart();
  const units = cartUnits(lines);
  const hasItems = units > 0;

  return (
    <button
      type="button"
      onClick={open}
      aria-label={hasItems ? `Abrir cesta (${units} productos)` : "Abrir cesta"}
      className={cn(
        "relative flex h-11 items-center gap-2 rounded-full font-sans text-label-md transition-colors",
        hasItems
          ? "bg-primary px-3 text-on-primary hover:bg-primary-container sm:px-4"
          : "w-11 justify-center bg-surface-container text-on-surface hover:bg-surface-container-high"
      )}
    >
      <span className={cn("material-symbols-outlined", hasItems && "icon-fill")}>shopping_bag</span>
      {hasItems && (
        <>
          <span key={units} className="animate-pop-in font-bold">
            {units > 99 ? "99+" : units}
          </span>
          <span className="hidden border-l border-on-primary/30 pl-2 sm:inline">
            {formatPrice(cartSubtotalCents(lines))}
          </span>
        </>
      )}
    </button>
  );
}

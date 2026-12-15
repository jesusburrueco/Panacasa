"use client";

import { formatPrice } from "@/lib/utils";
import { cartSubtotalCents, cartUnits } from "@/lib/cart";
import { useCart } from "./CartProvider";

/**
 * Barra "Ver cesta" fija sobre la barra de pestañas (solo movil). Aparece en
 * cuanto hay productos en la cesta y la cesta no esta abierta.
 */
export function FloatingCartBar() {
  const { lines, open, isOpen } = useCart();
  const units = cartUnits(lines);
  if (units === 0 || isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-40 px-3 pb-2 md:hidden">
      <button
        type="button"
        onClick={open}
        className="flex h-14 w-full animate-slide-up items-center gap-3 rounded-full bg-primary px-5 font-sans text-on-primary shadow-soft-lg transition-colors active:bg-primary-container"
      >
        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-on-primary/20 px-2 text-label-md font-bold">
          {units}
        </span>
        <span className="flex-1 text-left text-body-md font-semibold">Ver cesta</span>
        <span className="text-body-md font-bold">{formatPrice(cartSubtotalCents(lines))}</span>
      </button>
    </div>
  );
}

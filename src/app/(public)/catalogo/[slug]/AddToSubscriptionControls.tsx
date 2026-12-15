"use client";

import { useState } from "react";
import { useCart, type CartProduct } from "@/components/cart/CartProvider";

export function AddToSubscriptionControls({ product }: { product: CartProduct }) {
  const [quantity, setQuantity] = useState(1);
  const cart = useCart();

  function addToCart() {
    cart.setQuantity(product, cart.quantityOf(product.productId) + quantity);
    if (cart.isAuthenticated) cart.open();
  }

  return (
    <div className="mt-12 flex flex-col gap-6 border-t border-outline-variant pt-10">
      <div className="flex items-center justify-center gap-8 self-start rounded-full border border-outline-variant bg-surface-container-low px-6 py-3">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          aria-label="Quitar unidad"
          className="text-primary transition-transform hover:scale-125"
        >
          <span className="material-symbols-outlined">remove</span>
        </button>
        <span className="font-sans text-body-lg font-bold text-primary">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.min(20, q + 1))}
          aria-label="Añadir unidad"
          className="text-primary transition-transform hover:scale-125"
        >
          <span className="material-symbols-outlined">add</span>
        </button>
      </div>

      <button
        type="button"
        onClick={addToCart}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-primary-container px-8 py-4 font-sans text-label-md uppercase tracking-widest text-on-primary-container shadow-soft-lg transition-all hover:bg-primary hover:text-on-primary active:scale-95 sm:w-auto sm:self-start"
      >
        <span className="material-symbols-outlined">shopping_basket</span>
        Añadir a la cesta
      </button>
    </div>
  );
}

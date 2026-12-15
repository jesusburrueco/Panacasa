"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { cn, formatPrice } from "@/lib/utils";
import { cartSubtotalCents } from "@/lib/cart";
import { useCart } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";
import { ORDER_CUTOFF_LABEL } from "@/lib/logistics/types";

function formatShortDate(dateIso: string): { weekday: string; day: string } {
  const date = new Date(`${dateIso}T00:00:00Z`);
  return {
    weekday: date.toLocaleDateString("es-ES", { weekday: "short", timeZone: "UTC" }),
    day: date.toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "UTC" }),
  };
}

function formatDeliveryDate(dateIso: string): string {
  return new Date(`${dateIso}T00:00:00Z`).toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function CartDrawer() {
  const {
    lines,
    isOpen,
    close,
    setQuantity,
    confirmOrder,
    isConfirming,
    error,
    confirmedDate,
    deliveryOptions,
    selectedDate,
    selectDate,
  } = useCart();
  const needsSubscription = deliveryOptions != null && !deliveryOptions.hasSubscription;
  const subtotal = cartSubtotalCents(lines);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  return (
    <div
      className={cn("fixed inset-0 z-[2000]", isOpen ? "visible" : "invisible")}
      aria-hidden={!isOpen}
    >
      <div
        onClick={close}
        className={cn(
          "absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0"
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-surface shadow-soft-lg transition-transform duration-300 sm:rounded-l-lg",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <header className="flex items-center justify-between border-b border-outline-variant px-6 py-5">
          <h2 id="cart-drawer-title" className="font-heading text-headline-sm text-on-surface">
            Tu cesta
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar carrito"
            className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-variant"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        {confirmedDate ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="material-symbols-outlined rounded-full bg-primary-fixed p-4 text-4xl text-primary">
              task_alt
            </span>
            <h3 className="font-heading text-headline-sm text-on-surface">¡Pedido confirmado!</h3>
            <p className="font-sans text-body-md text-on-surface-variant">
              Te lo llevamos a casa el{" "}
              <strong className="text-on-surface">{formatDeliveryDate(confirmedDate)}</strong>.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-2 rounded-full bg-surface-container px-6 py-3 font-sans text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
            >
              Seguir comprando
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="material-symbols-outlined text-5xl text-outline">shopping_bag</span>
            <p className="font-sans text-body-md text-on-surface-variant">
              Tu cesta está vacía. Añade pan, bollería, desayunos o productos del Mercadito y te
              los llevamos a casa.
            </p>
            {error && <ErrorMessage message={error} />}
            <Link
              href="/catalogo"
              onClick={close}
              className="rounded-full bg-primary px-6 py-3 font-sans text-label-md text-on-primary transition-colors hover:bg-primary-container"
            >
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-outline-variant/50 overflow-y-auto px-6">
              {lines.map((line) => {
                const product = line;
                return (
                  <li key={line.productId} className="flex gap-4 py-4">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-surface-container-high">
                      {line.imageUrl ? (
                        <Image
                          src={line.imageUrl}
                          alt={line.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="material-symbols-outlined absolute inset-0 m-auto h-fit w-fit text-outline">
                          bakery_dining
                        </span>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/catalogo/${line.slug}`}
                            onClick={close}
                            className="block truncate font-heading text-body-lg text-on-surface hover:underline"
                          >
                            {line.name}
                          </Link>
                          <p className="font-sans text-label-sm text-on-surface-variant">
                            {formatPrice(line.priceCents)} / ud.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setQuantity(product, 0)}
                          aria-label={`Eliminar ${line.name}`}
                          className="rounded-full p-1.5 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
                        >
                          <span className="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <QuantityStepper
                          size="sm"
                          quantity={line.quantity}
                          label={line.name}
                          onChange={(next) => setQuantity(product, next)}
                        />
                        <span className="font-sans text-label-md font-bold text-on-surface">
                          {formatPrice(line.priceCents * line.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <footer className="space-y-4 border-t border-outline-variant bg-surface px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex items-baseline justify-between">
                <span className="font-sans text-label-md text-on-surface-variant">Subtotal</span>
                <span className="font-heading text-headline-sm text-on-surface">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {needsSubscription ? (
                <div className="space-y-3 rounded bg-surface-container-high p-4">
                  <p className="font-sans text-label-md text-on-surface">
                    Para recibir pedidos en casa necesitas una suscripción PanAcasa.
                  </p>
                  <Link
                    href="/plan"
                    onClick={close}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-sans text-label-md text-on-primary transition-colors hover:bg-primary-container"
                  >
                    Ver planes de suscripción
                  </Link>
                </div>
              ) : (
                <>
                  <fieldset>
                    <legend className="mb-2 font-sans text-label-md text-on-surface">
                      ¿Cuándo lo quieres recibir?
                    </legend>
                    {deliveryOptions == null ? (
                      <p className="font-sans text-label-sm text-on-surface-variant">
                        Cargando fechas…
                      </p>
                    ) : deliveryOptions.dates.length === 0 ? (
                      <p className="font-sans text-label-sm text-error">
                        No hay fechas de entrega disponibles para tu plan.
                      </p>
                    ) : (
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {deliveryOptions.dates.map((date) => {
                          const { weekday, day } = formatShortDate(date);
                          const active = date === selectedDate;
                          return (
                            <button
                              key={date}
                              type="button"
                              aria-pressed={active}
                              onClick={() => selectDate(date)}
                              className={cn(
                                "flex min-w-[72px] shrink-0 flex-col items-center rounded border px-3 py-2 font-sans transition-all",
                                active
                                  ? "border-inverse-surface bg-inverse-surface text-inverse-on-surface"
                                  : "border-outline-variant bg-surface text-on-surface hover:border-on-surface"
                              )}
                            >
                              <span className="text-label-sm capitalize">{weekday}</span>
                              <span className="text-label-md font-semibold">{day}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </fieldset>
                  <p className="font-sans text-label-sm text-on-surface-variant">
                    Puedes hacer o cambiar tu pedido hasta las {ORDER_CUTOFF_LABEL} del día anterior.
                  </p>
                  {error && <ErrorMessage message={error} />}
                  <button
                    type="button"
                    onClick={confirmOrder}
                    disabled={isConfirming || !selectedDate}
                    className="flex h-14 w-full items-center justify-between gap-2 rounded-full bg-primary px-6 font-sans text-body-md font-semibold text-on-primary transition-colors hover:bg-primary-container active:scale-[0.99] disabled:opacity-50"
                  >
                    <span>{isConfirming ? "Confirmando…" : "Confirmar pedido"}</span>
                    <span className="font-bold">{formatPrice(subtotal)}</span>
                  </button>
                </>
              )}
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container"
    >
      {message}
    </p>
  );
}

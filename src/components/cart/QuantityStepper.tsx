"use client";

import { cn } from "@/lib/utils";

/** Contador -/+ en forma de pastilla. "solid" para ir sobre imagenes. */
export function QuantityStepper({
  quantity,
  onChange,
  label,
  size = "md",
  max = 20,
  tone = "light",
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  label: string;
  size?: "sm" | "md";
  max?: number;
  tone?: "light" | "solid";
}) {
  const icon = size === "sm" ? "text-[18px]" : "text-[20px]";
  const button = cn(
    "flex items-center justify-center rounded-full transition-colors disabled:opacity-30",
    size === "sm" ? "h-8 w-8" : "h-10 w-10",
    tone === "solid" ? "hover:bg-on-primary/15" : "hover:bg-surface-container-high"
  );

  return (
    <div
      className={cn(
        "flex items-center rounded-full",
        tone === "solid"
          ? "bg-primary text-on-primary shadow-soft-lg"
          : "bg-surface-container text-on-surface"
      )}
    >
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        aria-label={`Quitar una unidad de ${label}`}
        className={button}
      >
        <span className={cn("material-symbols-outlined", icon)}>
          {quantity === 1 ? "delete" : "remove"}
        </span>
      </button>
      <span
        aria-live="polite"
        className={cn("min-w-[1.5rem] text-center font-sans font-bold", size === "sm" ? "text-label-md" : "text-body-md")}
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        aria-label={`Añadir una unidad de ${label}`}
        className={button}
      >
        <span className={cn("material-symbols-outlined", icon)}>add</span>
      </button>
    </div>
  );
}

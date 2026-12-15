import { cn, formatPrice } from "@/lib/utils";

/** Cuota mensual de un plan: "6,90 € /mes". */
export function PlanPriceTag({
  monthlyCents,
  className,
  size = "md",
}: {
  monthlyCents: number;
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-1.5", className)}>
      <span
        className={cn(
          "font-heading font-extrabold tracking-tight text-on-surface",
          size === "lg" ? "text-display-lg-mobile" : "text-headline-md"
        )}
      >
        {formatPrice(monthlyCents)}
      </span>
      <span className="font-sans text-label-md text-on-surface-variant">/mes</span>
    </p>
  );
}

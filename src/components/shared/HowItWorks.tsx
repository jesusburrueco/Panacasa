import { cn } from "@/lib/utils";
import { ORDER_CUTOFF_LABEL } from "@/lib/logistics/types";

export const HOW_IT_WORKS_STEPS = [
  {
    icon: "location_on",
    title: "Comprueba tu zona",
    description: "Introduce tu código postal.",
  },
  {
    icon: "workspace_premium",
    title: "Elige tu suscripción",
    description: "Selecciona el plan que mejor se adapte a tu familia.",
  },
  {
    icon: "shopping_bag",
    title: "Haz tu pedido",
    description: `Elige tus productos antes de las ${ORDER_CUTOFF_LABEL} del día anterior.`,
  },
  {
    icon: "home",
    title: "Disfruta de tu mañana",
    description: "Recibe tu pedido cómodamente en casa.",
  },
] as const;

/** Los cuatro pasos de "¿Cómo funciona PanAcasa?". */
export function HowItWorks({
  className,
  layout = "grid",
}: {
  className?: string;
  layout?: "grid" | "list";
}) {
  return (
    <ol
      className={cn(
        layout === "grid" ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" : "flex flex-col gap-5",
        className
      )}
    >
      {HOW_IT_WORKS_STEPS.map((step, index) => (
        <li
          key={step.title}
          className={cn(
            "relative flex gap-4",
            layout === "grid" && "rounded-xl bg-surface p-6 ring-1 ring-outline-variant lg:flex-col"
          )}
        >
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary-container">
            <span className="material-symbols-outlined icon-fill text-[26px]">{step.icon}</span>
            <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-inverse-surface font-sans text-[12px] font-bold text-inverse-on-surface">
              {index + 1}
            </span>
          </span>
          <div>
            <h3 className="font-heading text-body-lg font-bold text-on-surface">{step.title}</h3>
            <p className="mt-1 font-sans text-body-md text-on-surface-variant">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

import { cn } from "@/lib/utils";

/**
 * Simbolo de PanAcasa: rebanada de pan con una casa dentro (tejado y puerta)
 * sobre placa redondeada. Vectorial, hereda los colores de la marca.
 */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("h-9 w-9 shrink-0", className)}>
      <rect width="40" height="40" rx="11" className={inverted ? "fill-surface" : "fill-primary"} />
      <path
        d="M11 30.5V19.2C8.6 18.3 7.2 16.1 7.2 13.6 7.2 9.8 10.6 7 14.8 7c2 0 3.8.6 5.2 1.7C21.4 7.6 23.2 7 25.2 7c4.2 0 7.6 2.8 7.6 6.6 0 2.5-1.4 4.7-3.8 5.6v11.3a2.5 2.5 0 0 1-2.5 2.5H13.5A2.5 2.5 0 0 1 11 30.5Z"
        className={inverted ? "fill-primary" : "fill-surface"}
      />
      <path
        d="M14.6 22 20 17.2l5.4 4.8"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={inverted ? "stroke-surface" : "stroke-primary"}
      />
      <rect
        x="17.9"
        y="23.2"
        width="4.2"
        height="6"
        rx="1.2"
        className={inverted ? "fill-surface" : "fill-primary"}
      />
    </svg>
  );
}

/** Logotipo completo: simbolo + "PanAcasa". tone="light" para fondos oscuros. */
export function Logo({
  className,
  tone = "dark",
  size = "md",
}: {
  className?: string;
  tone?: "dark" | "light";
  size?: "md" | "lg";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={size === "lg" ? "h-10 w-10" : undefined} />
      <span
        className={cn(
          "font-heading font-extrabold tracking-[-0.03em]",
          size === "lg" ? "text-[26px]" : "text-[22px]",
          tone === "light" ? "text-inverse-on-surface" : "text-on-surface"
        )}
      >
        Pan<span className={tone === "light" ? "text-inverse-primary" : "text-primary"}>Acasa</span>
      </span>
    </span>
  );
}

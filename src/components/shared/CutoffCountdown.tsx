"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ORDER_CUTOFF_HOUR, ORDER_CUTOFF_LABEL } from "@/lib/logistics/types";

/** Minutos que faltan (hora de Madrid) para la hora limite de hoy; <= 0 si ya paso. */
function minutesUntilCutoff(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return ORDER_CUTOFF_HOUR * 60 - (hour * 60 + minute);
}

function formatLeft(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} h ${m.toString().padStart(2, "0")} min` : `${m} min`;
}

/**
 * "Pide en las próximas 3 h 12 min y recíbelo mañana". Pasada la hora limite
 * avisa de que los pedidos son para pasado mañana. Se actualiza cada minuto.
 */
export function CutoffCountdown({
  className,
  variant = "inline",
}: {
  className?: string;
  /** inline: texto con icono. pill: chip con fondo. */
  variant?: "inline" | "pill";
}) {
  // null hasta montar: evita desajustes de hidratacion por la hora.
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setLeft(minutesUntilCutoff());
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const open = left != null && left > 0;
  const urgent = open && left <= 60;

  return (
    <p
      className={cn(
        "flex items-center gap-1.5 font-sans text-label-sm",
        variant === "pill" &&
          cn(
            "w-fit rounded-full px-3 py-1.5 font-semibold",
            urgent ? "bg-tertiary text-on-tertiary" : "bg-tertiary-container text-on-tertiary-container"
          ),
        className
      )}
    >
      <span className="material-symbols-outlined icon-fill text-[16px]">schedule</span>
      {left == null ? (
        <span>Pide antes de las {ORDER_CUTOFF_LABEL} y recíbelo mañana</span>
      ) : open ? (
        <span>
          Pide en <strong className="font-bold">{formatLeft(left)}</strong> y recíbelo mañana
        </span>
      ) : (
        <span>
          Pedidos cerrados por hoy · pide ahora para <strong className="font-bold">pasado mañana</strong>
        </span>
      )}
    </p>
  );
}

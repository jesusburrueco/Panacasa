"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type CoverageResult =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "covered"; postalCode: string }
  | { status: "not-covered"; postalCode: string }
  | { status: "error" };

/**
 * "¿Llegamos a tu zona?": consulta service_postal_codes.
 * - card: tarjeta con titulo (pagina de planes, portada).
 * - hero: solo la pastilla campo + boton, para fondos de color.
 */
export function DeliveryChecker({
  className,
  variant = "card",
}: {
  className?: string;
  variant?: "card" | "hero";
}) {
  const [postalCode, setPostalCode] = useState("");
  const [result, setResult] = useState<CoverageResult>({ status: "idle" });

  async function handleCheck(event: React.FormEvent) {
    event.preventDefault();
    const code = postalCode.trim();
    if (!code) return;

    setResult({ status: "checking" });

    const supabase = createClient();
    const { data, error } = await supabase
      .from("service_postal_codes")
      .select("postal_code")
      .eq("postal_code", code)
      .maybeSingle();

    if (error) {
      setResult({ status: "error" });
      return;
    }
    setResult(data ? { status: "covered", postalCode: code } : { status: "not-covered", postalCode: code });
  }

  const form = (
    <form
      onSubmit={handleCheck}
      className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-5 shadow-soft-lg ring-1 ring-black/5"
    >
      <span className="material-symbols-outlined icon-fill text-primary">location_on</span>
      <input
        type="text"
        inputMode="numeric"
        maxLength={5}
        value={postalCode}
        onChange={(e) => {
          setPostalCode(e.target.value.replace(/\D/g, ""));
          if (result.status !== "checking") setResult({ status: "idle" });
        }}
        placeholder="Tu código postal"
        aria-label="Código postal"
        className="min-w-0 flex-1 border-none bg-transparent p-1 font-sans text-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
      />
      <button
        type="submit"
        disabled={result.status === "checking" || postalCode.length < 5}
        className="h-12 shrink-0 rounded-full bg-inverse-surface px-6 font-sans text-label-md text-inverse-on-surface transition-colors hover:bg-black disabled:cursor-not-allowed disabled:hover:bg-inverse-surface"
      >
        {result.status === "checking" ? "Buscando…" : "Comprobar"}
      </button>
    </form>
  );

  const feedback = (
    <>
      {result.status === "covered" && (
        <div
          role="status"
          className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-surface p-4 shadow-soft"
        >
          <span className="material-symbols-outlined icon-fill text-primary">check_circle</span>
          <p className="flex-1 font-sans text-body-md text-on-surface">
            <strong>¡Llegamos al {result.postalCode}!</strong> Elige tu plan y haz tu primer pedido.
          </p>
          <Link
            href="/plan"
            className="rounded-full bg-primary px-4 py-2 font-sans text-label-md text-on-primary hover:bg-primary-container"
          >
            Ver planes
          </Link>
        </div>
      )}
      {result.status === "not-covered" && (
        <div role="status" className="mt-3 flex items-start gap-3 rounded-lg bg-surface p-4 shadow-soft">
          <span className="material-symbols-outlined text-tertiary">info</span>
          <p className="font-sans text-body-md text-on-surface-variant">
            Todavía no llegamos al {result.postalCode}, pero estamos ampliando la cobertura. ¡Vuelve
            a comprobarlo pronto!
          </p>
        </div>
      )}
      {result.status === "error" && (
        <div role="alert" className="mt-3 flex items-start gap-3 rounded-lg bg-error-container p-4">
          <span className="material-symbols-outlined text-on-error-container">error</span>
          <p className="font-sans text-body-md text-on-error-container">
            No se pudo comprobar la cobertura. Inténtalo de nuevo.
          </p>
        </div>
      )}
    </>
  );

  if (variant === "hero") {
    return (
      <div className={className}>
        {form}
        {feedback}
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl bg-surface-container-low p-6 md:p-8", className)}>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary-container">
          <span className="material-symbols-outlined icon-fill">location_on</span>
        </span>
        <div>
          <h3 className="font-heading text-headline-sm text-on-surface">¿Llegamos a tu zona?</h3>
          <p className="font-sans text-body-md text-on-surface-variant">
            Comprueba si repartimos en tu código postal.
          </p>
        </div>
      </div>
      {form}
      {feedback}
    </div>
  );
}

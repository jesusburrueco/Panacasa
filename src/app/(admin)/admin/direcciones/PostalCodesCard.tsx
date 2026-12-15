"use client";

import { useState, useTransition } from "react";
import {
  addServicePostalCodeAction,
  removeServicePostalCodeAction,
} from "@/lib/supabase/address-actions";

/**
 * Codigos postales con reparto. Es lo que consulta el comprobador "¿Llegamos
 * a tu zona?" de la parte publica.
 */
export function PostalCodesCard({ postalCodes }: { postalCodes: string[] }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function add(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addServicePostalCodeAction(value);
      if (result.error) setError(result.error);
      else setValue("");
    });
  }

  function remove(code: string) {
    setError(null);
    startTransition(async () => {
      const result = await removeServicePostalCodeAction(code);
      if (result.error) setError(result.error);
    });
  }

  return (
    <section className="rounded-lg bg-surface-container-low p-6 shadow-soft md:p-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-heading text-headline-sm text-on-surface">Cobertura de reparto</h2>
          <p className="max-w-xl font-sans text-body-md text-on-surface-variant">
            Códigos postales en los que repartimos. Son los que se aceptan en &quot;¿Llegamos a tu
            zona?&quot; de la web.
          </p>
        </div>
        <form onSubmit={add} className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
            placeholder="28004"
            aria-label="Nuevo código postal"
            className="w-32 rounded-full border border-outline-variant bg-surface px-4 py-2.5 font-sans text-body-md shadow-inset focus:border-primary focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={isPending || value.length !== 5}
            className="flex items-center gap-1 rounded-full bg-primary px-5 py-2.5 font-sans text-label-md text-on-primary shadow-soft transition-all hover:brightness-110 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Añadir
          </button>
        </form>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded bg-error-container px-4 py-3 font-sans text-label-md text-on-error-container"
        >
          {error}
        </p>
      )}

      {postalCodes.length === 0 ? (
        <p className="font-sans text-body-md text-on-surface-variant">
          Aún no hay códigos postales. Añade al menos uno para que los clientes puedan comprobar
          la cobertura.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {postalCodes.map((code) => (
            <li
              key={code}
              className="flex items-center gap-1 rounded-full bg-surface px-4 py-1.5 font-sans text-label-md text-on-surface shadow-soft"
            >
              {code}
              <button
                type="button"
                onClick={() => remove(code)}
                disabled={isPending}
                aria-label={`Quitar ${code}`}
                className="-mr-2 rounded-full p-1 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

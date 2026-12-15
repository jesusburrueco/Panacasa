"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const SORT_OPTIONS = [
  { value: "populares", label: "Recomendados" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "recientes", label: "Novedades" },
] as const;

/** Selector de orden del catalogo (mantiene el resto de parametros). */
export function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("orden") ?? "populares";

  function change(value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === "populares") next.delete("orden");
    else next.set("orden", value);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <label className="flex items-center gap-2 font-sans text-label-md text-on-surface-variant">
      <span className="material-symbols-outlined text-[20px]">swap_vert</span>
      <span className="sr-only">Ordenar por</span>
      <select
        value={active}
        onChange={(e) => change(e.target.value)}
        className="cursor-pointer rounded-full border-none bg-surface-container py-2 pl-3 pr-8 font-sans text-label-md text-on-surface focus:ring-2 focus:ring-primary"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

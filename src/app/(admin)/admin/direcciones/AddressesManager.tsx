"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { NOMINATIM_DELAY_MS, geocodeAddress, wait } from "@/lib/geocode";
import { setProfileLocationAction } from "@/lib/supabase/address-actions";
import type { AddressMapItem, LatLng } from "@/components/admin/AddressesMap";
import { PostalCodesCard } from "./PostalCodesCard";

// Leaflet solo funciona en el navegador: el mapa se carga sin SSR.
const AddressesMap = dynamic(() => import("@/components/admin/AddressesMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-surface-container-low">
      <p className="font-sans text-body-md text-on-surface-variant">Cargando mapa…</p>
    </div>
  ),
});

export interface AddressCustomer {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  /** "28004 Madrid" */
  cityLine: string | null;
  postalCode: string | null;
  lat: number | null;
  lng: number | null;
  planName: string | null;
  /** Estado de la suscripcion mas reciente (null si nunca se suscribio). */
  status: string | null;
}

type Filter = "todas" | "activas" | "sin-ubicar";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "activas", label: "Suscripción activa" },
  { value: "sin-ubicar", label: "Sin ubicar" },
];

const STATUS: Record<string, { label: string; className: string }> = {
  active: { label: "Activa", className: "bg-green-100 text-green-800" },
  paused: { label: "Pausada", className: "bg-orange-100 text-orange-800" },
  past_due: { label: "Pago pendiente", className: "bg-error-container text-on-error-container" },
  cancelled: { label: "Cancelada", className: "bg-surface-variant text-on-surface-variant" },
};

const collator = new Intl.Collator("es", { numeric: true, sensitivity: "base" });

function geocodeQuery(customer: AddressCustomer): string | null {
  if (!customer.address) return null;
  return [customer.address, customer.cityLine, "España"].filter(Boolean).join(", ");
}

export function AddressesManager({
  customers,
  postalCodes,
}: {
  customers: AddressCustomer[];
  postalCodes: string[];
}) {
  // Ubicaciones cambiadas en esta sesion (se superponen a las del servidor
  // hasta que la pagina se revalida).
  const [overrides, setOverrides] = useState<Record<string, LatLng | null>>({});
  const [filter, setFilter] = useState<Filter>("todas");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<LatLng | null>(null);
  const [placingId, setPlacingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [batch, setBatch] = useState<{ done: number; total: number } | null>(null);
  const [, startTransition] = useTransition();
  const cancelBatch = useRef(false);

  const withPositions = customers.map((customer) => {
    const override = overrides[customer.id];
    const position =
      override !== undefined
        ? override
        : customer.lat != null && customer.lng != null
          ? { lat: customer.lat, lng: customer.lng }
          : null;
    return { ...customer, position };
  });

  const located = withPositions.filter((c) => c.position);
  const pending = withPositions.filter((c) => !c.position && c.address);
  const activeCount = withPositions.filter((c) => c.status === "active").length;

  const q = query.trim().toLowerCase();
  const visible = withPositions
      .filter((c) =>
        filter === "activas" ? c.status === "active" : filter === "sin-ubicar" ? !c.position : true
      )
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.address?.toLowerCase().includes(q) ||
          c.cityLine?.toLowerCase().includes(q)
      )
    .sort((a, b) => collator.compare(a.address ?? "~", b.address ?? "~"));

  const mapItems: AddressMapItem[] = located.map((c) => ({
    id: c.id,
    name: c.name,
    address: [c.address, c.cityLine].filter(Boolean).join(", "),
    lat: c.position!.lat,
    lng: c.position!.lng,
    active: c.status === "active",
  }));

  async function savePosition(customerId: string, position: LatLng | null) {
    const previous = overrides[customerId];
    setOverrides((prev) => ({ ...prev, [customerId]: position }));
    const result = await setProfileLocationAction(customerId, position);
    if (result.error) {
      setOverrides((prev) => {
        const next = { ...prev };
        if (previous === undefined) delete next[customerId];
        else next[customerId] = previous;
        return next;
      });
      setMessage({ tone: "error", text: result.error });
      return false;
    }
    return true;
  }

  async function locate(customer: AddressCustomer) {
    const q = geocodeQuery(customer);
    if (!q) return;
    setBusyId(customer.id);
    setMessage(null);
    try {
      const result = await geocodeAddress(q);
      if (!result) {
        setMessage({
          tone: "info",
          text: `No encontramos "${customer.address}". Colócala a mano en el mapa.`,
        });
        return;
      }
      if (await savePosition(customer.id, result)) {
        setSelectedId(customer.id);
        setFocus(result);
      }
    } catch (error) {
      console.error("[AddressesManager] geocode", error);
      setMessage({ tone: "error", text: "No se pudo buscar la dirección. Inténtalo de nuevo." });
    } finally {
      setBusyId(null);
    }
  }

  async function locateAllPending() {
    cancelBatch.current = false;
    setMessage(null);
    const queue = pending;
    let notFound = 0;
    setBatch({ done: 0, total: queue.length });
    for (let i = 0; i < queue.length; i++) {
      if (cancelBatch.current) break;
      const q = geocodeQuery(queue[i]);
      try {
        const result = q ? await geocodeAddress(q) : null;
        if (result) await savePosition(queue[i].id, result);
        else notFound++;
      } catch (error) {
        console.error("[AddressesManager] geocode batch", error);
        notFound++;
      }
      setBatch({ done: i + 1, total: queue.length });
      if (i < queue.length - 1) await wait(NOMINATIM_DELAY_MS);
    }
    setBatch(null);
    if (notFound > 0) {
      setMessage({
        tone: "info",
        text: `${notFound} ${notFound === 1 ? "dirección no se encontró" : "direcciones no se encontraron"}. Colócalas a mano con "Colocar en el mapa".`,
      });
    }
  }

  function select(customerId: string) {
    setSelectedId(customerId);
    const customer = withPositions.find((c) => c.id === customerId);
    if (customer?.position) setFocus(customer.position);
  }

  function handleMapClick(position: LatLng) {
    if (!placingId) return;
    const id = placingId;
    setPlacingId(null);
    startTransition(async () => {
      if (await savePosition(id, position)) setSelectedId(id);
    });
  }

  const placingCustomer = withPositions.find((c) => c.id === placingId);

  return (
    <div className="space-y-gutter">
      {/* Resumen */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Direcciones", value: withPositions.length, icon: "home_pin" },
          { label: "Con suscripción activa", value: activeCount, icon: "verified" },
          { label: "En el mapa", value: located.length, icon: "location_on" },
          { label: "Sin ubicar", value: withPositions.length - located.length, icon: "wrong_location" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg bg-surface-container-low p-5 shadow-soft">
            <span className="material-symbols-outlined mb-2 text-primary">{stat.icon}</span>
            <p className="font-heading text-headline-md text-on-surface">{stat.value}</p>
            <p className="font-sans text-label-sm text-on-surface-variant">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
        {/* Mapa */}
        <div className="relative h-[360px] overflow-hidden rounded-lg shadow-soft lg:sticky lg:top-6 lg:order-2 lg:col-span-7 lg:h-[calc(100vh-160px)]">
          <AddressesMap
            items={mapItems}
            selectedId={selectedId}
            focusPosition={focus}
            placing={placingId != null}
            onMarkerClick={select}
            onMarkerDragEnd={(id, position) => {
              void savePosition(id, position);
            }}
            onMapClick={handleMapClick}
          />
          {placingCustomer && (
            <div className="absolute left-4 right-4 top-4 z-[1000] flex items-center justify-between gap-3 rounded-lg bg-surface px-4 py-3 shadow-soft-lg">
              <p className="font-sans text-label-md text-on-surface">
                Haz clic en el mapa para colocar a <strong>{placingCustomer.name}</strong>
              </p>
              <button
                type="button"
                onClick={() => setPlacingId(null)}
                className="rounded-full px-3 py-1 font-sans text-label-md text-primary hover:bg-surface-variant"
              >
                Cancelar
              </button>
            </div>
          )}
          <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] flex gap-3 rounded-full bg-surface/90 px-4 py-2 font-sans text-label-sm text-on-surface-variant shadow-soft">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-primary" /> Activa
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-outline" /> Sin suscripción activa
            </span>
          </div>
        </div>

        {/* Listado */}
        <section className="lg:order-1 lg:col-span-5">
          <div className="mb-4 space-y-3">
            <div className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-4 shadow-soft">
              <span className="material-symbols-outlined text-outline">search</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por cliente, calle o código postal…"
                aria-label="Buscar dirección"
                className="min-w-0 flex-1 border-none bg-transparent p-1 font-sans text-body-md text-on-surface focus:outline-none focus:ring-0"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "rounded-full px-4 py-1.5 font-sans text-label-md transition-colors",
                    filter === option.value
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-highest text-on-surface-variant hover:bg-surface-variant"
                  )}
                >
                  {option.label}
                </button>
              ))}
              {batch ? (
                <button
                  type="button"
                  onClick={() => (cancelBatch.current = true)}
                  className="ml-auto flex items-center gap-2 rounded-full border border-primary px-4 py-1.5 font-sans text-label-md text-primary"
                >
                  <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                  Ubicando {batch.done}/{batch.total} · Detener
                </button>
              ) : (
                pending.length > 0 && (
                  <button
                    type="button"
                    onClick={locateAllPending}
                    className="ml-auto flex items-center gap-2 rounded-full bg-tertiary-container px-4 py-1.5 font-sans text-label-md text-on-tertiary-container transition-all hover:brightness-110"
                  >
                    <span className="material-symbols-outlined text-[18px]">travel_explore</span>
                    Ubicar pendientes ({pending.length})
                  </button>
                )
              )}
            </div>
            {message && (
              <p
                role={message.tone === "error" ? "alert" : "status"}
                className={cn(
                  "rounded px-4 py-3 font-sans text-label-md",
                  message.tone === "error"
                    ? "bg-error-container text-on-error-container"
                    : "bg-surface-container-high text-on-surface-variant"
                )}
              >
                {message.text}
              </p>
            )}
          </div>

          <ul className="divide-y divide-outline-variant/50 overflow-hidden rounded-lg bg-surface-container-lowest shadow-soft">
            {visible.map((customer) => {
              const status = customer.status ? STATUS[customer.status] : null;
              const selected = customer.id === selectedId;
              return (
                <li
                  key={customer.id}
                  className={cn(
                    "p-4 transition-colors",
                    selected ? "bg-surface-container-high" : "hover:bg-surface-container-low"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => select(customer.id)}
                    className="flex w-full items-start gap-3 text-left"
                  >
                    <span
                      className={cn(
                        "material-symbols-outlined mt-0.5",
                        customer.position ? "text-primary" : "text-outline"
                      )}
                    >
                      {customer.position ? "location_on" : "location_off"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-sans text-label-md text-on-surface">
                          {customer.name}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-sans text-[11px] font-semibold",
                            status?.className ?? "bg-surface-variant text-on-surface-variant"
                          )}
                        >
                          {customer.planName && customer.status === "active"
                            ? customer.planName
                            : (status?.label ?? "Sin suscripción")}
                        </span>
                      </span>
                      <span className="block font-sans text-body-md text-on-surface-variant">
                        {customer.address ?? "Sin dirección"}
                      </span>
                      {(customer.cityLine || customer.phone) && (
                        <span className="block font-sans text-label-sm text-outline">
                          {[customer.cityLine, customer.phone].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </span>
                  </button>

                  {selected && (
                    <div className="mt-3 flex flex-wrap gap-2 pl-9">
                      {customer.address && (
                        <button
                          type="button"
                          onClick={() => locate(customer)}
                          disabled={busyId === customer.id || batch != null}
                          className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 font-sans text-label-sm text-on-primary transition-all hover:brightness-110 disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[16px]">travel_explore</span>
                          {busyId === customer.id
                            ? "Buscando…"
                            : customer.position
                              ? "Volver a ubicar"
                              : "Ubicar"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPlacingId(customer.id)}
                        className="flex items-center gap-1.5 rounded-full border border-primary px-4 py-1.5 font-sans text-label-sm text-primary transition-colors hover:bg-primary/5"
                      >
                        <span className="material-symbols-outlined text-[16px]">add_location</span>
                        Colocar en el mapa
                      </button>
                      {customer.position && (
                        <button
                          type="button"
                          onClick={() => void savePosition(customer.id, null)}
                          className="flex items-center gap-1.5 rounded-full px-4 py-1.5 font-sans text-label-sm text-error transition-colors hover:bg-error-container"
                        >
                          <span className="material-symbols-outlined text-[16px]">wrong_location</span>
                          Quitar del mapa
                        </button>
                      )}
                      <Link
                        href={`/admin/suscriptores/${customer.id}`}
                        className="flex items-center gap-1.5 rounded-full px-4 py-1.5 font-sans text-label-sm text-on-surface-variant transition-colors hover:bg-surface-variant"
                      >
                        <span className="material-symbols-outlined text-[16px]">person</span>
                        Ver cliente
                      </Link>
                      {customer.position && (
                        <p className="w-full font-sans text-label-sm text-outline">
                          Puedes arrastrar el marcador para ajustar la posición.
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="p-10 text-center font-sans text-body-md text-on-surface-variant">
                No hay direcciones que coincidan.
              </li>
            )}
          </ul>
        </section>
      </div>

      <PostalCodesCard postalCodes={postalCodes} />
    </div>
  );
}

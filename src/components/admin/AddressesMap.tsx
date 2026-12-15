"use client";

// Solo debe cargarse via next/dynamic con { ssr: false } (ver
// AddressesManager.tsx): "leaflet" toca `window`/`document` al importarse.
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import type { DivIcon, LeafletEvent, Marker as LeafletMarker } from "leaflet";
import { MADRID_CENTER } from "@/lib/map-constants";

export interface AddressMapItem {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  /** Cliente con suscripcion activa (se pinta en el color principal). */
  active: boolean;
}

export interface LatLng {
  lat: number;
  lng: number;
}

interface Icons {
  active: DivIcon;
  inactive: DivIcon;
  selected: DivIcon;
}

function useIcons(): Icons | null {
  const [icons, setIcons] = useState<Icons | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((leafletModule) => {
      if (cancelled) return;
      const L = leafletModule.default;
      const make = (colorClassName: string, extra = "") =>
        L.divIcon({
          className: "",
          html: `<div class="flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${colorClassName} text-white shadow-lg ring-2 ring-white ${extra}">
            <span class="material-symbols-outlined" style="font-size: 18px;">home</span>
          </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
      setIcons({
        active: make("bg-primary"),
        inactive: make("bg-outline"),
        selected: make("bg-tertiary-container", "scale-125 ring-4"),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return icons;
}

function ClickHandler({ onClick }: { onClick?: (position: LatLng) => void }) {
  useMapEvents({
    click(event) {
      onClick?.({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

function Focus({ position }: { position: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], Math.max(map.getZoom(), 16), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.lat, position?.lng]);
  return null;
}

/** Encaja todas las direcciones en pantalla la primera vez que se cargan. */
function FitBounds({ items }: { items: AddressMapItem[] }) {
  const map = useMap();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (done || items.length === 0) return;
    import("leaflet").then(({ default: L }) => {
      const bounds = L.latLngBounds(items.map((item) => [item.lat, item.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
      setDone(true);
    });
  }, [done, items, map]);
  return null;
}

export default function AddressesMap({
  items,
  selectedId,
  focusPosition,
  placing,
  onMarkerClick,
  onMarkerDragEnd,
  onMapClick,
}: {
  items: AddressMapItem[];
  selectedId: string | null;
  focusPosition: LatLng | null;
  /** Modo "colocar en el mapa": el cursor cambia y el click fija la posicion. */
  placing: boolean;
  onMarkerClick: (id: string) => void;
  onMarkerDragEnd: (id: string, position: LatLng) => void;
  onMapClick: (position: LatLng) => void;
}) {
  const icons = useIcons();

  if (!icons) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-container-low">
        <p className="font-sans text-body-md text-on-surface-variant">Cargando mapa…</p>
      </div>
    );
  }

  return (
    <MapContainer
      center={MADRID_CENTER}
      zoom={12}
      scrollWheelZoom
      className="h-full w-full"
      style={{ cursor: placing ? "crosshair" : "grab" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onClick={placing ? onMapClick : undefined} />
      <Focus position={focusPosition} />
      <FitBounds items={items} />

      {items.map((item) => (
        <Marker
          key={item.id}
          position={[item.lat, item.lng]}
          icon={item.id === selectedId ? icons.selected : item.active ? icons.active : icons.inactive}
          draggable={item.id === selectedId}
          zIndexOffset={item.id === selectedId ? 1000 : 0}
          eventHandlers={{
            click: () => onMarkerClick(item.id),
            dragend: (event: LeafletEvent) => {
              const { lat, lng } = (event.target as LeafletMarker).getLatLng();
              onMarkerDragEnd(item.id, { lat, lng });
            },
          }}
        >
          <Tooltip direction="top" offset={[0, -16]}>
            <strong>{item.name}</strong>
            <br />
            {item.address}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}

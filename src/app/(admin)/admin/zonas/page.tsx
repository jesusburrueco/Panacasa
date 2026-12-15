import { redirect } from "next/navigation";

// Las zonas y puntos de reparto ya no se gestionan: la pantalla se sustituye
// por el listado y mapa de direcciones.
export default function ZonasPage() {
  redirect("/admin/direcciones");
}

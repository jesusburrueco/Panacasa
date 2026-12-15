import { createClient } from "@/lib/supabase/server";
import { AddressesManager, type AddressCustomer } from "./AddressesManager";

export default async function DireccionesPage() {
  const supabase = await createClient();

  // Direcciones de los clientes (profiles) con su suscripcion mas reciente, y
  // codigos postales con cobertura. No hay zonas ni puntos de reparto.
  const [{ data: profiles, error }, { data: postalCodes }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, full_name, phone, address, city, postal_code, lat, lng, subscriptions ( status, created_at, subscription_plans ( name ) )"
      )
      .eq("role", "user")
      .order("full_name"),
    supabase.from("service_postal_codes").select("postal_code").order("postal_code"),
  ]);

  if (error) {
    console.error("[DireccionesPage] Supabase error:", error);
  }

  const customers: AddressCustomer[] = (profiles ?? []).map((profile) => {
    const latest = [...profile.subscriptions].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    )[0];
    return {
      id: profile.id,
      name: profile.full_name?.trim() || "Cliente sin nombre",
      phone: profile.phone,
      address: profile.address?.trim() || null,
      cityLine: [profile.postal_code, profile.city].filter(Boolean).join(" ") || null,
      postalCode: profile.postal_code,
      lat: profile.lat,
      lng: profile.lng,
      planName: latest?.subscription_plans?.name ?? null,
      status: latest?.status ?? null,
    };
  });

  return (
    <main className="flex-1 px-margin-mobile py-12 md:px-margin-desktop">
      <div className="mb-10">
        <h1 className="mb-2 font-heading text-display-lg-mobile text-on-surface md:text-display-lg">
          Direcciones de entrega
        </h1>
        <p className="max-w-2xl font-sans text-body-lg text-on-surface-variant">
          Todas las direcciones de tus clientes en un listado y sobre el mapa. Ubícalas
          automáticamente o colócalas a mano para preparar el reparto.
        </p>
      </div>

      <AddressesManager
        customers={customers}
        postalCodes={(postalCodes ?? []).map((row) => row.postal_code)}
      />
    </main>
  );
}

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface AddressActionResult {
  error: string | null;
}

function validCoordinate(value: number, max: number): boolean {
  return Number.isFinite(value) && Math.abs(value) <= max;
}

/**
 * Guarda (o borra, con null) la ubicacion en el mapa de la direccion de un
 * cliente. Solo admins: lo garantiza la RLS de profiles (is_admin()).
 */
export async function setProfileLocationAction(
  profileId: string,
  position: { lat: number; lng: number } | null
): Promise<AddressActionResult> {
  if (position && (!validCoordinate(position.lat, 90) || !validCoordinate(position.lng, 180))) {
    return { error: "Coordenadas no válidas." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ lat: position?.lat ?? null, lng: position?.lng ?? null })
    .eq("id", profileId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("[setProfileLocationAction] Supabase error:", error);
    return { error: "No se pudo guardar la ubicación." };
  }

  revalidatePath("/admin/direcciones");
  return { error: null };
}

const POSTAL_CODE = /^\d{5}$/;

export async function addServicePostalCodeAction(code: string): Promise<AddressActionResult> {
  const postalCode = code.trim();
  if (!POSTAL_CODE.test(postalCode)) {
    return { error: "El código postal debe tener 5 dígitos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("service_postal_codes")
    .upsert({ postal_code: postalCode }, { onConflict: "postal_code", ignoreDuplicates: true });

  if (error) {
    console.error("[addServicePostalCodeAction] Supabase error:", error);
    return { error: "No se pudo añadir el código postal." };
  }

  revalidatePath("/admin/direcciones");
  return { error: null };
}

export async function removeServicePostalCodeAction(code: string): Promise<AddressActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("service_postal_codes").delete().eq("postal_code", code);

  if (error) {
    console.error("[removeServicePostalCodeAction] Supabase error:", error);
    return { error: "No se pudo eliminar el código postal." };
  }

  revalidatePath("/admin/direcciones");
  return { error: null };
}

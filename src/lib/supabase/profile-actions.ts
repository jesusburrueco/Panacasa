"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface ProfileActionState {
  error: string | null;
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/perfil");
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const postalCode = String(formData.get("postalCode") ?? "").trim();

  if (!fullName) {
    return { error: "El nombre no puede estar vacío." };
  }

  const { data: current } = await supabase
    .from("profiles")
    .select("address, city, postal_code")
    .eq("id", user.id)
    .single();

  // Si cambia la direccion, su ubicacion en el mapa del admin deja de valer.
  const addressChanged =
    (current?.address ?? "") !== address ||
    (current?.city ?? "") !== city ||
    (current?.postal_code ?? "") !== postalCode;

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone: phone || null,
      address: address || null,
      city: city || null,
      postal_code: postalCode || null,
      ...(addressChanged ? { lat: null, lng: null } : {}),
    })
    .eq("id", user.id);

  if (error) {
    return { error: "No se pudo actualizar el perfil. Inténtalo de nuevo." };
  }

  revalidatePath("/perfil");
  return { error: null };
}

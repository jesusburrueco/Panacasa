import { createClient } from "@/lib/supabase/server";
import { Header } from "./Header";

/** Resuelve la sesion en el servidor para pintar la cabecera correcta sin parpadeo. */
export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <Header isAuthenticated={Boolean(user)} />;
}

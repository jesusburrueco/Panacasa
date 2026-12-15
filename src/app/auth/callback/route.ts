import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Vuelta del login con Google (flujo PKCE de Supabase).
 * En Supabase > Authentication > URL Configuration debe estar permitida
 * la URL `<dominio>/auth/callback` (y la de localhost para desarrollo).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, request.url));
    }
  }

  // El proveedor devuelve ?error=... si el usuario cancela o algo falla.
  return NextResponse.redirect(new URL("/login?error=oauth", request.url));
}

function safeNext(value: string | null): string {
  if (value && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return "/catalogo";
}

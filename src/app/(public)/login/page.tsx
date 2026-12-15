import Image from "next/image";
import Link from "next/link";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { LoginForm } from "./LoginForm";

const promoImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDyk_YzYjHCyBWCoYQ1w_YyOljQhXhMP6YrdoNyvagdDG4r_Vv-r6xx2WWhNsW-_3vQeCm8HyvBGT3C6V8cO7uXM781Lu3fzKlFe_y1BSYaQ89JF1-yqoXs9BzPYOlZznwWzWPxktfN5LVw-Wg9mikBTqE_wcv2RJS_6zm68WXW6G1vdYI9tmK6c7HGEtYJGusjv-KC14ezeWTzMVekSWEhcT3kKC5kpfKADWQAl2cKlnX3Z1IdELX4";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const { redirect, error } = await searchParams;
  const redirectTo = redirect && redirect.startsWith("/") ? redirect : "/catalogo";

  return (
    <main className="flex flex-1 items-center justify-center px-margin-mobile py-16 md:px-margin-desktop">
      <div className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-xl bg-surface-container-lowest shadow-soft-lg md:grid-cols-2">
        {/* Formulario */}
        <section className="flex flex-col justify-center p-8 md:p-16">
          <div className="mx-auto w-full max-w-md space-y-8">
            <div className="space-y-2 text-center md:text-left">
              <h1 className="font-heading text-headline-md text-on-surface">
                Bienvenido de nuevo
              </h1>
              <p className="font-sans text-body-md text-on-surface-variant">
                Entra para hacer tu pedido de mañana.
              </p>
            </div>

            {error === "oauth" && (
              <p className="rounded bg-tertiary-fixed px-4 py-3 font-sans text-label-md text-on-tertiary-fixed">
                No se pudo completar el acceso con Google. Inténtalo de
                nuevo o entra con tu email.
              </p>
            )}

            {error === "confirmacion" && (
              <p className="rounded bg-tertiary-fixed px-4 py-3 font-sans text-label-md text-on-tertiary-fixed">
                No pudimos confirmar tu correo. Pide un nuevo enlace o
                inténtalo de nuevo.
              </p>
            )}

            <OAuthButtons next={redirectTo} />

            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-outline-variant" />
              <span className="font-sans text-label-sm uppercase tracking-widest text-outline">
                o usa tu email
              </span>
              <div className="h-px flex-1 bg-outline-variant" />
            </div>

            <LoginForm redirectTo={redirectTo} />

            <p className="text-center font-sans text-body-md text-on-surface-variant">
              ¿No tienes cuenta?{" "}
              <Link href="/registro" className="font-semibold text-primary hover:underline">
                Regístrate
              </Link>
            </p>
          </div>
        </section>

        {/* Panel promocional */}
        <section className="relative hidden overflow-hidden border-l border-outline-variant md:block">
          <Image
            src={promoImage}
            alt="Desayuno con pan recién horneado"
            fill
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-inverse-surface/20 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end gap-6 p-12">
            <div className="space-y-3">
              <h2 className="font-heading text-headline-md text-white">
                Únete a PanAcasa
              </h2>
              <p className="font-sans text-body-md text-white/80">
                Pan, bollería, desayunos y mucho más en la puerta de tu casa
                cada mañana.
              </p>
            </div>
            <Link
              href="/registro"
              className="inline-flex w-fit items-center justify-center rounded-full border-2 border-white px-8 py-3.5 font-sans text-label-md text-white transition-all hover:bg-white hover:text-primary"
            >
              Crear cuenta
            </Link>
            <p className="font-sans text-label-md italic text-white/70">
              Hecho a mano, entregado fresco.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/supabase/actions";
import { ContactButton } from "@/components/shared/ContactButton";
import { CutoffCountdown } from "@/components/shared/CutoffCountdown";
import { CartButton } from "@/components/cart/CartButton";

const navLinks = [
  { href: "/catalogo", label: "Explorar" },
  { href: "/catalogo?categoria=mercadito", label: "Mercadito" },
  { href: "/plan", label: "Suscripciones" },
];

/** Buscador del catalogo (GET /catalogo?q=). */
function SearchBox({ className }: { className?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const current = pathname === "/catalogo" ? (searchParams.get("q") ?? "") : "";
  const [value, setValue] = useState(current);
  const [synced, setSynced] = useState(current);

  // Si la URL cambia (p. ej. al quitar la busqueda), el campo la sigue.
  if (synced !== current) {
    setSynced(current);
    setValue(current);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const q = value.trim();
    router.push(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  }

  return (
    <form onSubmit={submit} role="search" className={cn("relative", className)}>
      <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">
        search
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Busca pan, croissants, leche, zumos…"
        aria-label="Buscar productos"
        className="h-11 w-full rounded-full border-none bg-surface-container pl-11 pr-4 font-sans text-body-md text-on-surface placeholder:text-on-surface-variant focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </form>
  );
}

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item =
    "flex w-full items-center gap-3 rounded px-3 py-2.5 font-sans text-label-md text-on-surface transition-colors hover:bg-surface-container-low";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Mi cuenta"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-on-surface transition-colors hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined">person</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 animate-fade-up rounded-lg border border-outline-variant bg-surface p-2 shadow-soft-lg"
        >
          <Link href="/perfil" onClick={() => setOpen(false)} className={item} role="menuitem">
            <span className="material-symbols-outlined text-[20px]">account_circle</span>
            Mi cuenta
          </Link>
          <Link href="/plan" onClick={() => setOpen(false)} className={item} role="menuitem">
            <span className="material-symbols-outlined text-[20px]">receipt_long</span>
            Mi plan y pedidos
          </Link>
          <form action={signOutAction}>
            <button type="submit" className={cn(item, "text-error")} role="menuitem">
              <span className="material-symbols-outlined text-[20px]">logout</span>
              Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

/**
 * Cabecera unica (con o sin sesion): franja con la hora limite, logo,
 * navegacion, buscador, cesta y cuenta. En movil el buscador baja a una
 * segunda fila y la navegacion pasa a la barra inferior (MobileNav).
 */
export function Header({ isAuthenticated }: { isAuthenticated: boolean }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full bg-surface">
      <div className="bg-inverse-surface text-inverse-on-surface">
        <div className="mx-auto flex h-9 w-full max-w-content items-center justify-center gap-4 px-margin-mobile md:justify-between md:px-margin-desktop">
          <CutoffCountdown />
          <p className="hidden items-center gap-1.5 font-sans text-label-sm md:flex">
            <span className="material-symbols-outlined icon-fill text-[16px] text-inverse-primary">
              local_shipping
            </span>
            Entrega a domicilio incluida en tu suscripción
          </p>
        </div>
      </div>

      <div className="border-b border-outline-variant">
        <div className="mx-auto flex h-16 w-full max-w-content items-center gap-3 px-margin-mobile md:h-[72px] md:gap-6 md:px-margin-desktop">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="PanAcasa, inicio">
            <Image
              src="/images/logo-panacasa.png"
              alt=""
              width={640}
              height={640}
              priority
              className="h-9 w-9"
            />
            <span className="font-heading text-[22px] font-extrabold tracking-tight text-on-surface">
              Pan<span className="text-primary">Acasa</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const active =
                link.href === "/plan"
                  ? pathname === "/plan"
                  : link.href === "/catalogo" && pathname.startsWith("/catalogo");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-4 py-2 font-sans text-label-md transition-colors",
                    active
                      ? "bg-surface-container text-on-surface"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <Suspense fallback={<div className="hidden h-11 flex-1 md:block" />}>
            <SearchBox className="hidden flex-1 md:block" />
          </Suspense>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <ContactButton variant="icon" className="hidden sm:inline-flex" />
            <CartButton />
            {isAuthenticated ? (
              <AccountMenu />
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-11 items-center rounded-full px-4 font-sans text-label-md text-on-surface transition-colors hover:bg-surface-container-low sm:inline-flex"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="inline-flex h-11 items-center rounded-full bg-inverse-surface px-5 font-sans text-label-md text-inverse-on-surface transition-colors hover:bg-black"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Buscador en movil */}
        <div className="px-margin-mobile pb-3 md:hidden">
          <Suspense fallback={<div className="h-11" />}>
            <SearchBox />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

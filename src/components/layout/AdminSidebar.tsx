"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/supabase/actions";

const navLinks = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/suscriptores", label: "Suscriptores", icon: "group" },
  { href: "/admin/catalogo", label: "Catálogo", icon: "storefront" },
  { href: "/admin/planes", label: "Planes", icon: "event_repeat" },
  { href: "/admin/direcciones", label: "Direcciones", icon: "map" },
  { href: "/admin/pedidos", label: "Pedidos", icon: "shopping_basket" },
  { href: "/admin/logistica", label: "Logística", icon: "local_shipping" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between bg-inverse-surface px-margin-mobile py-3 text-inverse-on-surface md:hidden">
        <span className="font-heading text-headline-sm font-extrabold tracking-tight">
          Pan<span className="text-inverse-primary">Acasa</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu de administracion"
          className="rounded-full p-2 text-inverse-on-surface hover:bg-inverse-on-surface/10"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-inverse-surface/40 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-inverse-surface pt-6 text-inverse-on-surface transition-transform duration-300 md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="mb-8 px-6">
          <span className="font-heading text-headline-md font-extrabold tracking-tight">
            Pan<span className="text-inverse-primary">Acasa</span>
          </span>
          <p className="mt-1 w-fit rounded-full bg-inverse-on-surface/10 px-2.5 py-0.5 font-sans text-label-sm text-inverse-on-surface/70">
            Panel de administración
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {navLinks.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded px-3 py-2.5 font-sans text-label-md transition-colors",
                  active
                    ? "bg-primary text-on-primary"
                    : "text-inverse-on-surface/70 hover:bg-inverse-on-surface/10 hover:text-inverse-on-surface"
                )}
              >
                <span className={cn("material-symbols-outlined text-[22px]", active && "icon-fill")}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-inverse-on-surface/10 p-3">
          <Link
            href="#"
            className="flex items-center gap-3 rounded px-3 py-2 font-sans text-label-md text-inverse-on-surface/70 transition-colors hover:bg-inverse-on-surface/10 hover:text-inverse-on-surface"
          >
            <span className="material-symbols-outlined">help</span>
            Soporte
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded px-3 py-2 font-sans text-label-md text-inverse-on-surface/70 transition-colors hover:bg-inverse-on-surface/10 hover:text-inverse-on-surface"
            >
              <span className="material-symbols-outlined">logout</span>
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

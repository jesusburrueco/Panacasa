"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { cartUnits } from "@/lib/cart";
import { useCart } from "@/components/cart/CartProvider";

const tabs = [
  { href: "/", label: "Inicio", icon: "home", match: (p: string) => p === "/" },
  { href: "/catalogo", label: "Explorar", icon: "search", match: (p: string) => p.startsWith("/catalogo") },
  { href: "/plan", label: "Mi plan", icon: "receipt_long", match: (p: string) => p.startsWith("/plan") },
  { href: "/perfil", label: "Cuenta", icon: "person", match: (p: string) => p.startsWith("/perfil") },
];

/** Barra de pestañas inferior (solo movil), como en las apps de delivery. */
export function MobileNav() {
  const pathname = usePathname();
  const { lines, open } = useCart();
  const units = cartUnits(lines);

  const item = "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 font-sans text-[11px] font-semibold transition-colors";

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-outline-variant bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {tabs.slice(0, 2).map((tab) => (
        <Tab key={tab.href} {...tab} active={tab.match(pathname)} className={item} />
      ))}
      <button type="button" onClick={open} className={cn(item, "text-on-surface-variant")}>
        <span className="relative">
          <span className="material-symbols-outlined">shopping_bag</span>
          {units > 0 && (
            <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-on-primary">
              {units}
            </span>
          )}
        </span>
        Cesta
      </button>
      {tabs.slice(2).map((tab) => (
        <Tab key={tab.href} {...tab} active={tab.match(pathname)} className={item} />
      ))}
    </nav>
  );
}

function Tab({
  href,
  label,
  icon,
  active,
  className,
}: {
  href: string;
  label: string;
  icon: string;
  active: boolean;
  className: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(className, active ? "text-on-surface" : "text-on-surface-variant")}
    >
      <span className={cn("material-symbols-outlined", active && "icon-fill")}>{icon}</span>
      {label}
    </Link>
  );
}

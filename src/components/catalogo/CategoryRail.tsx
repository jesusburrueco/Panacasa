import Link from "next/link";
import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";

/** Carril horizontal de categorias (chips con icono), fijo bajo la cabecera. */
export function CategoryRail({ active }: { active: string | null }) {
  const items = [
    { value: null, label: "Todo", icon: "apps" },
    ...PRODUCT_CATEGORIES.map(({ value, label, icon }) => ({ value, label, icon })),
  ];

  return (
    <nav
      aria-label="Categorías"
      className="sticky top-[157px] z-30 -mx-margin-mobile border-b border-outline-variant bg-surface/95 px-margin-mobile backdrop-blur md:top-[109px] md:-mx-margin-desktop md:px-margin-desktop"
    >
      <ul className="scrollbar-none flex gap-2 overflow-x-auto py-3">
        {items.map((item) => {
          const selected = item.value === active;
          return (
            <li key={item.label} className="shrink-0">
              <Link
                href={item.value ? `/catalogo?categoria=${item.value}` : "/catalogo"}
                aria-current={selected ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-full px-4 font-sans text-label-md transition-colors",
                  selected
                    ? "bg-inverse-surface text-inverse-on-surface"
                    : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                )}
              >
                <span className={cn("material-symbols-outlined text-[18px]", selected && "icon-fill")}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

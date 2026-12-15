import Link from "next/link";
import {
  CONTACT,
  CONTACT_PHONE_DISPLAY,
  contactMailto,
  contactTel,
  contactWhatsapp,
} from "@/lib/constants";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";
import { ORDER_CUTOFF_LABEL } from "@/lib/logistics/types";

const companyLinks = [
  { href: "/plan", label: "Suscripciones" },
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/perfil", label: "Mi cuenta" },
  { href: "#", label: "Privacidad" },
];

const contactLinks = [
  { href: contactTel(), label: CONTACT_PHONE_DISPLAY, icon: "call", external: false },
  { href: contactMailto(), label: CONTACT.email, icon: "mail", external: false },
  { href: contactWhatsapp(), label: "WhatsApp", icon: "chat", external: true },
];

export function Footer() {
  const heading = "mb-3 font-heading text-label-md text-inverse-on-surface";
  const link =
    "font-sans text-label-md font-normal text-inverse-on-surface/70 transition-colors hover:text-inverse-on-surface";

  return (
    <footer className="w-full bg-inverse-surface text-inverse-on-surface">
      <div className="mx-auto grid w-full max-w-content grid-cols-2 gap-8 px-margin-mobile py-12 md:grid-cols-4 md:px-margin-desktop">
        <div className="col-span-2 space-y-3 md:col-span-1">
          <Link href="/" className="font-heading text-[22px] font-extrabold tracking-tight">
            Pan<span className="text-inverse-primary">Acasa</span>
          </Link>
          <p className="font-sans text-label-md font-normal text-inverse-on-surface/70">
            Tu mañana empieza aquí. Pide antes de las {ORDER_CUTOFF_LABEL} y recíbelo al día
            siguiente en casa.
          </p>
        </div>

        <nav aria-label="Categorías">
          <p className={heading}>Comprar</p>
          <ul className="space-y-2">
            {PRODUCT_CATEGORIES.map((category) => (
              <li key={category.value}>
                <Link href={`/catalogo?categoria=${category.value}`} className={link}>
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="PanAcasa">
          <p className={heading}>PanAcasa</p>
          <ul className="space-y-2">
            {companyLinks.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address id="contacto" className="col-span-2 not-italic md:col-span-1">
          <p className={heading}>Contacto</p>
          <ul className="space-y-2">
            {contactLinks.map((item) => (
              <li key={item.icon}>
                <a
                  href={item.href}
                  {...(item.external && { target: "_blank", rel: "noopener noreferrer" })}
                  className={`flex items-center gap-2 ${link}`}
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  {item.label}
                </a>
              </li>
            ))}
            <li className="flex items-center gap-2 font-sans text-label-sm text-inverse-on-surface/50">
              <span className="material-symbols-outlined text-[18px]">location_on</span>
              {CONTACT.address}
            </li>
          </ul>
        </address>
      </div>
      <div className="border-t border-inverse-on-surface/10">
        <p className="mx-auto w-full max-w-content px-margin-mobile py-5 font-sans text-label-sm text-inverse-on-surface/50 md:px-margin-desktop">
          &copy; {new Date().getFullYear()} PanAcasa. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}

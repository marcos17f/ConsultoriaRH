import Link from "next/link";
import type { Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";
import { MobileNav } from "./MobileNav";
import { WhatsAppLink } from "./WhatsAppLink";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/servicos", label: "Serviços" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export function Header({ settings }: { settings: Settings }) {
  return (
    <header className="sticky top-0 z-40 bg-brand-600/95 text-white backdrop-blur">
      <div className="container-page relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-accent-500 text-brand-600">
            {settings.brand_name.charAt(0)}
          </span>
          {settings.brand_name}
        </Link>
        <nav aria-label="Menu principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-full px-4 py-2 font-medium text-white/85 transition-colors duration-150 hover:bg-white/10 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          {settings.whatsapp_number && (
            <WhatsAppLink href={whatsappUrl(settings)} className="btn btn-accent hidden !py-2 sm:inline-flex">
              WhatsApp
            </WhatsAppLink>
          )}
          <MobileNav links={LINKS} />
        </div>
      </div>
    </header>
  );
}

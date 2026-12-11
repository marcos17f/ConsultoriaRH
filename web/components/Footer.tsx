import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Service, Settings } from "@/lib/types";
import { safeHttpUrl, whatsappUrl } from "@/lib/site";

const COMPANY_LINKS = [
  { href: "/sobre", label: "Quem somos" },
  { href: "/#como", label: "Como funciona" },
  { href: "/vagas", label: "Vagas abertas" },
  { href: "/vagas#curriculo", label: "Enviar currículo" },
];

const ICON = "size-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]";

function Social({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-9 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-accent-500 hover:text-accent-500">
      {children}
    </a>
  );
}

// Rodapé em painel de vidro sobre grade de pontos (halftone) na cor da marca.
export function Footer({ settings: s, services }: { settings: Settings; services: Service[] }) {
  const link = "text-white/75 transition-colors hover:text-accent-500";
  const linkedin = safeHttpUrl(s.linkedin);
  const instagram = safeHttpUrl(s.instagram);
  const columns = [
    {
      title: "Soluções",
      links: services.slice(0, 6).map((sv) => ({ href: `/servicos/${sv.slug}`, label: sv.title })),
    },
    { title: "Empresa", links: COMPANY_LINKS },
  ];

  return (
    <footer className="relative overflow-hidden bg-brand-900 px-3 pb-3 pt-24 text-white/85 md:px-4 md:pb-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-100 [background-image:radial-gradient(circle,var(--color-accent-500)_2.4px,transparent_3px)] [background-size:15px_15px] [mask-image:linear-gradient(to_bottom,transparent,black_85%)]"
      />
      <div className="relative mx-auto max-w-6xl rounded-[2rem] border border-white/15 bg-gradient-to-b from-brand-600/55 to-brand-900/75 p-7 shadow-2xl backdrop-blur-sm md:p-12">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Image src="/logo-integra.png" alt={s.brand_name} width={1396} height={302} className="h-10 w-auto rounded-lg bg-white px-3 py-2" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/75">{s.tagline || "Conectamos talentos às empresas que querem crescer."}</p>
            <div className="mt-6 flex gap-2.5">
              {linkedin && (
                <Social href={linkedin} label="LinkedIn">
                  <svg viewBox="0 0 24 24" className={ICON} aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" /></svg>
                </Social>
              )}
              {instagram && (
                <Social href={instagram} label="Instagram">
                  <svg viewBox="0 0 24 24" className={ICON} aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>
                </Social>
              )}
              {s.whatsapp_number && (
                <Social href={whatsappUrl(s)} label="WhatsApp">
                  <svg viewBox="0 0 24 24" className={ICON} aria-hidden="true"><path d="M3 21l1.65-4.9A9 9 0 1 1 8 19.4zM9 10c0 3 2 5 5 5l1.5-1.5-2-1-1 .8c-.8-.4-1.4-1-1.8-1.8l.8-1-1-2z" /></svg>
                </Social>
              )}
            </div>
            <p className="mt-8 text-sm text-white/70">© {new Date().getFullYear()} {s.brand_name}. Todos os direitos reservados.</p>
            <p className="mt-1 text-sm text-white/70">Desenvolvido por <b className="font-semibold text-white/85">MarcosLab</b></p>
          </div>

          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-sm font-bold text-white">{c.title}</p>
              <ul className="mt-4 space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className={link}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <p className="text-sm font-bold text-white">Contato</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/contato" className={link}>Solicitar proposta</Link></li>
              {s.contact_email && <li><a href={`mailto:${s.contact_email}`} className={`${link} break-all`}>{s.contact_email}</a></li>}
              {s.phone && <li><a href={`tel:${s.phone.replace(/\D/g, "")}`} className={link}>{s.phone}</a></li>}
              <li><Link href="/privacidade" className={link}>Política de privacidade</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}

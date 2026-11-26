import { ExternalLink, Mail, Phone } from "lucide-react";
import Link from "next/link";
import type { Settings } from "@/lib/types";

export function Footer({ settings: s }: { settings: Settings }) {
  return (
    <footer className="mt-24 bg-brand-900 text-brand-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="text-xl font-bold text-white">{s.brand_name}</p>
          <p className="mt-2 max-w-xs text-brand-200">{s.tagline}</p>
        </div>
        <div>
          <p className="font-semibold text-white">Contato</p>
          <ul className="mt-3 space-y-2">
            {s.contact_email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4" aria-hidden="true" />
                <a href={`mailto:${s.contact_email}`} className="hover:underline">{s.contact_email}</a>
              </li>
            )}
            {s.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4" aria-hidden="true" />
                <a href={`tel:${s.phone.replace(/\D/g, "")}`} className="hover:underline">{s.phone}</a>
              </li>
            )}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-white">Redes e informações</p>
          <ul className="mt-3 space-y-2">
            {s.linkedin && (
              <li className="flex items-center gap-2">
                <ExternalLink className="size-4" aria-hidden="true" />
                <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">LinkedIn</a>
              </li>
            )}
            {s.instagram && (
              <li className="flex items-center gap-2">
                <ExternalLink className="size-4" aria-hidden="true" />
                <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>
              </li>
            )}
            <li>
              <Link href="/privacidade" className="hover:underline">Política de privacidade</Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-sm text-brand-200">
        © {new Date().getFullYear()} {s.brand_name}. Todos os direitos reservados.
      </p>
    </footer>
  );
}

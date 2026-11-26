import { Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getServices, getSettings } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = { title: "Contato", description: "Fale com a nossa equipe.", alternates: { canonical: "/contato" } };

export default async function ContactPage() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  const wa = s.whatsapp_number ? whatsappUrl(s) : undefined;
  return (
    <div className="container-page grid gap-12 py-16 md:grid-cols-5">
      <div className="md:col-span-2">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Contato</h1>
        <p className="mt-4 text-lg text-muted">Conte o que você precisa. Respondemos o mais rápido possível.</p>
        <ul className="mt-8 space-y-3">
          {s.contact_email && (
            <li className="flex items-center gap-3"><Mail className="size-5 text-brand-600" aria-hidden="true" /><a href={`mailto:${s.contact_email}`} className="hover:underline">{s.contact_email}</a></li>
          )}
          {s.phone && (
            <li className="flex items-center gap-3"><Phone className="size-5 text-brand-600" aria-hidden="true" /><a href={`tel:${s.phone.replace(/\D/g, "")}`} className="hover:underline">{s.phone}</a></li>
          )}
        </ul>
        {wa && <WhatsAppLink href={wa} className="btn btn-accent mt-8">Chamar no WhatsApp</WhatsAppLink>}
      </div>
      <div className="md:col-span-3">
        <Suspense>
          <ContactForm services={services} whatsappHref={wa} />
        </Suspense>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { ServiceCard } from "@/components/ServiceCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getServices, getSettings } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";
import { AREA_LABEL, type Service } from "@/lib/types";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Serviços",
  description: "Conheça os serviços da nossa consultoria.",
  alternates: { canonical: "/servicos" },
};

export default async function ServicesPage() {
  const [services, s] = await Promise.all([getServices(), getSettings()]);
  const byArea = new Map<string, Service[]>();
  for (const s of services) byArea.set(s.area, [...(byArea.get(s.area) ?? []), s]);

  return (
    <div className="container-page py-16">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Soluções em Recrutamento e Seleção</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Consultoria especializada para vagas administrativas e operacionais, do alinhamento do perfil à apresentação dos candidatos.</p>
      {services.length === 0 && <p className="mt-10 rounded-card bg-surface p-8 text-muted">Em breve, novos serviços por aqui.</p>}
      {[...byArea].map(([area, list]) => (
        <section key={area} className="mt-12" aria-label={AREA_LABEL[list[0]!.area]}>
          {byArea.size > 1 && <h2 className="mb-5 text-2xl font-bold">{AREA_LABEL[list[0]!.area]}</h2>}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((sv, i) => (
              <ServiceCard key={sv.id} service={sv} index={i} />
            ))}
          </div>
        </section>
      ))}
      {s.whatsapp_number && (
        <div className="mt-14 text-center">
          <WhatsAppLink href={whatsappUrl(s, "Olá! Gostaria de solicitar uma proposta comercial de Recrutamento e Seleção.")} className="btn btn-accent !rounded-xl">
            Solicitar uma proposta comercial
          </WhatsAppLink>
        </div>
      )}
    </div>
  );
}

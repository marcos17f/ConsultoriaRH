import type { Metadata } from "next";
import { ServiceCard } from "@/components/ServiceCard";
import { getServices } from "@/lib/api";
import { AREA_LABEL, type Service } from "@/lib/types";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Serviços",
  description: "Conheça os serviços da nossa consultoria.",
  alternates: { canonical: "/servicos" },
};

export default async function ServicesPage() {
  const services = await getServices();
  const byArea = new Map<string, Service[]>();
  for (const s of services) byArea.set(s.area, [...(byArea.get(s.area) ?? []), s]);

  return (
    <div className="container-page py-16">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Serviços</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Escolha a área que combina com o momento da sua empresa.</p>
      {services.length === 0 && <p className="mt-10 rounded-card bg-surface p-8 text-muted">Em breve, novos serviços por aqui.</p>}
      {[...byArea].map(([area, list]) => (
        <section key={area} className="mt-12" aria-label={AREA_LABEL[list[0]!.area]}>
          {byArea.size > 1 && <h2 className="mb-5 text-2xl font-bold">{AREA_LABEL[list[0]!.area]}</h2>}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

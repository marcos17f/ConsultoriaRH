import type { Metadata } from "next";
import { BuscaVagas } from "@/components/BuscaVagas";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getJobs, getSettings } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Vagas abertas",
  description: "Veja as oportunidades abertas nos processos seletivos e candidate-se.",
  alternates: { canonical: "/vagas" },
};

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ q?: string; contrato?: string }> }) {
  const { q = "", contrato = "" } = await searchParams;
  const [all, s] = await Promise.all([getJobs(), getSettings()]);
  const terms = norm(q).split(/\s+/).filter(Boolean);
  const jobs = all.filter((j) => {
    const hay = norm(`${j.title} ${j.location ?? ""} ${j.description}`);
    return terms.every((t) => hay.includes(t)) && (!contrato || j.contractType === contrato);
  });
  const locations = [...new Set(all.map((j) => j.location).filter((l): l is string => !!l))];
  const hasWa = !!s.whatsapp_number;
  return (
    <div className="container-page py-16">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Vagas abertas</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Candidate-se às oportunidades dos nossos processos seletivos.</p>
      <div className="mt-8"><BuscaVagas initial={{ q, contrato }} locations={locations} /></div>
      {jobs.length === 0 ? (
        <p className="mt-10 rounded-card bg-surface p-8 text-muted">{all.length ? "Nenhuma vaga encontrada para essa busca. Tente outros termos." : "No momento não há vagas abertas. Envie seu currículo pelo WhatsApp e avisaremos quando surgir uma oportunidade."}</p>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {jobs.map((j) => (
            <li key={j.id} className="flex flex-col rounded-card border border-line bg-white p-7">
              <h2 className="text-xl font-extrabold text-brand-600">{j.title}</h2>
              {(j.location || j.contractType) && <p className="mt-1 text-sm font-semibold text-accent-600">{[j.location, j.contractType].filter(Boolean).join(" · ")}</p>}
              <p className="mt-3 flex-1 whitespace-pre-line text-muted">{j.description}</p>
              {hasWa && (
                <WhatsAppLink href={whatsappUrl(s, `Olá! Gostaria de me candidatar à vaga: ${j.title}.`)} className="btn btn-accent mt-6 self-start !rounded-xl">
                  Candidatar-se
                </WhatsAppLink>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

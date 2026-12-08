import type { Metadata } from "next";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getJobs, getSettings } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Vagas abertas",
  description: "Veja as oportunidades abertas nos processos seletivos e candidate-se.",
  alternates: { canonical: "/vagas" },
};

export default async function JobsPage() {
  const [jobs, s] = await Promise.all([getJobs(), getSettings()]);
  const hasWa = !!s.whatsapp_number;
  return (
    <div className="container-page pb-16 pt-28">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Vagas abertas</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Candidate-se às oportunidades dos nossos processos seletivos.</p>
      {jobs.length === 0 ? (
        <p className="mt-10 rounded-card bg-surface p-8 text-muted">No momento não há vagas abertas. Envie seu currículo pelo WhatsApp e avisaremos quando surgir uma oportunidade.</p>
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

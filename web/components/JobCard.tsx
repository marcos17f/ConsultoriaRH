import { JOB_AREA_LABEL, type Job } from "@/lib/types";
import { WhatsAppLink } from "./WhatsAppLink";

/**
 * Cartão de vaga no estilo da referência "lista de empregos": cartão branco de cantos bem
 * arredondados com um segundo cartão aparecendo por baixo; no hover o da frente sobe e revela o de trás.
 */
export function JobCard({ job, href }: { job: Job; href?: string }) {
  const meta = job.area ? JOB_AREA_LABEL[job.area] : null;
  return (
    <li className="group relative pb-7">
      <span aria-hidden="true" className="absolute inset-x-3 bottom-0 top-10 rounded-[1.75rem] bg-white shadow-[0_18px_40px_-18px_rgb(20_22_25/0.35)] transition-transform duration-300 group-hover:translate-y-1 motion-reduce:transition-none" />
      <article className="relative flex min-h-72 flex-col rounded-[1.75rem] bg-white p-6 shadow-[0_18px_40px_-18px_rgb(20_22_25/0.35)] transition-transform duration-300 ease-out group-hover:-translate-y-3 group-focus-within:-translate-y-3 motion-reduce:transition-none">
        <div className="flex items-start justify-between gap-3 text-sm font-medium text-muted">
          <span>{job.contractType ?? "Contrato a combinar"}</span>
          {meta && <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-brand-600">{meta}</span>}
        </div>
        <div className="flex flex-1 items-center gap-4 py-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-ink">{job.title}</h2>
            <p className="mt-2 line-clamp-2 whitespace-pre-line text-sm text-muted">{job.description}</p>
          </div>
          <span aria-hidden="true" className="flex flex-col items-center gap-1.5">
            <span className="h-9 w-1.5 rounded-full bg-ink" />
            <span className="size-1.5 rounded-full bg-line" />
            <span className="size-1.5 rounded-full bg-line" />
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-integra.png" alt="" className="h-7 w-auto shrink-0" />
            <div className="min-w-0 text-sm leading-tight">
              <p className="truncate font-semibold text-ink">Integra Soluções</p>
              <p className="truncate text-xs text-muted">{job.location ?? "Recrutamento e Seleção"}</p>
            </div>
          </div>
          {href ? (
            <WhatsAppLink href={href} icon={false} className="inline-flex shrink-0 items-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600">
              Ver vaga
            </WhatsAppLink>
          ) : (
            <a href="#curriculo" className="inline-flex shrink-0 items-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600">
              Ver vaga
            </a>
          )}
        </div>
      </article>
    </li>
  );
}

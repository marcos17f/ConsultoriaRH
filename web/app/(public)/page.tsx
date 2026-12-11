import { ArrowRight, Compass, HeartHandshake, LineChart, ListChecks, MessagesSquare, ShieldCheck, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BuscaVagas } from "@/components/BuscaVagas";
import { DeferredContactForm } from "@/components/DeferredContactForm";
import { ServiceCard } from "@/components/ServiceCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getJobs, getServices, getSettings, getTestimonials } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";

export const revalidate = 60;
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const PROPOSAL_MSG = "Olá! Gostaria de solicitar uma proposta comercial de Recrutamento e Seleção.";

const STEPS = [
  { icon: Compass, title: "Alinhamento", text: "Entendimento da vaga, do perfil buscado e das necessidades da empresa." },
  { icon: MessagesSquare, title: "Divulgação", text: "Atração de candidatos com aderência ao perfil da oportunidade." },
  { icon: ListChecks, title: "Triagem", text: "Análise e seleção dos currículos mais alinhados à vaga." },
  { icon: Target, title: "Apresentação", text: "Envio dos candidatos selecionados para a decisão da empresa." },
];

const DIFFERENTIALS = [
  { icon: ShieldCheck, title: "Agilidade com critério", text: "Processos conduzidos com organização e atenção aos requisitos definidos." },
  { icon: HeartHandshake, title: "Atendimento próximo", text: "Contato claro e acompanhamento das etapas junto à empresa." },
  { icon: LineChart, title: "Foco no resultado", text: "Busca por profissionais alinhados à necessidade de cada oportunidade." },
];

const START = [
  { icon: Target, title: "Recrutamento e Seleção", text: "Processos seletivos para vagas administrativas e operacionais.", href: "/servicos" },
  { icon: ListChecks, title: "Triagem estratégica", text: "Análise de currículos e aderência ao perfil de cada vaga.", href: "/servicos" },
  { icon: MessagesSquare, title: "Acompanhamento", text: "Comunicação em todas as etapas até a apresentação dos candidatos.", href: "/contato" },
];

export default async function Home() {
  const [s, services, testimonials, jobs] = await Promise.all([getSettings(), getServices(), getTestimonials(), getJobs()]);
  const locations = [...new Set(jobs.map((j) => j.location).filter((l): l is string => !!l))];
  const wa = s.whatsapp_number ? whatsappUrl(s) : undefined;
  const words = s.home_hero_title.trim().split(/\s+/);
  const heroLast = words.length > 1 ? words.pop() : "";
  const heroStart = words.join(" ");

  return (
    <>
      <section className="container-page pt-4 md:pt-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-brand-900 text-white">
          <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-2/5 md:block">
            {[0, 1, 2].map((i) => (
              <span key={i} className="absolute inset-y-0 w-14 bg-accent-500/30 [clip-path:polygon(0_0,45%_0,100%_50%,45%_100%,0_100%,55%_50%)]" style={{ right: `${10 + i * 22}%` }} />
            ))}
          </div>
          <div className="relative px-7 pb-16 pt-14 md:px-14 md:pb-24 md:pt-20">
            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-tight md:text-6xl">
              {heroStart}
              {heroLast && <> <span className="text-accent-500">{heroLast}</span></>}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/85 md:text-xl">{s.home_hero_subtitle}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/contato" className="btn btn-accent !rounded-xl uppercase">
                Quero contratar <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              {wa && (
                <WhatsAppLink href={wa} className="btn btn-ghost !rounded-xl">
                  Falar no WhatsApp
                </WhatsAppLink>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page relative z-10 mt-10" aria-labelledby="comecar">
        <h2 id="comecar" className="sr-only">Por onde começar</h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {START.map((c) => (
            <li key={c.title}>
              <Link href={c.href} className="group flex h-full flex-col rounded-card bg-white p-7 border border-line transition duration-200 hover:-translate-y-1">
                <c.icon className="size-8 text-brand-600" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-extrabold text-brand-600">{c.title}</h3>
                <p className="mt-2 flex-1 text-muted">{c.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 font-bold text-brand-600">
                  Ver mais <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {services.length > 0 && (
        <div className="mt-20 overflow-hidden border-y border-line py-5" aria-hidden="true">
          <div className="marquee-track">
            {[...services, ...services].map((sv, i) => (
              <span key={i} className="flex items-center whitespace-nowrap text-lg font-bold text-brand-600">
                <span className="mx-6 text-accent-600">•</span>
                {sv.title}
              </span>
            ))}
          </div>
        </div>
      )}

      <section className="container-page pt-20" aria-labelledby="servicos">
        <p className="text-sm font-bold uppercase tracking-wider text-accent-600">Soluções</p>
        <h2 id="servicos" className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-brand-600 md:text-5xl">Consultoria especializada em Recrutamento e Seleção</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">Atendemos vagas administrativas e operacionais, do alinhamento do perfil à apresentação dos candidatos.</p>
        {services.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((sv, i) => (
              <ServiceCard key={sv.id} service={sv} index={i} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-card bg-surface p-8 text-muted">Em breve, novos serviços por aqui.</p>
        )}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-card bg-brand-900 p-7 text-white md:flex-row md:items-center md:p-9">
          <div>
            <p className="text-xl font-extrabold md:text-2xl">Precisa contratar? Fale com a Integra.</p>
            <p className="mt-1 text-white/70">Receba uma proposta comercial sob medida para a sua vaga.</p>
          </div>
          {wa ? (
            <WhatsAppLink href={whatsappUrl(s, PROPOSAL_MSG)} className="btn btn-accent shrink-0 !rounded-xl">
              Solicitar uma proposta comercial
            </WhatsAppLink>
          ) : (
            <Link href="/contato" className="btn btn-accent shrink-0 !rounded-xl">
              Solicitar uma proposta comercial
            </Link>
          )}
        </div>
      </section>

      <section className="container-page pt-14" aria-labelledby="busca-vagas">
        <h2 id="busca-vagas" className="mb-5 text-center text-2xl font-extrabold tracking-tight text-brand-600 md:text-3xl">Procurando uma oportunidade?</h2>
        <BuscaVagas locations={locations} />
      </section>

      <section id="como" className="mt-20 bg-brand-900 py-20 text-white" aria-labelledby="como-titulo">
        <div className="container-page">
          <p className="text-sm font-bold uppercase tracking-wider text-accent-500">Como funciona</p>
          <h2 id="como-titulo" className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">Um processo simples, organizado e transparente</h2>
          <p className="mt-3 text-white/80">Conduzimos cada etapa com clareza para agilizar a sua contratação com segurança.</p>
          <ol className="mt-14 grid gap-10 md:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.title} className="text-center">
                <div className="flex items-center">
                  <span className="mx-auto grid size-16 shrink-0 place-items-center rounded-full bg-accent-500 text-lg font-extrabold text-ink md:mx-0">0{i + 1}</span>
                  {i < STEPS.length - 1 && <span aria-hidden="true" className="ml-4 hidden h-px flex-1 bg-accent-500 md:block" />}
                </div>
                <h3 className="mt-5 text-xl font-bold md:text-left">{st.title}</h3>
                <p className="mt-2 text-white/75 md:text-left">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page pt-20" aria-labelledby="diferenciais">
        <h2 id="diferenciais" className="text-3xl font-extrabold tracking-tight md:text-4xl">Mais do que preencher vagas: construir conexões</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {DIFFERENTIALS.map((d) => (
            <li key={d.title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-500 text-brand-600">
                <d.icon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold">{d.title}</h3>
                <p className="mt-1 text-muted">{d.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {s.home_about_text && (
        <section className="container-page pt-20" aria-labelledby="sobre">
          <div className="rounded-card bg-brand-900 p-8 text-brand-100 md:p-14">
            <h2 id="sobre" className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">Quem somos</h2>
            <p className="mt-4 max-w-3xl text-lg">{s.home_about_text}</p>
            <Link href="/sobre" className="btn btn-accent mt-8">Conheça nossa história</Link>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="container-page pt-20" aria-labelledby="depoimentos">
          <h2 id="depoimentos" className="text-3xl font-extrabold tracking-tight md:text-4xl">O que dizem sobre nós</h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <li key={t.id} className="rounded-card border border-line bg-white p-6">
                <blockquote className="text-muted">“{t.text}”</blockquote>
                <p className="mt-4 font-bold">{t.author}</p>
                {t.role && <p className="text-sm text-muted">{t.role}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-page py-20" aria-labelledby="contato">
        <p className="text-sm font-bold uppercase tracking-wider text-accent-600">Contato</p>
        <h2 id="contato" className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">Sua próxima contratação começa aqui.</h2>
        <p className="mt-3 text-muted">Escolha o canal ideal para falar com a nossa equipe.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] border border-line bg-white p-7 shadow-sm">
            <h3 className="text-2xl font-extrabold text-brand-600">Para empresas</h3>
            <p className="mb-5 mt-2 text-muted">Solicite uma proposta informando nome, empresa, e-mail, telefone e dados da vaga.</p>
            <DeferredContactForm services={services} whatsappHref={wa} />
          </div>
          <div className="rounded-[2rem] border border-line bg-white p-7 shadow-sm">
            <h3 className="text-2xl font-extrabold text-brand-600">Para candidatos</h3>
            <p className="mt-2 text-muted">Quer participar dos processos seletivos? Envie seu currículo em PDF e acompanhe as oportunidades abertas.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/vagas#curriculo" className="btn btn-accent !rounded-xl">
                Enviar currículo
              </Link>
              {wa && (
                <WhatsAppLink href={whatsappUrl(s, "Olá! Gostaria de saber mais sobre os processos seletivos da Integra Soluções.")} className="btn btn-outline !rounded-xl">
                  Falar no WhatsApp
                </WhatsAppLink>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

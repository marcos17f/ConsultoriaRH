import { ArrowRight, Compass, HeartHandshake, LineChart, ListChecks, MessagesSquare, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { ServiceCard } from "@/components/ServiceCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getServices, getSettings, getTestimonials } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";

export const revalidate = 60;

const STEPS = [
  { icon: Compass, title: "Diagnóstico", text: "Entendemos a sua realidade, seus times e onde estão os gargalos." },
  { icon: ListChecks, title: "Plano sob medida", text: "Desenhamos um plano claro, com prioridades e prazos realistas." },
  { icon: Target, title: "Execução acompanhada", text: "Colocamos o plano em prática junto com a sua equipe." },
  { icon: LineChart, title: "Resultados", text: "Medimos, ajustamos e evoluímos de forma contínua." },
];

const DIFFERENTIALS = [
  { icon: HeartHandshake, title: "Atendimento próximo", text: "Você fala direto com quem executa, sem intermediários." },
  { icon: ShieldCheck, title: "Confidencialidade", text: "Dados de pessoas tratados com ética e dentro da LGPD." },
  { icon: MessagesSquare, title: "Linguagem simples", text: "Orientações práticas, sem jargão e sem enrolação." },
];

export default async function Home() {
  const [s, services, testimonials] = await Promise.all([getSettings(), getServices(), getTestimonials()]);
  const wa = s.whatsapp_number ? whatsappUrl(s) : undefined;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white">
        <div aria-hidden="true" className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-100/70 blur-3xl" />
        <div aria-hidden="true" className="absolute -left-24 bottom-0 size-72 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="container-page relative py-20 md:py-32">
          <p className="inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-sm">{s.brand_name}</p>
          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight md:text-6xl">{s.home_hero_title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted md:text-xl">{s.home_hero_subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {wa && (
              <WhatsAppLink href={wa} className="btn btn-accent">
                Falar no WhatsApp
              </WhatsAppLink>
            )}
            <Link href="/contato" className="btn btn-primary">
              Solicitar contato <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page pt-20" aria-labelledby="servicos">
        <h2 id="servicos" className="text-3xl font-extrabold tracking-tight md:text-4xl">Nossos serviços</h2>
        <p className="mt-3 max-w-2xl text-muted">Soluções para cada momento da sua empresa.</p>
        {services.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((sv) => (
              <ServiceCard key={sv.id} service={sv} />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-card bg-surface p-8 text-muted">Em breve, novos serviços por aqui.</p>
        )}
      </section>

      <section className="mt-24 bg-surface py-20" aria-labelledby="como">
        <div className="container-page">
          <h2 id="como" className="text-3xl font-extrabold tracking-tight md:text-4xl">Como trabalhamos</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.title} className="rounded-card bg-white p-6">
                <span className="text-sm font-bold text-accent-600">0{i + 1}</span>
                <st.icon className="mt-3 size-7 text-brand-600" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold">{st.title}</h3>
                <p className="mt-1 text-muted">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page pt-20" aria-labelledby="diferenciais">
        <h2 id="diferenciais" className="text-3xl font-extrabold tracking-tight md:text-4xl">Por que escolher a gente</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {DIFFERENTIALS.map((d) => (
            <li key={d.title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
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

      <section className="container-page pt-20" aria-labelledby="contato">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <h2 id="contato" className="text-3xl font-extrabold tracking-tight md:text-4xl">Vamos conversar?</h2>
            <p className="mt-3 text-muted">Conte o que você precisa e retornamos rapidinho.</p>
          </div>
          <div className="md:col-span-3">
            <Suspense>
              <ContactForm services={services} whatsappHref={wa} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}

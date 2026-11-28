import { ArrowRight, Compass, HeartHandshake, LineChart, ListChecks, MessagesSquare, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { DeferredContactForm } from "@/components/DeferredContactForm";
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

// Arquivo em web/public/video/hero.mp4. NEXT_PUBLIC_HERO_VIDEO troca o caminho; defina vazio para desligar o vídeo (hero só com o fundo marinho).
const HERO_VIDEO = process.env.NEXT_PUBLIC_HERO_VIDEO ?? "/video/hero.mp4";

const START = [
  { icon: Compass, title: "Entender e diagnosticar", text: "Mapeamos a sua realidade e onde estão os gargalos.", href: "/servicos" },
  { icon: Target, title: "Planejar e executar", text: "Plano sob medida, colocado em prática junto com o seu time.", href: "/servicos" },
  { icon: LineChart, title: "Sustentar e evoluir", text: "Medimos resultados e ajustamos de forma contínua.", href: "/contato" },
];

export default async function Home() {
  const [s, services, testimonials] = await Promise.all([getSettings(), getServices(), getTestimonials()]);
  const wa = s.whatsapp_number ? whatsappUrl(s) : undefined;
  const words = s.home_hero_title.trim().split(/\s+/);
  const heroLast = words.length > 1 ? words.pop() : "";
  const heroStart = words.join(" ");

  return (
    <>
      <section className="relative overflow-hidden bg-brand-600 text-white">
        {HERO_VIDEO && (
          <>
            <video aria-hidden="true" autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 size-full object-cover motion-reduce:hidden">
              <source src={HERO_VIDEO} type="video/mp4" />
            </video>
            <div aria-hidden="true" className="absolute inset-0 bg-brand-600/80" />
          </>
        )}
        <div aria-hidden="true" className="absolute -right-32 -top-32 size-[28rem] rounded-full bg-brand-500 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-40 left-1/3 size-96 rounded-full bg-cyan/15 blur-3xl" />
        <div className="container-page relative pb-40 pt-20 md:pb-48 md:pt-32">
          <p className="inline-block rounded-full bg-accent-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">{s.brand_name}</p>
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">
            {heroStart}
            {heroLast && <> <span className="text-accent-500">{heroLast}</span></>}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80 md:text-xl">{s.home_hero_subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {wa && (
              <WhatsAppLink href={wa} className="btn btn-accent">
                Falar no WhatsApp
              </WhatsAppLink>
            )}
            <Link href="/contato" className="btn btn-ghost">
              Solicitar contato <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page relative z-10 -mt-24 md:-mt-28" aria-labelledby="comecar">
        <h2 id="comecar" className="sr-only">Por onde começar</h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {START.map((c) => (
            <li key={c.title}>
              <Link href={c.href} className="group flex h-full flex-col rounded-card bg-white p-7 shadow-xl transition duration-200 hover:-translate-y-1">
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

      <section className="mt-20 bg-surface py-20" aria-labelledby="como">
        <div className="container-page">
          <h2 id="como" className="text-3xl font-extrabold tracking-tight md:text-4xl">Como trabalhamos</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st, i) => (
              <li key={st.title} className="rounded-card bg-white p-6">
                <span className="text-5xl font-extrabold text-brand-200">0{i + 1}</span>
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

      <section className="container-page pt-20" aria-labelledby="contato">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <h2 id="contato" className="text-3xl font-extrabold tracking-tight md:text-4xl">Vamos conversar?</h2>
            <p className="mt-3 text-muted">Conte o que você precisa e retornamos rapidinho.</p>
          </div>
          <div className="md:col-span-3">
            <DeferredContactForm services={services} whatsappHref={wa} />
          </div>
        </div>
      </section>
    </>
  );
}

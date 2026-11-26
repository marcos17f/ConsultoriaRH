import { Check } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { Markdown } from "@/components/Markdown";
import { ServiceIcon } from "@/components/ServiceIcon";
import { TrackView } from "@/components/TrackingClient";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { getService, getServices, getSettings } from "@/lib/api";
import { whatsappUrl } from "@/lib/site";
import { AREA_LABEL } from "@/lib/types";

export const revalidate = 60;
type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const service = await getService((await params).slug);
  if (!service) return {};
  const title = service.seoTitle || service.title;
  const description = service.seoDescription || service.summary;
  return {
    title,
    description,
    alternates: { canonical: `/servicos/${service.slug}` },
    openGraph: { title, description, images: service.coverImageUrl ? [{ url: service.coverImageUrl }] : undefined },
  };
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const [service, services, s] = await Promise.all([getService(slug), getServices(), getSettings()]);
  if (!service) notFound();
  const wa = s.whatsapp_number
    ? whatsappUrl(s, `Olá! Tenho interesse em ${service.title}.`)
    : undefined;

  return (
    <article>
      <TrackView event="service_view" props={{ service: service.slug }} />
      <header className="bg-gradient-to-b from-brand-50 to-white">
        <div className="container-page py-16">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-600 text-white">
            <ServiceIcon name={service.icon} className="size-7" />
          </span>
          <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-accent-600">{AREA_LABEL[service.area]}</p>
          <h1 className="mt-1 max-w-3xl text-4xl font-extrabold tracking-tight md:text-5xl">{service.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">{service.summary}</p>
        </div>
      </header>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {service.coverImageUrl && (
            <Image
              src={service.coverImageUrl}
              alt=""
              width={1200}
              height={630}
              unoptimized={service.coverImageUrl.startsWith("http://localhost")}
              className="mb-8 aspect-[1200/630] w-full rounded-card object-cover"
              priority
            />
          )}
          <Markdown>{service.description}</Markdown>
          {service.benefits.length > 0 && (
            <section className="mt-10" aria-labelledby="beneficios">
              <h2 id="beneficios" className="text-2xl font-bold">Benefícios</h2>
              <ul className="mt-4 space-y-3">
                {service.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" />
                    {b}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {wa && (
            <WhatsAppLink href={wa} className="btn btn-accent mt-10">
              Falar sobre este serviço no WhatsApp
            </WhatsAppLink>
          )}
        </div>
        <aside className="lg:col-span-2" aria-labelledby="form-titulo">
          <div className="rounded-card border border-line bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 id="form-titulo" className="mb-4 text-xl font-bold">Solicitar contato</h2>
            <Suspense>
              <ContactForm services={services} whatsappHref={wa} defaultServiceId={service.id} />
            </Suspense>
          </div>
        </aside>
      </div>
    </article>
  );
}

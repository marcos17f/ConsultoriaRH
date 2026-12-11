"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { track } from "@/lib/analytics";
import type { LeadForm } from "@/lib/schemas";
import { isUuid } from "@/lib/site";
import type { ApiErrorBody } from "@/lib/types";
import { readTracking } from "./TrackingClient";
import { WhatsAppLink } from "./WhatsAppLink";

interface Props {
  services: { id: string; slug: string; title: string }[];
  whatsappHref?: string;
  /** Serviço pré-selecionado (página do serviço). */
  defaultServiceId?: string;
}

function Field({ label, error, children, id }: { label: string; error?: string; children: ReactNode; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error && <p id={`${id}-erro`} role="alert" className="mt-1 text-sm text-[#b42318]">{error}</p>}
    </div>
  );
}

// zod + resolver ficam fora do JS inicial: baixados no primeiro foco/validação e memoizados.
let resolverLoad: Promise<Resolver<LeadForm>> | null = null;
function loadResolver() {
  resolverLoad ??= Promise.all([import("@hookform/resolvers/zod"), import("@/lib/schemas")])
    .then(([{ zodResolver }, { leadSchema }]) => zodResolver(leadSchema) as Resolver<LeadForm>)
    .catch((e) => {
      resolverLoad = null; // permite nova tentativa se o chunk falhar
      throw e;
    });
  return resolverLoad;
}
const lazyResolver: Resolver<LeadForm> = async (values, context, options) => (await loadResolver())(values, context, options);

export function ContactForm({ services, whatsappHref, defaultServiceId }: Props) {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LeadForm>({
    resolver: lazyResolver,
    defaultValues: { consent: false, serviceId: defaultServiceId ?? "" },
  });

  // ?servico=<slug> pré-seleciona o serviço; lido no cliente para a página continuar estática.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("servico");
    const id = services.find((s) => s.slug === slug)?.id;
    if (id) setValue("serviceId", id);
  }, [services, setValue]);

  const invalid = (name: keyof LeadForm) => ({
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${name}-erro` : undefined,
  });

  async function onSubmit(values: LeadForm) {
    setServerError(null);
    try {
      const res = await fetch("/api/public/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          phone: values.phone || undefined,
          company: values.company || undefined,
          serviceId: isUuid(values.serviceId) ? values.serviceId : undefined,
          ...readTracking(),
        }),
      });
      if (res.status === 201) {
        track("form_submit");
        setDone(true);
        return;
      }
      const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
      if (res.status === 400 && body?.fieldErrors?.length) {
        body.fieldErrors.forEach((f) => setError(f.field as keyof LeadForm, { message: f.message }));
      } else if (res.status === 429) {
        setServerError("Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.");
      } else {
        setServerError("Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.");
      }
    } catch {
      setServerError("Sem conexão. Verifique sua internet e tente novamente.");
    }
  }

  if (done) {
    return (
      <div role="status" className="rounded-card border border-brand-200 bg-brand-50 p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-brand-600" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-bold">Mensagem enviada!</h3>
        <p className="mt-2 text-muted">Recebemos seu contato e responderemos em breve.</p>
        {whatsappHref && (
          <WhatsAppLink href={whatsappHref} className="btn btn-accent mt-6">
            Prefere falar agora? Chame no WhatsApp
          </WhatsAppLink>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(onSubmit)(e).catch(() => setServerError("Não foi possível enviar agora. Verifique a conexão e tente novamente."));
      }}
      onFocus={() => void loadResolver().catch(() => {})}
      noValidate className="grid gap-4 sm:grid-cols-2">
      <Field id="name" label="Nome *" error={errors.name?.message}>
        <input id="name" autoComplete="name" className="field" {...invalid("name")} {...register("name")} />
      </Field>
      <Field id="email" label="E-mail *" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" className="field" {...invalid("email")} {...register("email")} />
      </Field>
      <Field id="phone" label="Telefone" error={errors.phone?.message}>
        <input id="phone" type="tel" autoComplete="tel" className="field" {...invalid("phone")} {...register("phone")} />
      </Field>
      <Field id="company" label="Empresa" error={errors.company?.message}>
        <input id="company" autoComplete="organization" className="field" {...invalid("company")} {...register("company")} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="serviceId" label="Serviço de interesse" error={errors.serviceId?.message}>
          <select id="serviceId" className="field" {...invalid("serviceId")} {...register("serviceId")}>
            <option value="">Ainda não sei / outro assunto</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field id="message" label="Mensagem *" error={errors.message?.message}>
          <textarea id="message" rows={5} className="field" {...invalid("message")} {...register("message")} />
        </Field>
      </div>

      {/* Honeypot: invisível para pessoas e leitores de tela; robôs costumam preencher. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Não preencha este campo</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 size-5 accent-brand-600" {...invalid("consent")} {...register("consent")} />
          <span>
            Li e aceito a <Link href="/privacidade" className="font-semibold text-brand-700 underline">política de privacidade</Link> e
            autorizo o uso dos meus dados para retorno deste contato (LGPD). *
          </span>
        </label>
        {errors.consent && <p id="consent-erro" role="alert" className="mt-1 text-sm text-[#b42318]">{errors.consent.message}</p>}
      </div>

      {serverError && (
        <p role="alert" className="rounded-xl bg-[#fef3f2] p-3 text-sm text-[#b42318] sm:col-span-2">{serverError}</p>
      )}

      <div className="sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full sm:w-auto">
          {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Enviando…" : "Enviar mensagem"}
        </button>
      </div>
    </form>
  );
}

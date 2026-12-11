"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { JOB_AREAS, JOB_AREA_LABEL } from "@/lib/types";

const MAX = 2 * 1024 * 1024;

/** Banco de talentos: envia o PDF e os dados para /api/public/candidates (multipart, com aceite LGPD). */
export function CurriculoForm({ jobs }: { jobs: { id: string; title: string }[] }) {
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!name) return setError("Informe seu nome.");
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError("Informe um e-mail válido.");
    data.set("name", name);
    data.set("email", email);
    const fileInput = form.elements.namedItem("resume") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (!file || file.size === 0) return setError("Anexe seu currículo em PDF.");
    if (file.size > MAX) return setError("O PDF deve ter no máximo 2 MB.");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return setError("Envie o currículo em PDF.");
    data.set("resume", file);
    if (!data.get("consent")) return setError("Aceite a política de privacidade para enviar.");
    data.set("consent", "true");
    for (const key of ["phone", "city", "area", "jobId", "message"]) {
      const v = data.get(key);
      if (typeof v === "string" && !v.trim()) data.delete(key);
    }
    setSending(true);
    try {
      const res = await fetch("/api/public/candidates", { method: "POST", body: data });
      if (res.ok) return setDone(true);
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      setError(res.status === 429 ? "Muitos envios. Tente novamente em alguns minutos." : (body?.message ?? "Não foi possível enviar. Tente novamente."));
    } catch {
      setError("Sem conexão. Tente novamente.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="rounded-card bg-surface p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-accent-600" aria-hidden="true" />
        <p className="mt-3 text-xl font-bold">Currículo recebido!</p>
        <p className="mt-1 text-muted">Ele entra no nosso banco de talentos e avisamos quando surgir uma vaga com o seu perfil.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-card border border-line bg-white p-7 md:grid-cols-2">
      <div>
        <label htmlFor="cv-name" className="mb-1.5 block text-sm font-semibold">Nome *</label>
        <input id="cv-name" name="name" required maxLength={120} autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="cv-email" className="mb-1.5 block text-sm font-semibold">E-mail *</label>
        <input id="cv-email" name="email" type="email" required maxLength={255} autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="cv-phone" className="mb-1.5 block text-sm font-semibold">Telefone / WhatsApp</label>
        <input id="cv-phone" name="phone" maxLength={30} autoComplete="tel" className="field" />
      </div>
      <div>
        <label htmlFor="cv-city" className="mb-1.5 block text-sm font-semibold">Cidade</label>
        <input id="cv-city" name="city" maxLength={120} className="field" />
      </div>
      <div>
        <label htmlFor="cv-area" className="mb-1.5 block text-sm font-semibold">Área de interesse</label>
        <select id="cv-area" name="area" className="field" defaultValue="">
          <option value="">Qualquer</option>
          {JOB_AREAS.map((a) => <option key={a} value={a}>{JOB_AREA_LABEL[a]}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="cv-job" className="mb-1.5 block text-sm font-semibold">Vaga</label>
        <select id="cv-job" name="jobId" className="field" defaultValue="">
          <option value="">Banco de talentos (qualquer vaga)</option>
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <label htmlFor="cv-file" className="mb-1.5 block text-sm font-semibold">Currículo em PDF (até 2 MB) *</label>
        <input id="cv-file" name="resume" type="file" accept="application/pdf,.pdf" required className="field" />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="cv-msg" className="mb-1.5 block text-sm font-semibold">Mensagem (opcional)</label>
        <textarea id="cv-msg" name="message" rows={3} maxLength={1000} className="field" />
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <label className="flex items-start gap-3 text-sm md:col-span-2">
        <input type="checkbox" name="consent" className="mt-1 size-5 accent-brand-600" />
        <span>
          Li e aceito a <Link href="/privacidade" className="font-semibold text-brand-700 underline">política de privacidade</Link> e autorizo o uso do meu currículo em processos seletivos.
        </span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-[#fef3f2] p-3 text-sm text-[#b42318] md:col-span-2">{error}</p>}
      <div className="md:col-span-2">
        <button type="submit" disabled={sending} className="btn btn-accent">
          {sending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />} Enviar currículo
        </button>
      </div>
    </form>
  );
}

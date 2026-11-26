"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";
import { useToast } from "@/components/admin/Toast";
import { Skeleton, StatusBadge } from "@/components/admin/ui";
import { api } from "@/lib/session";
import { LEAD_STATUS_LABEL, type LeadDetail, type LeadStatus } from "@/lib/types";

const STATUSES = Object.keys(LEAD_STATUS_LABEL) as LeadStatus[];

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium">{value || "—"}</dd>
    </div>
  );
}

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const toast = useToast();
  const qc = useQueryClient();
  const [note, setNote] = useState("");
  const key = ["lead", id];
  const { data: lead, isLoading, error } = useQuery({ queryKey: key, queryFn: () => api<LeadDetail>(`/api/admin/leads/${id}`) });

  const setStatus = useMutation({
    mutationFn: (status: LeadStatus) => api(`/api/admin/leads/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => {
      toast("Status atualizado");
      qc.invalidateQueries({ queryKey: key });
    },
    onError: () => toast("Não foi possível atualizar o status", "error"),
  });
  const addNote = useMutation({
    mutationFn: () => api(`/api/admin/leads/${id}/notes`, { method: "POST", body: { note } }),
    onSuccess: () => {
      setNote("");
      toast("Nota adicionada");
      qc.invalidateQueries({ queryKey: key });
    },
    onError: () => toast("Não foi possível salvar a nota", "error"),
  });

  if (isLoading) return <Skeleton className="h-64" />;
  if (error || !lead) return <p role="alert" className="text-[#b42318]">Lead não encontrado.</p>;

  const phone = lead.phone?.replace(/\D/g, "");
  return (
    <div className="space-y-6">
      <Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700"><ArrowLeft className="size-4" aria-hidden="true" /> Voltar aos leads</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{lead.name}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={lead.status} />
          <select aria-label="Mudar status" className="field !w-auto !py-1.5" value={lead.status} onChange={(e) => setStatus.mutate(e.target.value as LeadStatus)}>
            {STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>)}
          </select>
          {phone && (
            <a href={`https://wa.me/${phone.length <= 11 ? "55" + phone : phone}`} target="_blank" rel="noopener noreferrer" className="btn btn-accent !gap-1.5 !py-2">
              <MessageCircle className="size-4" aria-hidden="true" /> Abrir no WhatsApp
            </a>
          )}
          <a href={`mailto:${lead.email}`} className="btn btn-outline !gap-1.5 !py-2"><Mail className="size-4" aria-hidden="true" /> Enviar e-mail</a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-5 rounded-card border border-line bg-white p-6 lg:col-span-2" aria-label="Dados do lead">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Info label="E-mail" value={lead.email} />
            <Info label="Telefone" value={lead.phone} />
            <Info label="Empresa" value={lead.company} />
            <Info label="Serviço de interesse" value={lead.serviceTitle} />
            <Info label="Recebido em" value={new Date(lead.createdAt).toLocaleString("pt-BR")} />
            <Info label="Consentimento LGPD em" value={new Date(lead.consentAt).toLocaleString("pt-BR")} />
          </dl>
          <div>
            <h2 className="text-sm text-muted">Mensagem</h2>
            <p className="mt-1 whitespace-pre-wrap">{lead.message}</p>
          </div>
          <dl className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <Info label="Origem" value={lead.source} />
            <Info label="Página de entrada" value={lead.landingPage} />
            <Info label="utm_source" value={lead.utmSource} />
            <Info label="utm_medium" value={lead.utmMedium} />
            <Info label="utm_campaign" value={lead.utmCampaign} />
          </dl>
        </section>

        <section className="rounded-card border border-line bg-white p-6" aria-label="Notas">
          <h2 className="font-bold">Notas</h2>
          <ol className="mt-4 space-y-4 border-l-2 border-brand-100 pl-4">
            {lead.notes.length === 0 && <li className="text-sm text-muted">Nenhuma nota ainda.</li>}
            {lead.notes.map((n) => (
              <li key={n.id}>
                <p className="whitespace-pre-wrap">{n.note}</p>
                <p className="mt-1 text-xs text-muted">{n.author} · {new Date(n.createdAt).toLocaleString("pt-BR")}</p>
              </li>
            ))}
          </ol>
          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) addNote.mutate();
            }}
          >
            <label htmlFor="nota" className="mb-1.5 block text-sm font-semibold">Nova nota</label>
            <textarea id="nota" rows={3} maxLength={2000} className="field" value={note} onChange={(e) => setNote(e.target.value)} />
            <button type="submit" disabled={addNote.isPending || !note.trim()} className="btn btn-primary mt-3 !py-2">Adicionar nota</button>
          </form>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/admin/AuthProvider";
import { useToast } from "@/components/admin/Toast";
import { ConfirmDialog, Empty, Skeleton } from "@/components/admin/ui";
import { ApiError, api, apiRaw } from "@/lib/session";
import { CANDIDATE_STATUS_LABEL, JOB_AREA_LABEL, type Candidate, type CandidateStatus, type Page } from "@/lib/types";

const STATUSES = Object.keys(CANDIDATE_STATUS_LABEL) as CandidateStatus[];
const SIZE = 20;

export default function CandidatesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const [toDelete, setToDelete] = useState<Candidate | null>(null);

  const params = new URLSearchParams({ page: String(page), size: String(SIZE) });
  if (status) params.set("status", status);
  const list = useQuery({ queryKey: ["candidates", params.toString()], queryFn: () => api<Page<Candidate>>(`/api/admin/candidates?${params}`) });

  const setCandidateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CandidateStatus }) => api(`/api/admin/candidates/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => {
      toast("Status atualizado");
      qc.invalidateQueries({ queryKey: ["candidates"] });
    },
    onError: () => toast("Não foi possível atualizar o status", "error"),
  });

  async function openResume(c: Candidate) {
    try {
      const blob = await (await apiRaw(`/api/admin/candidates/${c.id}/resume`)).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `curriculo-${c.name.replace(/[^\p{L}\p{N}]+/gu, "-")}.pdf`; // baixa em vez de abrir: sem popup bloqueado nem PDF renderizado no painel
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      toast(e instanceof ApiError && e.status === 404 ? "O arquivo deste currículo não foi encontrado" : "Não foi possível baixar o currículo", "error");
    }
  }

  async function remove() {
    if (!toDelete) return;
    try {
      await api(`/api/admin/candidates/${toDelete.id}`, { method: "DELETE" });
      toast("Currículo excluído");
      qc.invalidateQueries({ queryKey: ["candidates"] });
    } catch {
      toast("Não foi possível excluir", "error");
    }
    setToDelete(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Currículos</h1>
        <select aria-label="Status" className="field !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
          <option value="">Todos os status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{CANDIDATE_STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      <p className="text-sm text-muted">Currículos enviados em /vagas. Os dados são pessoais: exclua quando o candidato pedir ou quando não forem mais necessários.</p>

      {list.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : list.error ? (
        <p role="alert" className="text-[#b42318]">Não foi possível carregar os currículos.</p>
      ) : !list.data?.content.length ? (
        <Empty title="Nenhum currículo" text="Quando um candidato enviar o currículo pelo site, ele aparece aqui." />
      ) : (
        <>
          <ul className="space-y-2">
            {list.data.content.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.name}<span className="font-normal text-muted"> · {[c.area && JOB_AREA_LABEL[c.area], c.city].filter(Boolean).join(" · ") || "Sem área informada"}</span></p>
                  <p className="truncate text-sm text-muted">{c.email}{c.phone ? ` · ${c.phone}` : ""}{c.jobTitle ? ` · Vaga: ${c.jobTitle}` : " · Banco de talentos"}</p>
                  {c.message && <p className="mt-1 text-sm">{c.message}</p>}
                  <p className="mt-1 text-xs text-muted">{new Date(c.createdAt).toLocaleDateString("pt-BR")}</p>
                </div>
                <select aria-label={`Status de ${c.name}`} className="field !w-auto !py-1.5 text-sm" value={c.status} onChange={(e) => setCandidateStatus.mutate({ id: c.id, status: e.target.value as CandidateStatus })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{CANDIDATE_STATUS_LABEL[s]}</option>)}
                </select>
                <button type="button" onClick={() => openResume(c)} className="btn btn-outline !gap-1.5 !px-4 !py-1.5 text-sm"><FileText className="size-4" aria-hidden="true" /> Baixar PDF</button>
                {user.role === "ADMIN" && (
                  <button type="button" aria-label={`Excluir ${c.name}`} onClick={() => setToDelete(c)} className="grid size-9 place-items-center rounded-lg text-[#b42318] hover:bg-[#fef3f2]"><Trash2 className="size-4" /></button>
                )}
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">{list.data.totalElements} currículo(s) · página {list.data.number + 1} de {Math.max(list.data.totalPages, 1)}</span>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline !py-1.5" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Anterior</button>
              <button type="button" className="btn btn-outline !py-1.5" disabled={page + 1 >= list.data.totalPages} onClick={() => setPage((p) => p + 1)}>Próxima</button>
            </div>
          </div>
        </>
      )}
      <ConfirmDialog open={!!toDelete} title="Excluir currículo?" text={`O currículo de "${toDelete?.name ?? ""}" e o arquivo PDF serão removidos definitivamente.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}

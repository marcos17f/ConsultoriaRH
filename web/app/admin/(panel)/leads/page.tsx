"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Download } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { useAuth } from "@/components/admin/AuthProvider";
import { useToast } from "@/components/admin/Toast";
import { Empty, Skeleton, StatusBadge } from "@/components/admin/ui";
import { api, apiRaw } from "@/lib/session";
import { LEAD_STATUS_LABEL, type LeadRow, type LeadStatus, type Page, type Service } from "@/lib/types";

const STATUSES = Object.keys(LEAD_STATUS_LABEL) as LeadStatus[];
const SIZE = 20;

export default function LeadsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [filters, setFilters] = useState({ q: "", status: "", serviceId: "", source: "", from: "", to: "" });
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState({ field: "createdAt", dir: "desc" });
  const q = useDeferredValue(filters.q);
  const source = useDeferredValue(filters.source);

  const params = new URLSearchParams({ page: String(page), size: String(SIZE), sort: `${sort.field},${sort.dir}` });
  for (const [k, v] of Object.entries({ ...filters, q, source })) if (v) params.set(k, v);

  const leads = useQuery({ queryKey: ["leads", params.toString()], queryFn: () => api<Page<LeadRow>>(`/api/admin/leads?${params}`) });
  const services = useQuery({ queryKey: ["services"], queryFn: () => api<Service[]>("/api/admin/services") });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: LeadStatus }) => api(`/api/admin/leads/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => {
      toast("Status atualizado");
      qc.invalidateQueries({ queryKey: ["leads"] });
    },
    onError: () => toast("Não foi possível atualizar o status", "error"),
  });

  function change(k: keyof typeof filters, v: string) {
    setFilters((f) => ({ ...f, [k]: v }));
    setPage(0);
  }

  function toggleSort(field: string) {
    setSort((s) => ({ field, dir: s.field === field && s.dir === "asc" ? "desc" : "asc" }));
  }

  async function exportCsv() {
    try {
      const p = new URLSearchParams(params);
      p.delete("page");
      p.delete("size");
      p.delete("sort");
      const blob = await (await apiRaw(`/api/admin/leads/export?${p}`)).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "leads.csv";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast("Não foi possível exportar", "error");
    }
  }

  const SortIcon = sort.dir === "asc" ? ArrowUp : ArrowDown;
  const th = (field: string, label: string) => (
    <th scope="col" aria-sort={sort.field === field ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 text-left font-semibold">
      <button type="button" onClick={() => toggleSort(field)} className="inline-flex items-center gap-1">
        {label} {sort.field === field && <SortIcon className="size-4" aria-hidden="true" />}
      </button>
    </th>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Leads</h1>
        {user.role === "ADMIN" && (
          <button type="button" onClick={exportCsv} className="btn btn-outline !gap-2 !py-2">
            <Download className="size-4" aria-hidden="true" /> Exportar CSV
          </button>
        )}
      </div>

      <div className="grid gap-3 rounded-card border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input aria-label="Buscar por nome ou e-mail" placeholder="Buscar nome ou e-mail" className="field lg:col-span-2" value={filters.q} onChange={(e) => change("q", e.target.value)} />
        <select aria-label="Status" className="field" value={filters.status} onChange={(e) => change("status", e.target.value)}>
          <option value="">Todos os status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>)}
        </select>
        <select aria-label="Serviço" className="field" value={filters.serviceId} onChange={(e) => change("serviceId", e.target.value)}>
          <option value="">Todos os serviços</option>
          {services.data?.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
        <input aria-label="Origem" placeholder="Origem (ex.: linkedin)" className="field" value={filters.source} onChange={(e) => change("source", e.target.value)} />
        <div className="flex gap-2">
          <input aria-label="De" type="date" className="field" value={filters.from} onChange={(e) => change("from", e.target.value)} />
          <input aria-label="Até" type="date" className="field" value={filters.to} onChange={(e) => change("to", e.target.value)} />
        </div>
      </div>

      {leads.isLoading ? (
        <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12" />)}</div>
      ) : leads.error ? (
        <p role="alert" className="text-[#b42318]">Não foi possível carregar os leads.</p>
      ) : !leads.data?.content.length ? (
        <Empty title="Nenhum lead encontrado" text="Quando alguém enviar o formulário do site, o contato aparece aqui." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-card border border-line bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-surface">
                <tr>
                  {th("name", "Nome")}
                  <th scope="col" className="px-4 py-3 text-left font-semibold">Serviço</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold">Origem</th>
                  {th("createdAt", "Data")}
                  <th scope="col" className="px-4 py-3 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {leads.data.content.map((l) => (
                  <tr key={l.id} className="border-b border-line last:border-0 hover:bg-brand-50/40">
                    <td className="px-4 py-3">
                      <Link href={`/admin/leads/${l.id}`} className="font-semibold text-brand-700 hover:underline">{l.name}</Link>
                      <div className="text-muted">{l.email}</div>
                    </td>
                    <td className="px-4 py-3">{l.serviceTitle ?? "—"}</td>
                    <td className="px-4 py-3">{l.source ?? "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{new Date(l.createdAt).toLocaleDateString("pt-BR")}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.status} />
                      <select aria-label={`Mudar status de ${l.name}`} className="field ml-2 !w-auto !py-1 text-xs" value={l.status} onChange={(e) => setStatus.mutate({ id: l.id, status: e.target.value as LeadStatus })}>
                        {STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS_LABEL[s]}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">{leads.data.totalElements} lead(s) · página {leads.data.number + 1} de {Math.max(leads.data.totalPages, 1)}</span>
            <div className="flex gap-2">
              <button type="button" className="btn btn-outline !py-1.5" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Anterior</button>
              <button type="button" className="btn btn-outline !py-1.5" disabled={page + 1 >= leads.data.totalPages} onClick={() => setPage((p) => p + 1)}>Próxima</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

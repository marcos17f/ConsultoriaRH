"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "@/components/admin/Toast";
import { ConfirmDialog, Empty, Skeleton } from "@/components/admin/ui";
import { api } from "@/lib/session";
import { AREA_LABEL, type Service } from "@/lib/types";

export default function ServicesAdminPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["services"], queryFn: () => api<Service[]>("/api/admin/services") });
  const [items, setItems] = useState<Service[]>([]);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<Service | null>(null);

  useEffect(() => {
    if (data) setItems(data);
  }, [data]);

  async function reorder(next: Service[]) {
    const previous = items;
    setItems(next);
    try {
      await api("/api/admin/services/reorder", { method: "PATCH", body: next.map((s) => s.id) });
      qc.invalidateQueries({ queryKey: ["services"] });
    } catch {
      setItems(previous);
      toast("Não foi possível reordenar", "error");
    }
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    next.splice(to, 0, next.splice(from, 1)[0]!);
    reorder(next);
  }

  async function togglePublish(s: Service) {
    try {
      await api(`/api/admin/services/${s.id}/publish`, { method: "PATCH", body: { published: !s.published } });
      toast(s.published ? "Serviço despublicado" : "Serviço publicado");
      qc.invalidateQueries({ queryKey: ["services"] });
    } catch {
      toast("Não foi possível alterar a publicação", "error");
    }
  }

  async function remove() {
    if (!toDelete) return;
    try {
      await api(`/api/admin/services/${toDelete.id}`, { method: "DELETE" });
      toast("Serviço excluído");
      qc.invalidateQueries({ queryKey: ["services"] });
    } catch {
      toast("Não foi possível excluir", "error");
    }
    setToDelete(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Serviços</h1>
        <Link href="/admin/servicos/novo" className="btn btn-primary !gap-1.5 !py-2"><Plus className="size-4" aria-hidden="true" /> Novo serviço</Link>
      </div>
      <p className="text-sm text-muted">Arraste (ou use as setas) para mudar a ordem em que os serviços aparecem no site.</p>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : error ? (
        <p role="alert" className="text-[#b42318]">Não foi possível carregar os serviços.</p>
      ) : items.length === 0 ? (
        <Empty title="Nenhum serviço ainda" text="Crie o primeiro serviço para ele aparecer no site." />
      ) : (
        <ul className="space-y-2">
          {items.map((s, i) => (
            <li
              key={s.id}
              draggable
              onDragStart={() => setDragFrom(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragFrom !== null) move(dragFrom, i);
                setDragFrom(null);
              }}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3"
            >
              <GripVertical className="size-5 cursor-grab text-muted" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{s.title}</p>
                <p className="text-sm text-muted">{AREA_LABEL[s.area]} · /{s.slug}</p>
              </div>
              <div className="flex items-center">
                <button type="button" aria-label={`Subir ${s.title}`} disabled={i === 0} onClick={() => move(i, i - 1)} className="grid size-9 place-items-center rounded-lg hover:bg-brand-50 disabled:opacity-30"><ArrowUp className="size-4" /></button>
                <button type="button" aria-label={`Descer ${s.title}`} disabled={i === items.length - 1} onClick={() => move(i, i + 1)} className="grid size-9 place-items-center rounded-lg hover:bg-brand-50 disabled:opacity-30"><ArrowDown className="size-4" /></button>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" role="switch" className="size-5 accent-brand-600" checked={s.published} onChange={() => togglePublish(s)} />
                Publicado
              </label>
              <Link href={`/admin/servicos/${s.id}`} aria-label={`Editar ${s.title}`} className="grid size-9 place-items-center rounded-lg hover:bg-brand-50"><Pencil className="size-4" /></Link>
              <button type="button" aria-label={`Excluir ${s.title}`} onClick={() => setToDelete(s)} className="grid size-9 place-items-center rounded-lg text-[#b42318] hover:bg-[#fef3f2]"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog open={!!toDelete} title="Excluir serviço?" text={`"${toDelete?.title ?? ""}" será removido do site. Os leads já recebidos continuam salvos.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}

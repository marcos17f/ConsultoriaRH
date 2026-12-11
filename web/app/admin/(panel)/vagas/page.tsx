"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/components/admin/AuthProvider";
import { useToast } from "@/components/admin/Toast";
import { ConfirmDialog, Empty, FieldError, Label, Modal, Skeleton } from "@/components/admin/ui";
import { ApiError, api } from "@/lib/session";
import { CONTRACT_TYPES, JOB_AREAS, JOB_AREA_LABEL, type Job } from "@/lib/types";

interface Form {
  title: string;
  location: string;
  contractType: string;
  area: string;

  description: string;
  published: boolean;
  sortOrder: number;
}
const BLANK: Form = { title: "", location: "", contractType: "", area: "", description: "", published: true, sortOrder: 0 };

export default function JobsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Job | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Job | null>(null);
  const { data, isLoading, error } = useQuery({ queryKey: ["jobs"], queryFn: () => api<Job[]>("/api/admin/jobs") });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Form>({ defaultValues: BLANK });

  useEffect(() => {
    if (editing) reset(editing === "new" ? BLANK : { title: editing.title, location: editing.location ?? "", contractType: editing.contractType ?? "", area: editing.area ?? "", description: editing.description, published: editing.published, sortOrder: editing.sortOrder });
  }, [editing, reset]);

  async function save(v: Form) {
    try {
      const body = { ...v, location: v.location || null, contractType: v.contractType || null, area: v.area || null, sortOrder: Number(v.sortOrder) || 0 };
      if (editing && editing !== "new") await api(`/api/admin/jobs/${editing.id}`, { method: "PUT", body });
      else await api("/api/admin/jobs", { method: "POST", body });
      toast("Vaga salva");
      qc.invalidateQueries({ queryKey: ["jobs"] });
      setEditing(null);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Não foi possível salvar", "error");
    }
  }

  async function remove() {
    if (!toDelete) return;
    try {
      await api(`/api/admin/jobs/${toDelete.id}`, { method: "DELETE" });
      toast("Vaga excluída");
      qc.invalidateQueries({ queryKey: ["jobs"] });
    } catch {
      toast("Não foi possível excluir", "error");
    }
    setToDelete(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Vagas</h1>
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary !gap-1.5 !py-2"><Plus className="size-4" aria-hidden="true" /> Nova vaga</button>
      </div>
      {isLoading ? <Skeleton className="h-32" /> : error ? <p role="alert" className="text-[#b42318]">Não foi possível carregar as vagas.</p> : !data?.length ? <Empty title="Nenhuma vaga" text="Vagas publicadas aparecem na página /vagas do site." /> : (
        <ul className="space-y-2">
          {data.map((t) => (
            <li key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t.title}{(t.area || t.location || t.contractType) && <span className="font-normal text-muted"> · {[t.area && JOB_AREA_LABEL[t.area], t.location, t.contractType].filter(Boolean).join(" · ")}</span>}</p>
                <p className="truncate text-sm text-muted">{t.description}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${t.published ? "bg-brand-100 text-brand-700" : "bg-line text-muted"}`}>{t.published ? "Publicado" : "Rascunho"}</span>
              <button type="button" aria-label={`Editar ${t.title}`} onClick={() => setEditing(t)} className="grid size-9 place-items-center rounded-lg hover:bg-brand-50"><Pencil className="size-4" /></button>
              {user.role === "ADMIN" && (
                <button type="button" aria-label={`Excluir ${t.title}`} onClick={() => setToDelete(t)} className="grid size-9 place-items-center rounded-lg text-[#b42318] hover:bg-[#fef3f2]"><Trash2 className="size-4" /></button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Nova vaga" : "Editar vaga"}>
        <form onSubmit={handleSubmit(save)} className="space-y-4">
<div><Label htmlFor="t-title">Título da vaga</Label><input id="t-title" maxLength={160} className="field" {...register("title", { validate: (v) => v.trim().length > 0 || "Informe o título" })} /><FieldError message={errors.title?.message} /></div> <div><Label htmlFor="t-loc">Cidade / modalidade</Label><input id="t-loc" maxLength={120} className="field" {...register("location")} /></div> <div><Label htmlFor="t-type">Tipo de contrato</Label><select id="t-type" className="field" {...register("contractType")}>
            <option value="">Não informado</option>
            {editing && editing !== "new" && editing.contractType && !(CONTRACT_TYPES as readonly string[]).includes(editing.contractType) && <option value={editing.contractType}>{editing.contractType}</option>}
            {CONTRACT_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></div> <div><Label htmlFor="t-area">Área</Label><select id="t-area" className="field" {...register("area")}><option value="">Não informada</option>{JOB_AREAS.map((a) => <option key={a} value={a}>{JOB_AREA_LABEL[a]}</option>)}</select></div> <div><Label htmlFor="t-desc">Descrição</Label><textarea id="t-desc" rows={5} maxLength={2000} className="field" {...register("description", { validate: (v) => v.trim().length > 0 || "Informe a descrição" })} /><FieldError message={errors.description?.message} /></div>
          <div><Label htmlFor="t-order">Ordem</Label><input id="t-order" type="number" className="field" {...register("sortOrder")} /></div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-5 accent-brand-600" {...register("published")} /> Publicado no site</label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline !py-2">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary !py-2">Salvar</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!toDelete} title="Excluir vaga?" text={`A vaga "${toDelete?.title ?? ""}" será removida.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}

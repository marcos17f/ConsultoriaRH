"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/components/admin/AuthProvider";
import { useToast } from "@/components/admin/Toast";
import { ConfirmDialog, Empty, FieldError, Label, Modal, Skeleton } from "@/components/admin/ui";
import { ApiError, api } from "@/lib/session";
import type { Testimonial } from "@/lib/types";

interface Form {
  author: string;
  role: string;
  text: string;
  published: boolean;
  sortOrder: number;
}
const BLANK: Form = { author: "", role: "", text: "", published: true, sortOrder: 0 };

export default function TestimonialsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Testimonial | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);
  const { data, isLoading, error } = useQuery({ queryKey: ["testimonials"], queryFn: () => api<Testimonial[]>("/api/admin/testimonials") });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Form>({ defaultValues: BLANK });

  useEffect(() => {
    if (editing) reset(editing === "new" ? BLANK : { author: editing.author, role: editing.role ?? "", text: editing.text, published: editing.published, sortOrder: editing.sortOrder });
  }, [editing, reset]);

  async function save(v: Form) {
    try {
      const body = { ...v, role: v.role || null, sortOrder: Number(v.sortOrder) || 0 };
      if (editing && editing !== "new") await api(`/api/admin/testimonials/${editing.id}`, { method: "PUT", body });
      else await api("/api/admin/testimonials", { method: "POST", body });
      toast("Depoimento salvo");
      qc.invalidateQueries({ queryKey: ["testimonials"] });
      setEditing(null);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Não foi possível salvar", "error");
    }
  }

  async function remove() {
    if (!toDelete) return;
    try {
      await api(`/api/admin/testimonials/${toDelete.id}`, { method: "DELETE" });
      toast("Depoimento excluído");
      qc.invalidateQueries({ queryKey: ["testimonials"] });
    } catch {
      toast("Não foi possível excluir", "error");
    }
    setToDelete(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Depoimentos</h1>
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary !gap-1.5 !py-2"><Plus className="size-4" aria-hidden="true" /> Novo depoimento</button>
      </div>
      {isLoading ? <Skeleton className="h-32" /> : error ? <p role="alert" className="text-[#b42318]">Não foi possível carregar os depoimentos.</p> : !data?.length ? <Empty title="Nenhum depoimento" text="Depoimentos publicados aparecem na home do site." /> : (
        <ul className="space-y-2">
          {data.map((t) => (
            <li key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t.author}{t.role && <span className="font-normal text-muted"> · {t.role}</span>}</p>
                <p className="truncate text-sm text-muted">{t.text}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${t.published ? "bg-brand-100 text-brand-700" : "bg-line text-muted"}`}>{t.published ? "Publicado" : "Rascunho"}</span>
              <button type="button" aria-label={`Editar ${t.author}`} onClick={() => setEditing(t)} className="grid size-9 place-items-center rounded-lg hover:bg-brand-50"><Pencil className="size-4" /></button>
              {user.role === "ADMIN" && (
                <button type="button" aria-label={`Excluir ${t.author}`} onClick={() => setToDelete(t)} className="grid size-9 place-items-center rounded-lg text-[#b42318] hover:bg-[#fef3f2]"><Trash2 className="size-4" /></button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Novo depoimento" : "Editar depoimento"}>
        <form onSubmit={handleSubmit(save)} className="space-y-4">
          <div><Label htmlFor="t-author">Autor</Label><input id="t-author" maxLength={120} className="field" {...register("author", { validate: (v) => v.trim().length > 0 || "Informe o autor" })} /><FieldError message={errors.author?.message} /></div>
          <div><Label htmlFor="t-role">Cargo / empresa</Label><input id="t-role" maxLength={120} className="field" {...register("role")} /></div>
          <div><Label htmlFor="t-text">Depoimento</Label><textarea id="t-text" rows={4} maxLength={600} className="field" {...register("text", { validate: (v) => v.trim().length > 0 || "Informe o depoimento" })} /><FieldError message={errors.text?.message} /></div>
          <div><Label htmlFor="t-order">Ordem</Label><input id="t-order" type="number" className="field" {...register("sortOrder")} /></div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-5 accent-brand-600" {...register("published")} /> Publicado no site</label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline !py-2">Cancelar</button>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary !py-2">Salvar</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!toDelete} title="Excluir depoimento?" text={`O depoimento de "${toDelete?.author ?? ""}" será removido.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}

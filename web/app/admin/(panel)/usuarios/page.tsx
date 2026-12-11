"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { RequireAdmin, useAuth } from "@/components/admin/AuthProvider";
import { useToast } from "@/components/admin/Toast";
import { Empty, FieldError, Label, Modal, Skeleton } from "@/components/admin/ui";
import { userSchema, type UserForm } from "@/lib/schemas";
import { ApiError, api } from "@/lib/session";
import type { User } from "@/lib/types";

const BLANK: UserForm = { name: "", email: "", password: "", role: "EDITOR", active: true };

function UserDialog({ user, open, onClose }: { user: User | "new" | null; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const qc = useQueryClient();
  const editing = user && user !== "new" ? user : null;
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<UserForm>({ resolver: zodResolver(userSchema), defaultValues: BLANK });

  useEffect(() => {
    if (open) reset(editing ? { name: editing.name, email: editing.email, password: "", role: editing.role, active: editing.active } : BLANK);
  }, [open, editing, reset]);

  async function save(v: UserForm) {
    if (!editing && !v.password) return setError("password", { message: "Informe uma senha (mínimo 8 caracteres)" });
    try {
      if (editing) {
        await api(`/api/admin/users/${editing.id}`, { method: "PUT", body: { name: v.name, role: v.role, active: v.active } });
        if (v.password) await api(`/api/admin/users/${editing.id}/password`, { method: "PATCH", body: { password: v.password } });
      } else {
        await api("/api/admin/users", { method: "POST", body: { name: v.name, email: v.email, password: v.password, role: v.role } });
      }
      toast("Usuário salvo");
      qc.invalidateQueries({ queryKey: ["users"] });
      onClose();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Não foi possível salvar", "error");
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? "Editar usuário" : "Novo usuário"}>
      <form onSubmit={handleSubmit(save)} noValidate className="space-y-4">
        <div><Label htmlFor="u-name">Nome</Label><input id="u-name" className="field" {...register("name")} /><FieldError message={errors.name?.message} /></div>
        <div><Label htmlFor="u-email">E-mail</Label><input id="u-email" type="email" disabled={!!editing} className="field disabled:bg-surface" {...register("email")} /><FieldError message={errors.email?.message} /></div>
        <div>
          <Label htmlFor="u-pass">{editing ? "Nova senha (deixe em branco para manter)" : "Senha"}</Label>
          <input id="u-pass" type="password" autoComplete="new-password" className="field" {...register("password")} />
          <FieldError message={errors.password?.message} />
        </div>
        <div>
          <Label htmlFor="u-role">Perfil</Label>
          <select id="u-role" className="field" {...register("role")}><option value="EDITOR">Editor</option><option value="ADMIN">Administrador</option></select>
        </div>
        {editing && <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-5 accent-brand-600" {...register("active")} /> Usuário ativo</label>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-outline !py-2">Cancelar</button>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary !py-2">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const [dialog, setDialog] = useState<User | "new" | null>(null);
  const { data, isLoading, error } = useQuery({ queryKey: ["users"], enabled: me.role === "ADMIN", queryFn: () => api<User[]>("/api/admin/users") });

  return (
    <RequireAdmin>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">Usuários</h1>
          <button type="button" onClick={() => setDialog("new")} className="btn btn-primary !gap-1.5 !py-2"><Plus className="size-4" aria-hidden="true" /> Novo usuário</button>
        </div>
        {isLoading ? <Skeleton className="h-40" /> : error ? <p role="alert" className="text-[#b42318]">Não foi possível carregar os usuários.</p> : !data?.length ? <Empty title="Nenhum usuário" /> : (
          <div className="overflow-x-auto rounded-card border border-line bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-surface"><tr><th scope="col" className="px-4 py-3 text-left font-semibold">Nome</th><th scope="col" className="px-4 py-3 text-left font-semibold">Perfil</th><th scope="col" className="px-4 py-3 text-left font-semibold">Situação</th><th scope="col" className="px-4 py-3"><span className="sr-only">Ações</span></th></tr></thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3"><p className="font-semibold">{u.name}</p><p className="text-muted">{u.email}</p></td>
                    <td className="px-4 py-3">{u.role === "ADMIN" ? "Administrador" : "Editor"}</td>
                    <td className="px-4 py-3">{u.active ? "Ativo" : "Inativo"}</td>
                    <td className="px-4 py-3 text-right"><button type="button" aria-label={`Editar ${u.name}`} onClick={() => setDialog(u)} className="grid size-9 place-items-center rounded-lg hover:bg-brand-50"><Pencil className="size-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <UserDialog user={dialog} open={dialog !== null} onClose={() => setDialog(null)} />
      </div>
    </RequireAdmin>
  );
}

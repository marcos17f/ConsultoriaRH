"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { RequireAdmin, useAuth } from "@/components/admin/AuthProvider";
import { useToast } from "@/components/admin/Toast";
import { Label, Skeleton } from "@/components/admin/ui";
import { ApiError, api } from "@/lib/session";
import type { SettingKey, Settings } from "@/lib/types";

type Field = { key: SettingKey; label: string; long?: boolean; upload?: boolean };
const GROUPS: { title: string; fields: Field[] }[] = [
  { title: "Marca", fields: [{ key: "brand_name", label: "Nome da marca" }, { key: "owner_name", label: "Nome do responsável" }, { key: "tagline", label: "Frase de efeito" }] },
  {
    title: "Contatos",
    fields: [
      { key: "whatsapp_number", label: "WhatsApp (com DDI, só números. Ex.: 5511999999999)" },
      { key: "whatsapp_default_message", label: "Mensagem padrão do WhatsApp" },
      { key: "contact_email", label: "E-mail de contato" },
      { key: "phone", label: "Telefone" },
    ],
  },
  {
    title: "Home",
    fields: [
      { key: "home_hero_title", label: "Título principal" },
      { key: "home_hero_subtitle", label: "Subtítulo" },
      { key: "home_about_text", label: "Texto “Quem somos” resumido", long: true },
    ],
  },
  {
    title: "Sobre e privacidade (aceitam Markdown)",
    fields: [
      { key: "about_history", label: "Nossa história", long: true },
      { key: "about_values", label: "Nossos valores", long: true },
      { key: "privacy_policy", label: "Política de privacidade e termos", long: true },
    ],
  },
  {
    title: "SEO e redes",
    fields: [
      { key: "default_seo_title", label: "Título padrão para buscadores" },
      { key: "default_seo_description", label: "Descrição padrão para buscadores" },
      { key: "og_image_url", label: "Imagem de compartilhamento (URL ou envio, 1200x630)", upload: true },
      { key: "instagram", label: "Instagram (URL)" },
      { key: "linkedin", label: "LinkedIn (URL)" },
    ],
  },
];

function Group({ title, fields, values }: { title: string; fields: Field[]; values: Settings }) {
  const toast = useToast();
  const qc = useQueryClient();
  const { register, handleSubmit, reset, setValue, formState: { isSubmitting, isDirty } } = useForm<Record<string, string>>({ defaultValues: values });
  useEffect(() => {
    if (!isDirty) reset(values);
  }, [values, isDirty, reset]);

  async function save(v: Record<string, string>) {
    const body = Object.fromEntries(fields.map((f) => [f.key, v[f.key] ?? ""]));
    try {
      const updated = await api<Settings>("/api/admin/settings", { method: "PUT", body });
      reset(updated);
      toast(`${title.split(" (")[0]} salvo`);
      qc.setQueryData(["settings"], updated);
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Não foi possível salvar", "error");
    }
  }

  async function upload(key: string, file: File | undefined) {
    if (!file) return;
    try {
      const body = new FormData();
      body.append("file", file);
      const { url } = await api<{ url: string }>("/api/admin/uploads", { method: "POST", body });
      setValue(key, url, { shouldDirty: true });
      toast("Imagem enviada. Clique em Salvar");
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Não foi possível enviar a imagem", "error");
    }
  }

  return (
    <form onSubmit={handleSubmit(save)} className="space-y-4 rounded-card border border-line bg-white p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {fields.map((f) => (
        <div key={f.key}>
          <Label htmlFor={f.key}>{f.label}</Label>
          {f.long ? <textarea id={f.key} rows={5} className="field" {...register(f.key)} /> : <input id={f.key} className="field" {...register(f.key)} />}
          {f.upload && <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Enviar imagem para ${f.label}`} className="mt-2 text-sm" onChange={(e) => upload(f.key, e.target.files?.[0])} />}
        </div>
      ))}
      <button type="submit" disabled={isSubmitting || !isDirty} className="btn btn-primary !py-2">Salvar</button>
    </form>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["settings"],
    enabled: user.role === "ADMIN",
    queryFn: () => api<Settings>("/api/admin/settings"),
  });
  return (
    <RequireAdmin>
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-extrabold">Configurações do site</h1>
        <p className="text-sm text-muted">As mudanças aparecem no site em até 1 minuto.</p>
        {error ? (
          <p role="alert" className="text-[#b42318]">Não foi possível carregar as configurações.</p>
        ) : isLoading || !data ? (
          <Skeleton className="h-64" />
        ) : (
          GROUPS.map((g) => <Group key={g.title} {...g} values={data} />)
        )}
      </div>
    </RequireAdmin>
  );
}

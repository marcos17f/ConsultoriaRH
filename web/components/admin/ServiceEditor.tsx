"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Markdown } from "@/components/Markdown";
import { ICONS } from "@/components/ServiceIcon";
import { serviceSchema, type ServiceForm } from "@/lib/schemas";
import { ApiError, api } from "@/lib/session";
import { slugify } from "@/lib/site";
import type { Service } from "@/lib/types";
import { useToast } from "./Toast";
import { FieldError, Label, Skeleton } from "./ui";

const EMPTY: ServiceForm = { title: "", slug: "", area: "RH", summary: "", description: "", benefits: [], icon: "", coverImageUrl: "", seoTitle: "", seoDescription: "" };

function toForm(s: Service): ServiceForm {
  return {
    title: s.title, slug: s.slug, area: s.area, summary: s.summary, description: s.description,
    benefits: s.benefits.map((value) => ({ value })), icon: s.icon ?? "", coverImageUrl: s.coverImageUrl ?? "",
    seoTitle: s.seoTitle ?? "", seoDescription: s.seoDescription ?? "",
  };
}

export function ServiceEditor({ id }: { id?: string }) {
  const router = useRouter();
  const toast = useToast();
  const qc = useQueryClient();
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const existing = useQuery({ queryKey: ["service", id], enabled: !!id, queryFn: () => api<Service>(`/api/admin/services/${id}`) });

  const {
    register, handleSubmit, control, watch, setValue, reset, setError,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<ServiceForm>({ resolver: zodResolver(serviceSchema), defaultValues: EMPTY });
  const benefits = useFieldArray({ control, name: "benefits" });

  useEffect(() => {
    if (existing.data) reset(toForm(existing.data));
  }, [existing.data, reset]);

  // Slug sugerido a partir do título enquanto o usuário não editar o slug à mão.
  const title = watch("title");
  useEffect(() => {
    if (!id && !dirtyFields.slug) setValue("slug", slugify(title));
  }, [title, id, dirtyFields.slug, setValue]);

  async function upload(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { url } = await api<{ url: string }>("/api/admin/uploads", { method: "POST", body: fd });
      setValue("coverImageUrl", url, { shouldDirty: true });
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Falha no upload", "error");
    }
    setUploading(false);
  }

  async function onSubmit(v: ServiceForm) {
    const body = {
      ...v,
      benefits: v.benefits.map((b) => b.value).filter(Boolean),
      icon: v.icon || null,
      coverImageUrl: v.coverImageUrl || null,
      seoTitle: v.seoTitle || null,
      seoDescription: v.seoDescription || null,
    };
    try {
      await api(id ? `/api/admin/services/${id}` : "/api/admin/services", { method: id ? "PUT" : "POST", body });
      toast("Serviço salvo");
      qc.invalidateQueries({ queryKey: ["services"] });
      router.push("/admin/servicos");
    } catch (e) {
      if (e instanceof ApiError) {
        e.fieldErrors.forEach((f) => setError(f.field as keyof ServiceForm, { message: f.message }));
        if (e.status === 409) setError("slug", { message: e.message });
        toast(e.message, "error");
      } else {
        toast("Sem conexão ou erro inesperado ao salvar", "error");
      }
    }
  }

  if (id && existing.isLoading) return <Skeleton className="h-96" />;
  if (id && existing.error) return <p role="alert" className="text-[#b42318]">Não foi possível carregar este serviço.</p>;
  const cover = watch("coverImageUrl");

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-extrabold">{id ? "Editar serviço" : "Novo serviço"}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="title">Título *</Label>
          <input id="title" className="field" {...register("title")} />
          <FieldError message={errors.title?.message} />
        </div>
        <div>
          <Label htmlFor="slug">Slug (endereço) *</Label>
          <input id="slug" className="field" {...register("slug")} />
          <FieldError message={errors.slug?.message} />
        </div>
        <input type="hidden" {...register("area")} />
        <div>
          <Label htmlFor="icon">Ícone</Label>
          <select id="icon" className="field" {...register("icon")}>
            <option value="">Padrão</option>
            {Object.keys(ICONS).map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
      </div>

      <div>
        <Label htmlFor="summary">Resumo * (aparece no card)</Label>
        <textarea id="summary" rows={2} className="field" {...register("summary")} />
        <FieldError message={errors.summary?.message} />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="description">Descrição (Markdown)</Label>
          <button type="button" onClick={() => setPreview((p) => !p)} className="text-sm font-semibold text-brand-700 underline">{preview ? "Editar" : "Pré-visualizar"}</button>
        </div>
        {preview ? (
          <div className="rounded-xl border border-line bg-white p-4"><Markdown>{watch("description")}</Markdown></div>
        ) : (
          <textarea id="description" rows={10} className="field font-mono text-sm" {...register("description")} />
        )}
        <FieldError message={errors.description?.message} />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Benefícios</legend>
        <div className="space-y-2">
          {benefits.fields.map((f, i) => (
            <div key={f.id} className="flex gap-2">
              <input aria-label={`Benefício ${i + 1}`} className="field" {...register(`benefits.${i}.value`)} />
              <button type="button" aria-label={`Remover benefício ${i + 1}`} onClick={() => benefits.remove(i)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line text-[#b42318]"><Trash2 className="size-4" /></button>
            </div>
          ))}
        </div>
        {benefits.fields.length < 20 && (
          <button type="button" onClick={() => benefits.append({ value: "" })} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"><Plus className="size-4" /> Adicionar benefício</button>
        )}
      </fieldset>

      <div>
        <Label htmlFor="cover">Imagem de capa (JPEG, PNG ou WebP, até 2 MB)</Label>
        <div className="flex items-center gap-3">
          <label className="btn btn-outline !py-2 cursor-pointer">
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Enviar imagem
            <input id="cover" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          {cover && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt="Capa atual" className="h-16 rounded-lg object-cover" />
              <button type="button" onClick={() => setValue("coverImageUrl", "", { shouldDirty: true })} className="text-sm text-[#b42318] underline">Remover</button>
            </>
          )}
        </div>
      </div>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1.5 text-sm font-semibold">SEO</legend>
        <div>
          <Label htmlFor="seoTitle">Título para buscadores</Label>
          <input id="seoTitle" className="field" {...register("seoTitle")} />
        </div>
        <div>
          <Label htmlFor="seoDescription">Descrição para buscadores</Label>
          <input id="seoDescription" className="field" {...register("seoDescription")} />
        </div>
      </fieldset>

      <div className="flex gap-3">
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">{isSubmitting && <Loader2 className="size-5 animate-spin" />} Salvar</button>
        <button type="button" onClick={() => router.push("/admin/servicos")} className="btn btn-outline">Cancelar</button>
      </div>
    </form>
  );
}

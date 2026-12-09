"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError, Label } from "@/components/admin/ui";
import { loginSchema, type LoginForm } from "@/lib/schemas";
import { setToken } from "@/lib/session";
import type { ApiErrorBody } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginForm) {
    setError(null);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      if (res.ok) {
        setToken(((await res.json()) as { accessToken: string }).accessToken);
        router.replace("/admin/dashboard");
        return;
      }
      const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
      setError(body?.message ?? "Não foi possível entrar.");
    } catch {
      setError("Sem conexão com o servidor.");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full max-w-sm rounded-card border border-line bg-white p-8 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-integra.png" alt="Integra Soluções" className="h-12 w-auto" />
        <h1 className="mt-6 text-2xl font-extrabold">Entrar no painel</h1>
        <div className="mt-6">
          <Label htmlFor="email">E-mail</Label>
          <input id="email" type="email" autoComplete="username" className="field" aria-invalid={errors.email ? true : undefined} {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="mt-4">
          <Label htmlFor="password">Senha</Label>
          <input id="password" type="password" autoComplete="current-password" className="field" aria-invalid={errors.password ? true : undefined} {...register("password")} />
          <FieldError message={errors.password?.message} />
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-[#fef3f2] p-3 text-sm text-[#b42318]">{error}</p>}
        <button type="submit" disabled={isSubmitting} className="btn btn-accent mt-6 w-full">
          {isSubmitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          Entrar
        </button>
        <Link href="/admin/esqueci-senha" className="mt-4 block text-center text-sm font-semibold text-brand-700 underline">Esqueci minha senha</Link>
      </form>
    </main>
  );
}

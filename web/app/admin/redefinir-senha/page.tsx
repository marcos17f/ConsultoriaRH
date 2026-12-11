"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { ApiErrorBody } from "@/lib/types";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <p role="alert" className="mt-4 text-sm text-[#b42318]">
        Link de redefinição inválido ou incompleto. <Link href="/admin/esqueci-senha" className="font-semibold text-brand-700 underline">Solicitar novo link</Link>
      </p>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    if (password.length < 8 || password.length > 72) {
      return setError("A senha precisa ter entre 8 e 72 caracteres.");
    }
    setSubmitting(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    }).catch(() => null);
    setSubmitting(false);
    if (res?.ok) return setDone(true);
    const body = (await res?.json().catch(() => null)) as ApiErrorBody | null;
    setError(body?.message ?? "Não foi possível redefinir a senha.");
  }

  if (done) {
    return (
      <p role="status" className="mt-4 text-muted">
        Senha alterada! <Link href="/admin/login" className="font-semibold text-brand-700 underline">Entrar</Link>
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="mt-6">
      <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Nova senha</label>
      <input
        id="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        className="field"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p role="alert" className="mt-2 text-sm text-[#b42318]">{error}</p>}
      <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full">
        {submitting ? "Salvando…" : "Salvar nova senha"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <div className="w-full max-w-sm rounded-card border border-line bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold">Criar nova senha</h1>
        <Suspense>
          <ResetForm />
        </Suspense>
      </div>
    </main>
  );
}

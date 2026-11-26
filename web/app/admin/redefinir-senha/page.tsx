"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { ApiErrorBody } from "@/lib/types";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "done" | string>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setState("A senha precisa ter pelo menos 8 caracteres.");
    const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) }).catch(() => null);
    if (res?.ok) return setState("done");
    const body = (await res?.json().catch(() => null)) as ApiErrorBody | null;
    setState(body?.message ?? "Não foi possível redefinir a senha.");
  }

  if (state === "done") {
    return (
      <p role="status" className="mt-4 text-muted">
        Senha alterada! <Link href="/admin/login" className="font-semibold text-brand-700 underline">Entrar</Link>
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="mt-6">
      <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Nova senha</label>
      <input id="password" type="password" autoComplete="new-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
      {state !== "idle" && <p role="alert" className="mt-2 text-sm text-[#b42318]">{state}</p>}
      <button type="submit" className="btn btn-primary mt-6 w-full">Salvar nova senha</button>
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

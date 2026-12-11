"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [email, setEmail] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
    }).catch(() => {});
    setSending(false);
    setSent(true); // sempre a mesma resposta: não revela se o e-mail existe
  }

  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <div className="w-full max-w-sm rounded-card border border-line bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold">Recuperar senha</h1>
        {sent ? (
          <p role="status" className="mt-4 text-muted">Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha (válido por 1 hora).</p>
        ) : (
          <form onSubmit={submit} className="mt-6">
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">E-mail</label>
            <input id="email" type="email" required maxLength={255} className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="submit" disabled={sending} className="btn btn-primary mt-6 w-full">
              {sending ? "Enviando…" : "Enviar link"}
            </button>
          </form>
        )}
        <Link href="/admin/login" className="mt-4 block text-center text-sm font-semibold text-brand-700 underline">Voltar ao login</Link>
      </div>
    </main>
  );
}

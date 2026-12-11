"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, setToken } from "@/lib/session";
import type { User } from "@/lib/types";
import { Skeleton } from "./ui";

interface AuthValue {
  user: User;
  logout: () => Promise<void>;
}
const Ctx = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth fora do AuthProvider");
  return v;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false, staleTime: 30_000 } } }));
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    api<User>("/api/auth/me")
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) setError("Não foi possível verificar sua sessão. Verifique sua conexão ou faça login novamente.");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setToken(null);
    client.clear();
    router.replace("/admin/login");
  }, [client, router]);

  if (error) {
    return (
      <div role="alert" className="mx-auto max-w-md p-8 text-center">
        <p className="font-semibold text-[#b42318]">{error}</p>
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" onClick={() => setAttempt((a) => a + 1)} className="btn btn-primary !py-2">
            Tentar novamente
          </button>
          <Link href="/admin/login" className="btn btn-outline !py-2">
            Ir para o login
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8" aria-busy="true">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
    );
  }
  return (
    <Ctx.Provider value={{ user, logout }}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </Ctx.Provider>
  );
}

/** Páginas só de ADMIN: o EDITOR vê um aviso (a API também recusa com 403). */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user.role !== "ADMIN") {
    return <p className="rounded-card bg-surface p-8 text-muted">Você não tem permissão para acessar esta área.</p>;
  }
  return <>{children}</>;
}

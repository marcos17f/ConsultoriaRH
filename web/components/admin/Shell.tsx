"use client";

import { Briefcase, Inbox, LayoutDashboard, LogOut, MessageSquareQuote, Settings, FileUser, UserCog, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/admin/leads", label: "Leads", icon: Inbox, adminOnly: false },
  { href: "/admin/servicos", label: "Serviços", icon: Briefcase, adminOnly: false },
  { href: "/admin/vagas", label: "Vagas", icon: Users, adminOnly: false },
  { href: "/admin/candidatos", label: "Currículos", icon: FileUser, adminOnly: false },
  { href: "/admin/depoimentos", label: "Depoimentos", icon: MessageSquareQuote, adminOnly: false },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings, adminOnly: true },
  { href: "/admin/usuarios", label: "Usuários", icon: UserCog, adminOnly: true },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const path = usePathname();
  const items = NAV.filter((n) => !n.adminOnly || user.role === "ADMIN");

  return (
    <div className="min-h-screen bg-surface md:grid md:grid-cols-[15rem_1fr]">
      <aside className="border-b border-line bg-white md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-4 pt-4 md:pt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-integra.png" alt="Integra Soluções" className="h-8 w-auto shrink-0" />
          <span className="shrink-0 rounded-full bg-accent-500 px-2 py-0.5 text-[11px] font-bold text-ink">Painel</span>
        </div>
        <nav aria-label="Painel" className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {items.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 font-medium transition-colors duration-150 ${active ? "bg-brand-600 text-white shadow-[inset_3px_0_0_var(--color-accent-500)]" : "text-muted hover:bg-brand-50"}`}
              >
                <n.icon className="size-5" aria-hidden="true" />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-end gap-3 border-b border-line bg-white px-5 py-3">
          <span className="text-sm text-muted">
            {user.name} · {user.role === "ADMIN" ? "Administrador" : "Editor"}
          </span>
          <button type="button" onClick={logout} className="btn btn-outline !gap-1.5 !px-4 !py-1.5 text-sm">
            <LogOut className="size-4" aria-hidden="true" /> Sair
          </button>
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}

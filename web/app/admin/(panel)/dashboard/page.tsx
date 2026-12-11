"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Empty, Skeleton } from "@/components/admin/ui";
import { api } from "@/lib/session";
import { LEAD_STATUS_LABEL, type Dashboard, type LeadStatus } from "@/lib/types";

const localIso = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-card border border-line bg-white p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value}</p>
    </div>
  );
}

function ChartBox({ title, children, empty }: { title: string; children: React.ReactNode; empty: boolean }) {
  return (
    <section className="rounded-card border border-line bg-white p-5" aria-label={title}>
      <h2 className="mb-4 font-bold">{title}</h2>
      {empty ? <Empty title="Sem dados no período" /> : <div className="h-64">{children}</div>}
    </section>
  );
}

export default function DashboardPage() {
  const [from, setFrom] = useState(() => localIso(new Date(Date.now() - 29 * 86400000)));
  const [to, setTo] = useState(() => localIso(new Date()));
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", from, to],
    queryFn: () => api<Dashboard>(`/api/admin/dashboard?from=${from}&to=${to}`),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Dashboard</h1>
        <div className="flex gap-3">
          <label className="text-sm font-semibold">De <input type="date" className="field mt-1 !py-1.5" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-sm font-semibold">Até <input type="date" className="field mt-1 !py-1.5" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-[#b42318]">Não foi possível carregar o dashboard.</p>
      ) : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card label="Leads novos" value={data.byStatus.NEW} />
            <Card label="Contatados" value={data.byStatus.CONTACTED} />
            <Card label="Propostas" value={data.byStatus.PROPOSAL_SENT} />
            <Card label="Ganhos" value={data.byStatus.WON} />
            <Card label="Taxa de conversão" value={`${(data.conversionRate * 100).toFixed(1)}%`} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card label="Vagas publicadas" value={data.jobsPublished} />
            <Card label="Currículos no período" value={data.candidates} />
            <Card label="Administrativas / Operacionais" value={`${data.candidatesByArea.find((a) => a.name === "ADMINISTRATIVA")?.count ?? 0} / ${data.candidatesByArea.find((a) => a.name === "OPERACIONAL")?.count ?? 0}`} />
          </div>
          <ChartBox title="Leads por dia" empty={data.total === 0}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.daily.map((d) => ({ ...d, label: d.date.slice(8) + "/" + d.date.slice(5, 7) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d7dadf" />
                <XAxis dataKey="label" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" name="Leads" stroke="#ff6919" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartBox>
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartBox title="Leads por origem" empty={data.bySource.length === 0}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.bySource}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d7dadf" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Leads" fill="#313948" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartBox>
            <ChartBox title="Leads por serviço" empty={data.byService.length === 0}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.byService} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d7dadf" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={120} />
                  <Tooltip />
                  <Bar dataKey="count" name="Leads" fill="#ff6919" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartBox>
          </div>
          <p className="text-sm text-muted">
            Total no período: {data.total} · {(Object.keys(LEAD_STATUS_LABEL) as LeadStatus[]).map((s) => `${LEAD_STATUS_LABEL[s]}: ${data.byStatus[s]}`).join(" · ")}
          </p>
        </>
      )}
    </div>
  );
}

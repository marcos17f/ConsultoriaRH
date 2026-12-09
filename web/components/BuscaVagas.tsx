"use client";

import { Briefcase, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CONTRACT_TYPES, JOB_AREAS, JOB_AREA_LABEL } from "@/lib/types";

const CONTRATOS = CONTRACT_TYPES;

// Barra de busca de vagas (cargo/cidade + tipo de contrato); o filtro roda na página /vagas.
export function BuscaVagas({ initial, locations = [] }: { initial?: { q?: string; contrato?: string; area?: string }; locations?: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState(initial?.q ?? "");
  const [contrato, setContrato] = useState(initial?.contrato ?? "");
  const [area, setArea] = useState(initial?.area ?? "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (contrato) p.set("contrato", contrato);
    if (area) p.set("area", area);
    router.push(`/vagas${p.size ? `?${p}` : ""}`);
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className="mx-auto flex w-full max-w-4xl flex-col gap-2 rounded-2xl border border-line bg-white p-4 shadow-xl md:flex-row md:items-center md:gap-1 md:rounded-full md:py-1.5 md:pl-6 md:pr-2"
    >
      <label className="flex items-center gap-2 border-b border-line py-1 text-muted md:border-b-0 md:border-r md:pr-4">
        <Briefcase className="size-5 shrink-0" aria-hidden="true" />
        <select aria-label="Tipo de contrato" value={contrato} onChange={(e) => setContrato(e.target.value)} className="w-full cursor-pointer bg-transparent py-2 text-ink outline-none md:w-auto">
          <option value="">Tipo de contrato</option>
          {CONTRATOS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 border-b border-line py-1 text-muted md:border-b-0 md:border-r md:px-3">
        <select aria-label="Área" value={area} onChange={(e) => setArea(e.target.value)} className="w-full cursor-pointer bg-transparent py-2 text-ink outline-none md:w-auto">
          <option value="">Área</option>
          {JOB_AREAS.map((a) => (
            <option key={a} value={a}>{JOB_AREA_LABEL[a]}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-1 items-center gap-2 py-1 text-muted focus-within:text-accent-600 md:px-3">
        <Search className="size-5 shrink-0" aria-hidden="true" />
        <input
          type="search"
          list="busca-vagas-locais"
          autoComplete="off"
          aria-label="Buscar por cargo, cidade ou palavra-chave"
          placeholder="Cargo, cidade ou palavra-chave"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full min-w-0 bg-transparent py-2 text-ink outline-none"
        />
      </label>
      <datalist id="busca-vagas-locais">
        {locations.map((l) => (
          <option key={l} value={l} />
        ))}
      </datalist>
      <button type="submit" className="btn btn-accent !rounded-full">Buscar vagas</button>
    </form>
  );
}

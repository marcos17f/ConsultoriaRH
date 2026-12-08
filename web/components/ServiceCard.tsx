import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Service } from "@/lib/types";
import { ServiceIcon } from "./ServiceIcon";

export function ServiceCard({ service: s, index }: { service: Service; index?: number }) {
  return (
    <Link
      href={`/servicos/${s.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white p-7 transition duration-300 hover:-translate-y-1.5 hover:border-accent-500 hover:shadow-2xl"
    >
      {index !== undefined && (
        <span aria-hidden="true" className="absolute right-6 top-4 text-6xl font-extrabold leading-none text-brand-50 transition-colors duration-300 group-hover:text-accent-500/15">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
      <span className="relative grid size-14 place-items-center rounded-2xl bg-brand-600 text-white transition-colors duration-300 group-hover:bg-accent-500 group-hover:text-brand-900">
        <ServiceIcon name={s.icon} className="size-7" />
      </span>
      <h3 className="relative mt-6 text-xl font-extrabold text-brand-600">{s.title}</h3>
      <p className="relative mt-3 flex-1 text-muted">{s.summary}</p>
      <span className="relative mt-6 inline-flex items-center gap-1 font-bold text-accent-600">
        Saiba mais <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

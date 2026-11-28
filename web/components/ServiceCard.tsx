import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AREA_LABEL, type Service } from "@/lib/types";
import { ServiceIcon } from "./ServiceIcon";

export function ServiceCard({ service: s }: { service: Service }) {
  return (
    <Link
      href={`/servicos/${s.slug}`}
      className="group flex h-full flex-col rounded-card border border-line bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition-colors duration-200 group-hover:bg-accent-500 group-hover:text-brand-600">
        <ServiceIcon name={s.icon} className="size-6" />
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-accent-600">{AREA_LABEL[s.area]}</p>
      <h3 className="mt-1 text-xl font-bold">{s.title}</h3>
      <p className="mt-2 flex-1 text-muted">{s.summary}</p>
      <span className="mt-5 inline-flex items-center gap-1 font-semibold text-brand-700">
        Saiba mais <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Markdown } from "@/components/Markdown";
import { getSettings } from "@/lib/api";

export const revalidate = 60;
export const metadata: Metadata = { title: "Quem somos", description: "Conheça a Integra Soluções, nossa história e nossos valores.", alternates: { canonical: "/sobre" } };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Quem somos</h1>
      <section className="mt-10" aria-labelledby="historia">
        <h2 id="historia" className="mb-3 text-2xl font-bold">Nossa história</h2>
        <Markdown>{s.about_history}</Markdown>
      </section>
      {s.owner_name && <p className="mt-8 font-semibold">Responsável: {s.owner_name}</p>}
      <section className="mt-10" aria-labelledby="valores">
        <h2 id="valores" className="mb-3 text-2xl font-bold">Nossos valores</h2>
        <Markdown>{s.about_values}</Markdown>
      </section>
      <Link href="/contato" className="btn btn-primary mt-12">Fale com a gente</Link>
    </div>
  );
}

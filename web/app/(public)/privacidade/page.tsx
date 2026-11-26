import type { Metadata } from "next";
import { Markdown } from "@/components/Markdown";
import { getSettings } from "@/lib/api";

export const revalidate = 60;
export const metadata: Metadata = { title: "Política de privacidade", alternates: { canonical: "/privacidade" } };

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="mb-8 text-4xl font-extrabold tracking-tight">Privacidade e termos</h1>
      <Markdown>{s.privacy_policy}</Markdown>
    </div>
  );
}

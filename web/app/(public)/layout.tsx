import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getSettings } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const sameAs = [s.linkedin, s.instagram].filter(Boolean);
  const org = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: s.brand_name, url: SITE_URL, email: s.contact_email || undefined, sameAs },
      {
        "@type": "ProfessionalService",
        name: s.brand_name,
        url: SITE_URL,
        description: s.default_seo_description || s.tagline,
        telephone: s.phone || undefined,
        email: s.contact_email || undefined,
      },
    ],
  };
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <Header settings={s} />
      <main id="conteudo" className="pb-20 pt-20">{children}</main>
      <Footer settings={s} />
      <WhatsAppFloat settings={s} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
    </>
  );
}

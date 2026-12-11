import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { getServices, getSettings } from "@/lib/api";
import { SITE_URL, safeHttpUrl } from "@/lib/site";

export const revalidate = 60;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  const sameAs = [safeHttpUrl(s.linkedin), safeHttpUrl(s.instagram)].filter((u): u is string => u !== null);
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
      <Header settings={s} services={services} />
      <main id="conteudo" className="pb-20 pt-20">{children}</main>
      <Footer settings={s} services={services} />
      <WhatsAppFloat settings={s} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
    </>
  );
}

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { TrackingCapture } from "@/components/TrackingClient";
import { getSettings } from "@/lib/api";
import { SITE_URL, safeImageUrl } from "@/lib/site";
import "../styles/globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const viewport: Viewport = { themeColor: "#ff6919" };

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = s.default_seo_title || s.brand_name;
  const description = s.default_seo_description || s.tagline;
  // Sem og_image_url, o Next usa app/opengraph-image.tsx (imagem 1200x630 gerada).
  const ogImg = safeImageUrl(s.og_image_url);
  const images = ogImg ? [{ url: ogImg, width: 1200, height: 630 }] : undefined;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${s.brand_name}` },
    description,
    openGraph: { type: "website", locale: "pt_BR", siteName: s.brand_name, title, description, images },
    twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={jakarta.variable}>
      <body>
        {children}
        <TrackingCapture />
        <Analytics />
      </body>
    </html>
  );
}

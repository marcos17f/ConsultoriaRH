import type { MetadataRoute } from "next";
import { getServices } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  const pages = ["", "/servicos", "/vagas", "/sobre", "/contato", "/privacidade"].map((p) => ({ url: SITE_URL + p }));
  return [...pages, ...services.map((s) => ({ url: `${SITE_URL}/servicos/${s.slug}` }))];
}

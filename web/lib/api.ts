import { DEFAULT_SERVICES } from "./services-default";
import { ABOUT_HISTORY, ABOUT_VALUES, HOME_ABOUT } from "./about";
import { type Job, type Service, type Settings, type Testimonial, SETTING_KEYS } from "./types";

// Leitura pública no servidor (ISR de 60 s). Se a API estiver fora do ar, devolve fallback
// seguro em vez de quebrar o build; a página se atualiza sozinha quando a API voltar.
const base = process.env.API_BASE_URL ?? "http://localhost:8080";

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(base + path, { next: { revalidate: 60 } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function getServices(): Promise<Service[]> {
  return (await get<Service[]>("/api/public/services")) ?? DEFAULT_SERVICES;
}

export async function getService(slug: string): Promise<Service | null> {
  const found = await get<Service>(`/api/public/services/${encodeURIComponent(slug)}`);
  return found ?? DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
}

export async function getJobs(): Promise<Job[]> {
  return (await get<Job[]>("/api/public/jobs")) ?? [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return (await get<Testimonial[]>("/api/public/testimonials")) ?? [];
}

export async function getSettings(): Promise<Settings> {
  const data = (await get<Partial<Settings>>("/api/public/settings")) ?? {};
  const out = {} as Settings;
  for (const k of SETTING_KEYS) out[k] = data[k] ?? "";
  if (!out.about_history) out.about_history = ABOUT_HISTORY;
  if (!out.about_values) out.about_values = ABOUT_VALUES;
  if (!out.home_about_text) out.home_about_text = HOME_ABOUT;
  if (!out.whatsapp_number) out.whatsapp_number = "5511960677776";
  if (!out.instagram) out.instagram = "https://www.instagram.com/integraoficial_/";
  if (!out.linkedin) out.linkedin = "https://www.linkedin.com/company/integrasolucoes/";
  if (!out.brand_name) out.brand_name = "Integra Soluções";
  if (!out.home_hero_title) out.home_hero_title = "Conectamos talentos às empresas que querem crescer.";
  if (!out.home_hero_subtitle) out.home_hero_subtitle = "Recrutamento e Seleção com agilidade, critério e foco no resultado.";
  return out;
}

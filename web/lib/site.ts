import type { Settings } from "./types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function whatsappUrl(s: Pick<Settings, "whatsapp_number" | "whatsapp_default_message">, message?: string): string {
  const number = s.whatsapp_number.replace(/\D/g, "");
  const text = message ?? s.whatsapp_default_message;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

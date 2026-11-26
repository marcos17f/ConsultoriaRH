import { describe, expect, it } from "vitest";
import { leadSchema, serviceSchema } from "./schemas";
import { slugify, whatsappUrl } from "./site";

const valid = { name: "Maria", email: "maria@x.com", message: "Preciso de ajuda com RH", consent: true };

describe("leadSchema", () => {
  it("aceita um lead válido", () => {
    expect(leadSchema.safeParse(valid).success).toBe(true);
  });
  it("exige consentimento LGPD", () => {
    const r = leadSchema.safeParse({ ...valid, consent: false });
    expect(r.success).toBe(false);
  });
  it("rejeita e-mail inválido e mensagem longa demais", () => {
    expect(leadSchema.safeParse({ ...valid, email: "x" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, message: "a".repeat(2001) }).success).toBe(false);
  });
});

describe("serviceSchema", () => {
  it("rejeita slug fora do padrão", () => {
    const base = { title: "T", slug: "Slug Ruim", area: "RH", summary: "s", description: "", benefits: [] };
    expect(serviceSchema.safeParse(base).success).toBe(false);
    expect(serviceSchema.safeParse({ ...base, slug: "slug-bom" }).success).toBe(true);
  });
});

describe("site", () => {
  it("gera slug sem acento", () => {
    expect(slugify("Consultoria de RH & Gestão!")).toBe("consultoria-de-rh-gestao");
  });
  it("monta link do WhatsApp só com dígitos e texto codificado", () => {
    const url = whatsappUrl({ whatsapp_number: "+55 (11) 99999-0000", whatsapp_default_message: "Olá, tudo bem?" });
    expect(url).toBe("https://wa.me/5511999990000?text=Ol%C3%A1%2C%20tudo%20bem%3F");
  });
});

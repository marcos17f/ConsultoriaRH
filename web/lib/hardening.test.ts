import { afterEach, describe, expect, it, vi } from "vitest";
import { getService } from "./api";
import { apiRaw, refreshToken, setToken } from "./session";
import { isUuid, safeHttpUrl, safeImageUrl } from "./site";

afterEach(() => {
  vi.restoreAllMocks();
  setToken(null);
});

describe("site helpers", () => {
  it("valida UUIDs corretamente", () => {
    expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isUuid("recrutamento-e-selecao")).toBe(false);
    expect(isUuid("")).toBe(false);
  });

  it("filtra protocolos perigosos em URLs", () => {
    expect(safeHttpUrl("https://instagram.com/integra")).toBe("https://instagram.com/integra");
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("data:text/html,hi")).toBeNull();
    expect(safeImageUrl("/uploads/foto.png")).toBe("/uploads/foto.png");
    expect(safeImageUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("getService", () => {
  it("retorna null em HTTP 404 sem mascarar com DEFAULT_SERVICES", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));
    expect(await getService("recrutamento-e-selecao")).toBeNull();
  });

  it("usa fallback DEFAULT_SERVICES quando a API está fora do ar", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("network down"));
    const svc = await getService("recrutamento-e-selecao");
    expect(svc?.slug).toBe("recrutamento-e-selecao");
  });
});

describe("session", () => {
  it("descarta refresh em voo quando ocorre logout antes da resposta", async () => {
    let resolveFetch!: (res: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () => new Promise<Response>((resolve) => { resolveFetch = resolve; }),
    );
    const pending = refreshToken();
    setToken(null); // logout enquanto refresh ainda está em voo
    resolveFetch(new Response(JSON.stringify({ accessToken: "t-stale" }), { status: 200 }));
    expect(await pending).toBeNull();
  });

  it("reutiliza token recém-renovado sem disparar dois refreshes em 401s concorrentes", async () => {
    setToken("expired-token");
    let refreshCalls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === "/api/auth/refresh") {
        refreshCalls += 1;
        return new Response(JSON.stringify({ accessToken: "fresh-token" }), { status: 200 });
      }
      const auth = (init?.headers as Record<string, string> | undefined)?.Authorization;
      if (auth === "Bearer expired-token") return new Response(null, { status: 401 });
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } });
    });

    const [r1, r2] = await Promise.all([apiRaw("/api/admin/leads"), apiRaw("/api/admin/jobs")]);
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(refreshCalls).toBe(1);
  });
});

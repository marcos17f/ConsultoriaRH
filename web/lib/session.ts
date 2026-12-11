import type { ApiErrorBody } from "./types";

// Access token só em memória (nunca localStorage). A sessão vive no cookie httpOnly de refresh.
let token: string | null = null;
let inflight: Promise<string | null> | null = null;
let epoch = 0;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: ApiErrorBody["fieldErrors"] = [],
  ) {
    super(message);
  }
}

export function setToken(t: string | null): void {
  if (t === null) {
    epoch += 1;
    inflight = null;
  }
  token = t;
}

/** Fila: chamadas simultâneas compartilham o mesmo refresh; logout invalida qualquer refresh em voo. */
export function refreshToken(): Promise<string | null> {
  if (inflight) return inflight;
  const currentEpoch = epoch;
  const req = fetch("/api/auth/refresh", { method: "POST" })
    .then(async (r) => (r.ok ? ((await r.json()) as { accessToken: string }).accessToken : null))
    .catch(() => null)
    .then((t) => {
      if (epoch !== currentEpoch) return null;
      token = t;
      return t;
    })
    .finally(() => {
      if (inflight === req) inflight = null;
    });
  inflight = req;
  return req;
}

interface Options {
  method?: string;
  body?: unknown;
}

function send(path: string, { method = "GET", body }: Options, tok: string): Promise<Response> {
  const headers: Record<string, string> = { Authorization: `Bearer ${tok}` };
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  return fetch(path, { method, headers, body: payload });
}

function sessionExpired(): never {
  window.location.assign("/admin/login");
  throw new ApiError(401, "Sessão expirada");
}

export async function apiRaw(path: string, opts: Options = {}): Promise<Response> {
  token ??= await refreshToken();
  if (!token) sessionExpired();
  const usedToken = token;
  let res = await send(path, opts, usedToken);
  if (res.status === 401) {
    // Só dispara refresh se outra requisição concorrente ainda não tiver renovado o token.
    const nextToken = token && token !== usedToken ? token : await refreshToken();
    if (!nextToken) sessionExpired();
    res = await send(path, opts, nextToken);
  }
  if (!res.ok) {
    const b = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, b?.message ?? "Erro inesperado", b?.fieldErrors ?? []);
  }
  return res;
}

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const res = await apiRaw(path, opts);
  return (res.status === 204 || !res.headers.get("content-type")?.includes("json") ? undefined : await res.json()) as T;
}

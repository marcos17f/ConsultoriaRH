import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ADMIN = ["/admin/login", "/admin/esqueci-senha", "/admin/redefinir-senha"];

// Checagem otimista: sem o cookie de refresh, nem tenta abrir o painel.
// A autorização de verdade é sempre da API (JWT).
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_ADMIN.includes(pathname) || req.cookies.has("refresh_token")) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/login", req.url));
}

export const config = { matcher: "/admin/:path*" };

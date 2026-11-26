import type { NextConfig } from "next";

const api = process.env.API_BASE_URL ?? "http://localhost:8080";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // O navegador fala só com o próprio site; /api e /uploads vão para a API.
  // Assim o cookie de refresh é do mesmo domínio e o painel o enxerga.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${api}/api/:path*` },
      { source: "/uploads/:path*", destination: `${api}/uploads/:path*` },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default config;

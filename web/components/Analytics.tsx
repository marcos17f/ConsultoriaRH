import Script from "next/script";

/** Plausible via NEXT_PUBLIC_ANALYTICS_DOMAIN; sem a variável, nada é carregado. */
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;
  if (!domain) return null;
  return <Script defer data-domain={domain} src="https://plausible.io/js/script.tagged-events.js" strategy="afterInteractive" />;
}

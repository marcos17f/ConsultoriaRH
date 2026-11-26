type Plausible = (event: string, options?: { props?: Record<string, string> }) => void;

/** Registra um evento no Plausible; não faz nada se a analytics não estiver configurada. */
export function track(event: string, props?: Record<string, string>): void {
  if (typeof window === "undefined") return;
  (window as unknown as { plausible?: Plausible }).plausible?.(event, props ? { props } : undefined);
}

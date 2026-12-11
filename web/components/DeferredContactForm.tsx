"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentProps, type ComponentType } from "react";
import type { ContactForm } from "./ContactForm";

type Props = ComponentProps<typeof ContactForm>;

/**
 * Formulário abaixo da dobra: o JS dele (react-hook-form + zod) só é baixado quando
 * chega perto da tela, mantendo a página leve. A altura reservada evita salto de layout.
 */
export function DeferredContactForm(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [Form, setForm] = useState<ComponentType<Props> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        import("./ContactForm")
          .then((m) => {
            if (!cancelled) setForm(() => m.ContactForm);
          })
          .catch(() => {
            if (!cancelled) setFailed(true);
          });
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="min-h-[36rem]">
      {Form ? (
        <Form {...props} />
      ) : failed ? (
        <p role="alert" className="text-[#b42318]">
          Não foi possível carregar o formulário agora. <Link href="/contato" className="font-semibold text-brand-700 underline">Abra a página de contato</Link>.
        </p>
      ) : (
        <p className="text-muted">
          Carregando formulário… ou <Link href="/contato" className="font-semibold text-brand-700 underline">abra a página de contato</Link>.
        </p>
      )}
    </div>
  );
}

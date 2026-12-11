"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import type { Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";

const AUDIENCE = [
  { label: "Sou empresa", text: "Olá! Sou de uma empresa e gostaria de uma proposta de recrutamento e seleção." },
  { label: "Sou candidato", text: "Olá! Gostaria de enviar meu currículo para os processos seletivos." },
];

// Mini-chat: o visitante escolhe o perfil, edita a mensagem e a conversa continua no WhatsApp.
export function WhatsAppFloat({ settings }: { settings: Settings }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const hasNumber = !!settings.whatsapp_number;

  // Qualquer link wa.me da página abre este chat (com a mensagem já preenchida) em vez de sair do site.
  useEffect(() => {
    if (!hasNumber) return;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target instanceof Element)) return;
      const a = e.target.closest<HTMLAnchorElement>('a[href^="https://wa.me/"]');
      if (!a) return;
      e.preventDefault();
      try {
        setText(new URL(a.href).searchParams.get("text") ?? "");
      } catch {
        setText("");
      }
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [hasNumber]);

  // Abre sozinho uma vez por visita, alguns segundos depois de o site carregar.
  useEffect(() => {
    if (!hasNumber) return;
    try {
      if (sessionStorage.getItem("wa-seen")) return;
    } catch {}
    const id = window.setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem("wa-seen", "1");
      } catch {}
    }, 5000);
    return () => window.clearTimeout(id);
  }, [hasNumber]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  if (!hasNumber) return null;

  const submitMessage = () => {
    track("whatsapp_click");
    window.open(whatsappUrl(settings, text.trim() || undefined), "_blank", "noopener,noreferrer");
    setText("");
    setOpen(false);
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <form onSubmit={send} role="dialog" aria-label="Conversar no WhatsApp" className="w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-3xl border border-line bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-brand-900 px-5 py-4 text-white">
            <div>
              <strong className="block">{settings.brand_name}</strong>
              <small className="text-white/75">Respondemos pelo WhatsApp</small>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="rounded-full p-1 hover:bg-white/10">
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>
          <div className="space-y-3 bg-brand-50 p-4">
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm shadow-sm">Olá! Você é empresa ou candidato?</p>
            <div className="flex flex-wrap gap-2">
              {AUDIENCE.map((a) => (
                <button key={a.label} type="button" onClick={() => setText(a.text)} className="rounded-full border border-accent-600 bg-white px-4 py-1.5 text-sm font-semibold text-accent-600 hover:bg-accent-500 hover:text-ink">
                  {a.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-2 border-t border-line p-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              aria-label="Mensagem"
              placeholder="Escreva sua mensagem..."
              className="field !py-2 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submitMessage();
                }
              }}
            />
            <button type="submit" aria-label="Enviar no WhatsApp" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#15803d] text-white hover:brightness-110">
              <Send className="size-5" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          try {
            sessionStorage.setItem("wa-seen", "1");
          } catch {}
        }}
        aria-expanded={open}
        aria-label={open ? "Fechar conversa" : "Abrir conversa no WhatsApp"}
        className="grid size-14 place-items-center rounded-full bg-[#15803d] text-white shadow-lg transition-transform duration-150 hover:scale-105"
      >
        {open ? <X className="size-7" aria-hidden="true" /> : <MessageCircle className="size-7" aria-hidden="true" />}
      </button>
    </div>
  );
}

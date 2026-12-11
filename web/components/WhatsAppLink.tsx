"use client";

import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

export function WhatsAppLink({ href, className, children, icon = true }: { href: string; className?: string; children?: ReactNode; icon?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        // Quando interceptado pelo mini-chat WhatsAppFloat (clique primário sem modificadores), o evento é disparado ao enviar.
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          track("whatsapp_click");
        }
      }}
    >
      {icon && <MessageCircle className="size-5" aria-hidden="true" />}
      {children}
    </a>
  );
}

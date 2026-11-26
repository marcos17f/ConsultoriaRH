import type { Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";
import { WhatsAppLink } from "./WhatsAppLink";

export function WhatsAppFloat({ settings }: { settings: Settings }) {
  if (!settings.whatsapp_number) return null;
  return (
    <WhatsAppLink
      href={whatsappUrl(settings)}
      icon
      className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#1fa855] text-white shadow-lg transition-transform duration-150 hover:scale-105 [&>svg]:size-7"
    >
      <span className="sr-only">Falar no WhatsApp</span>
    </WhatsAppLink>
  );
}

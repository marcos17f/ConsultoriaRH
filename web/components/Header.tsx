import type { Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";
import DockNav, { type DockTab } from "./DockNav";

const TABS: DockTab[] = [
  { label: "Quem somos", href: "/sobre" },
  { label: "Soluções", href: "/servicos" },
  { label: "Vagas", href: "/vagas" },
  { label: "Como funciona", href: "/#como" },
  { label: "Contato", href: "/contato" },
];

export function Header({ settings }: { settings: Settings }) {
  const cta = settings.whatsapp_number
    ? { label: "WhatsApp", href: whatsappUrl(settings), external: true }
    : { label: "Quero contratar", href: "/contato" };
  return <DockNav brand={{ label: settings.brand_name, href: "/" }} tabs={TABS} cta={cta} />;
}

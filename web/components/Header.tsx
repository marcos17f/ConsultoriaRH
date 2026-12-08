import type { Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";
import DockNav, { type DockTab } from "./DockNav";

const TABS: DockTab[] = [
  { label: "Soluções", panel: { type: "split", items: [
    { title: "Recrutamento e Seleção", desc: "Vagas administrativas e operacionais", href: "/servicos", img: "" },
    { title: "Triagem estratégica", desc: "Análise de currículos e aderência", href: "/servicos", img: "" },
    { title: "Acompanhamento", desc: "Todas as etapas até a apresentação", href: "/servicos", img: "" },
  ] } },
  { label: "Empresa", panel: { type: "cards", items: [
    { title: "Quem somos", desc: "Conheça a Integra", href: "/sobre", img: "" },
    { title: "Como funciona", desc: "Do alinhamento à entrega", href: "/#como", img: "" },
    { title: "Contato", desc: "Peça uma proposta", href: "/contato", img: "" },
  ] } },
  { label: "Vagas", panel: { type: "entries", label: "Para candidatos", allHref: "/vagas", allLabel: "Ver todas", items: [
    { title: "Vagas abertas", desc: "Candidate-se aos processos seletivos", href: "/vagas", img: "" },
    { title: "Enviar currículo", desc: "Fale com a gente pelo WhatsApp", href: "/contato", img: "" },
  ] } },
];

export function Header({ settings }: { settings: Settings }) {
  const cta = settings.whatsapp_number
    ? { label: "WhatsApp", href: whatsappUrl(settings), external: true }
    : { label: "Quero contratar", href: "/contato" };
  return <DockNav brand={{ label: settings.brand_name, href: "/", img: "/logo-integra.png" }} tabs={TABS} cta={cta} />;
}

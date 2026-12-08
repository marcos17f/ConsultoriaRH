import type { Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";
import DockNav, { type DockTab } from "./DockNav";

const TABS: DockTab[] = [
  { label: "Soluções", panel: { type: "split", items: [
    { title: "Recrutamento e Seleção", desc: "Do alinhamento do perfil aos finalistas", href: "/servicos/recrutamento-e-selecao", img: "" },
    { title: "Triagem de Currículos", desc: "Análise criteriosa de cada perfil", href: "/servicos/triagem-e-analise-de-curriculos", img: "" },
    { title: "Entrevistas e Avaliação", desc: "Competências e compatibilidade", href: "/servicos/entrevistas-e-avaliacao-de-candidatos", img: "" },
    { title: "Shortlist", desc: "Candidatos pré-selecionados", href: "/servicos/apresentacao-de-shortlist", img: "" },
    { title: "Banco de Talentos", desc: "Busca na nossa base de profissionais", href: "/servicos/banco-de-talentos", img: "" },
    { title: "Recrutamento Sob Demanda", desc: "Pontual ou recorrente", href: "/servicos/recrutamento-sob-demanda", img: "" },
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

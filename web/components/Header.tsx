import type { Service, Settings } from "@/lib/types";
import { whatsappUrl } from "@/lib/site";
import DockNav, { type DockTab } from "./DockNav";

export function Header({ settings, services }: { settings: Settings; services: Service[] }) {
  const tabs: DockTab[] = [
    {
      label: "Soluções",
      panel: {
        type: "split",
        items: services.slice(0, 6).map((sv) => ({
          title: sv.title,
          desc: sv.summary.length > 68 ? `${sv.summary.slice(0, 65)}…` : sv.summary,
          href: `/servicos/${sv.slug}`,
          img: "",
        })),
      },
    },
    {
      label: "Empresa",
      panel: {
        type: "cards",
        items: [
          { title: "Quem somos", desc: "Conheça a Integra", href: "/sobre", img: "" },
          { title: "Como funciona", desc: "Do alinhamento à entrega", href: "/#como", img: "" },
          { title: "Contato", desc: "Peça uma proposta", href: "/contato", img: "" },
        ],
      },
    },
    {
      label: "Vagas",
      panel: {
        type: "entries",
        label: "Para candidatos",
        allHref: "/vagas",
        allLabel: "Ver todas",
        items: [
          { title: "Vagas abertas", desc: "Candidate-se aos processos seletivos", href: "/vagas", img: "" },
          { title: "Enviar currículo", desc: "Cadastre seu PDF no banco de talentos", href: "/vagas#curriculo", img: "" },
        ],
      },
    },
  ];
  const cta = settings.whatsapp_number
    ? { label: "WhatsApp", href: whatsappUrl(settings), external: true }
    : { label: "Quero contratar", href: "/contato" };
  return <DockNav brand={{ label: settings.brand_name, href: "/", img: "/logo-integra.png" }} tabs={tabs} cta={cta} />;
}

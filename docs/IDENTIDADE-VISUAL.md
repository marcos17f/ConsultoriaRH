# Identidade visual

Referência: apresentação "Proposta Visual — Novo site" da Integra Soluções. A marca orienta todo o projeto.

## Logo

- Arquivo: `web/public/logo-integra.png` (recorte da logo oficial, sem redesenho).
- Nunca alterar cor, tipografia, proporção ou símbolo.
- As letras da logo são escuras: em fundos escuros ela é aplicada sobre uma pílula branca (menu e rodapé).

## Paleta

Definida em `web/styles/globals.css` (bloco `@theme`).

| Uso | Cor | Token |
|---|---|---|
| Laranja da marca | `#FF6919` | `accent-500` |
| Laranja claro (hover) | `#FF8340` | `accent-400` |
| Laranja escuro (texto sobre branco) | `#C2410C` | `accent-600` |
| Cinza-azulado da marca | `#313948` | `brand-600` |
| Preto de apoio | `#141619` | `brand-900`, `ink` |
| Cinza de texto | `#69707B` | `muted` |
| Linhas e bordas | `#D7DADF` | `line` |
| Fundo suave | `#F6F7F9` | `surface`, `brand-50` |
| Branco | `#FFFFFF` | — |

Botões laranja usam texto escuro (`ink`) para manter contraste. Texto laranja sobre fundo branco usa `accent-600`.

## Tipografia

Plus Jakarta Sans (Google Fonts via `next/font`), variável `--font-jakarta`. A apresentação de referência usa Aptos, que não tem distribuição web livre.

## Componentes principais

| Componente | Arquivo | Observação |
|---|---|---|
| Menu flutuante | `web/components/DockNav.tsx` + `dock.css` | Mesmo componente dos demais sites do estúdio; itens definidos em `Header.tsx` |
| Chat do WhatsApp | `web/components/WhatsAppFloat.tsx` | Intercepta links `wa.me/`; usa `sessionStorage` (`wa-seen`) |
| Cartão de serviço | `web/components/ServiceCard.tsx` | Ícone, número, título, resumo |
| Busca de vagas | `web/components/BuscaVagas.tsx` | Envia para `/vagas?q=&contrato=` |
| Rodapé | `web/components/Footer.tsx` | Painel de vidro com grade de pontos |

Os painéis do menu usam blocos coloridos da marca no lugar de fotos; ao receber fotos, preencher o campo `img` em `Header.tsx`.

## Responsividade

Layout fluido, sem rolagem horizontal. Menu em modo compacto abaixo de 720 px.

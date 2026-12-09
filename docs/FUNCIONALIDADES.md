# Funcionalidades

O site da **Integra Soluções** apresenta a consultoria de Recrutamento e Seleção para vagas administrativas e operacionais e capta empresas (propostas) e candidatos (vagas e currículos).

## Site público

| Rota | Página | Descrição |
|---|---|---|
| `/` | Início | Destaque comercial, 6 serviços, busca de vagas, como funciona, diferenciais, resumo de Quem somos, contato para empresas e candidatos |
| `/servicos` | Soluções | Lista dos serviços com botão "Solicitar uma proposta comercial" |
| `/servicos/[slug]` | Serviço | Detalhe do serviço, benefícios e formulário de contato |
| `/vagas` | Vagas abertas | Vagas publicadas, busca por texto e filtros por tipo de contrato e área; formulário "Envie seu currículo" (PDF até 2 MB, aceite LGPD); "Candidatar-se" abre o WhatsApp com o nome da vaga |
| `/sobre` | Quem somos | História e valores da empresa |
| `/contato` | Contato | Formulário de proposta com aceite LGPD |
| `/privacidade` | Política de privacidade | Texto editável no painel |

### Serviços apresentados

1. Recrutamento e Seleção
2. Triagem e Análise de Currículos
3. Entrevistas e Avaliação de Candidatos
4. Apresentação de Shortlist
5. Banco de Talentos
6. Recrutamento Sob Demanda

Fora do escopo inicial, por decisão do cliente: Departamento Pessoal, treinamento e marketing.

### Componentes de interface

- **Menu flutuante (DockNav):** barra de vidro escuro com a logo (volta ao início), painéis expansíveis (Soluções, Empresa, Vagas) e botão de ação. No celular vira botão "Menu" com lista expansível.
- **Chat do WhatsApp:** botão flutuante com mini-chat. Abre uma vez por visita após 5 s e ao clicar em qualquer link `wa.me`. O visitante escolhe "Sou empresa" ou "Sou candidato"; o envio continua no WhatsApp com a mensagem preenchida.
- **Busca de vagas:** barra com tipo de contrato e texto livre (cargo, cidade, palavra-chave), sem acento ou maiúsculas.
- **Rodapé:** painel de vidro sobre grade de pontos, redes sociais, colunas de links e crédito "Desenvolvido por MarcosLab".

### Comportamento sem a API

O site continua abrindo se a API estiver fora do ar: serviços, textos institucionais e contatos oficiais usam valores padrão do código (`web/lib/services-default.ts`, `web/lib/about.ts`, `web/lib/api.ts`). Vagas e depoimentos aparecem vazios. O painel `/admin` exige a API.

## Painel administrativo (`/admin`)

| Área | Função |
|---|---|
| Dashboard | Gráficos de contatos por período, origem e serviço; vagas publicadas e currículos por área |
| Leads | Contatos recebidos, status, anotações e exportação |
| Serviços | Criar, editar, ordenar e publicar serviços |
| Vagas | Criar, editar e publicar vagas |
| Currículos | Banco de talentos: PDFs recebidos em `/vagas`, status e exclusão (LGPD) |
| Depoimentos | Depoimentos exibidos na home |
| Configurações | Marca, textos, contatos, redes, WhatsApp e SEO (somente administrador) |
| Usuários | Acesso ao painel (somente administrador) |

## Segurança e privacidade

- Sessão com token de acesso JWT (15 min) em memória e refresh em cookie `httpOnly`, rotacionado a cada uso.
- Consentimento LGPD obrigatório e registrado; IP armazenado apenas como hash.
- Trilha de auditoria imutável no banco.
- Descrições em Markdown, sem HTML cru.

# Pendências e evolução

Atualizado em 08/12/2026.

## Dependem do cliente

| Item | Observação |
|---|---|
| Domínio e publicação definitiva | Ver `configuracoes/README.md` |
| E-mail e telefone | Aparecem no rodapé e no contato quando preenchidos no painel |
| Foto da equipe | Destaque da página inicial (o slide de referência prevê imagem lateral) |
| Depoimentos e logos de clientes | Seção de depoimentos fica oculta sem cadastro |
| Primeiras vagas | Cadastrar em `/admin/vagas` |

## Verificações técnicas em aberto

- A migração `V3`, `V4` e `V5`, o CRUD de vagas e o painel ainda não foram exercitados com a API e o banco no ar (apenas compilação e checagem de tipos).
- Testes automatizados do endpoint de vagas ainda não existem (`mvn verify` exige Docker/Testcontainers).
- Menu no celular testado só em janela de 390 px, não em aparelho real.
- Performance (Lighthouse) a medir novamente após as mudanças visuais.

## Evoluções sugeridas

1. Envio de currículo em PDF direto no site, com consentimento LGPD e banco de talentos no painel.
2. Perguntas frequentes (FAQ) e blog de conteúdo para SEO.
3. Páginas por segmento de vaga (administrativas e operacionais) e SEO local.
4. Schema `JobPosting` nas vagas e configuração de analytics (GA4/Meta Pixel) com o clique no WhatsApp como conversão.
5. Fotos para os painéis do menu e para a página Quem somos.
6. Campo de área (administrativa/operacional) nas vagas para filtro adicional.

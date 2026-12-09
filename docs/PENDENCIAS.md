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

- Em 08/12/2026 a API (V1–V6) e o fluxo de vagas, currículos e dashboard foram testados com o banco local; o painel foi visto no navegador só em login, dashboard e `/vagas`. Falta testar as telas de Vagas, Currículos e Configurações logado.
- Em produção, `UPLOAD_DIR` precisa ser um disco persistente (os currículos ficam em `<UPLOAD_DIR>/curriculos`).
- Testes automatizados do endpoint de vagas ainda não existem (currículos têm `CandidateIT`; `mvn verify` exige Docker/Testcontainers).
- Menu no celular testado só em janela de 390 px, não em aparelho real.
- Performance (Lighthouse) a medir novamente após as mudanças visuais.

## Evoluções sugeridas

1. Perguntas frequentes (FAQ) e blog de conteúdo para SEO.
2. Páginas por segmento de vaga (administrativas e operacionais) e SEO local.
3. Schema `JobPosting` nas vagas e configuração de analytics (GA4/Meta Pixel) com o clique no WhatsApp como conversão.
4. Fotos para os painéis do menu e para a página Quem somos.
5. Textos de "Como funciona" e diferenciais editáveis no painel (hoje fixos no código).

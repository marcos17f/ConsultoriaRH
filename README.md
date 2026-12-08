# Integra Soluções — site institucional + painel

Site e painel administrativo da **Integra Soluções**, consultoria de Recrutamento e Seleção para vagas administrativas e operacionais.

Monorepo: `api/` (Spring Boot 3 · Java 21 · PostgreSQL 16 · Flyway) e `web/` (Next.js 16 · TypeScript · Tailwind).
Marca, contatos, textos, serviços, vagas e depoimentos vêm do banco e são editados pelo painel (`/admin`), sem deploy.

**Documentação completa:** [`docs/`](docs/README.md) (funcionalidades, guia do painel, identidade visual, API, banco de dados e pendências).

## Destaques

- Seis serviços de Recrutamento e Seleção, com página própria e botão de proposta comercial via WhatsApp.
- Página de vagas abertas com busca e filtro por tipo de contrato.
- Mini-chat de WhatsApp (empresa ou candidato) e menu flutuante responsivo.
- Painel com leads, serviços, vagas, depoimentos, configurações e usuários.

## Rodar com Docker

```bash
cp .env.example .env     # preencha JWT_SECRET (>= 32 caracteres), ADMIN_EMAIL, ADMIN_PASSWORD, IP_HASH_SALT
docker compose up --build
```

- Site: http://localhost:3000 · Painel: http://localhost:3000/admin (login = `ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- E-mails de teste (aviso de lead, recuperação de senha): http://localhost:8025

## Desenvolvimento sem Docker para api/web

```bash
docker compose up -d postgres mailpit
cd api && mvn spring-boot:run          # perfil dev: admin@consultoria.local / admin12345, Swagger em /swagger-ui
cd web && npm install && npm run dev   # http://localhost:3000
```

Testes: `cd api && mvn verify` (Testcontainers; precisa de Docker) · `cd web && npm test` · `npx playwright install chromium && npm run e2e` (com a stack no ar).

Se o Maven reclamar de certificado (PKIX) em rede corporativa/antivírus: `set MAVEN_OPTS=-Djavax.net.ssl.trustStoreType=Windows-ROOT -Djavax.net.ssl.trustStore=NONE`.

## Variáveis de ambiente

Veja `.env.example`. Principais da API: `DATABASE_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
`IP_HASH_SALT`, `CORS_ORIGINS`, `MAIL_*`, `LEAD_NOTIFY_TO`, `STORAGE_PROVIDER` (somente `local`), `COOKIE_SECURE`.
Do front: `NEXT_PUBLIC_SITE_URL`, `API_BASE_URL`, `NEXT_PUBLIC_ANALYTICS_DOMAIN` (Plausible; opcional).

## Decisões de arquitetura

- **Mesma origem:** o Next faz rewrite de `/api/*` e `/uploads/*` para a API. O navegador só fala com o site, então o cookie
  de refresh (httpOnly, SameSite=Lax) é do mesmo domínio e o `proxy.ts` do Next consegue bloquear `/admin` sem sessão.
- **Sessão:** access token JWT (15 min) só em memória; refresh em cookie, rotacionado a cada uso e guardado como hash.
  Chamadas simultâneas compartilham um único refresh (fila).
- **Site público:** Server Components + ISR (60 s). Se a API estiver fora no build, usa fallback e se atualiza sozinho depois.
- **LGPD:** consentimento obrigatório e registrado (`consent_at`); IP guardado só como hash SHA-256 com sal; logs sem dados do lead.
- **Banco:** schema só pelo Flyway (`ddl-auto: none`); `audit_log` imutável por gatilho no PostgreSQL; backup diário com `backup.sh`.
- **Markdown:** descrições são renderizadas com `react-markdown` (HTML cru não é interpretado).

## Qualidade medida (Lighthouse mobile, build de produção em Docker)

Acessibilidade, Boas práticas e SEO: 100 nas páginas públicas. Performance: ~91–94 (serviço), ~86–90 (home), ~85 (contato). O que falta é TBT de hidratação do React + formulário (react-hook-form/zod); o formulário já carrega sob demanda na home e no serviço. Medir de novo no ambiente de produção real.

## Limitações conhecidas

- Upload só em disco local (`STORAGE_PROVIDER=local`); Cloudinary/S3 ainda não implementados. Em produção, use volume persistente.
- Rate limit e bloqueio de login são em memória (uma instância da API).
- Não há exclusão de usuários (apenas desativar), porque notas e auditoria referenciam o autor.
- Não há deploy automatizado: subir para produção é com o tech lead.

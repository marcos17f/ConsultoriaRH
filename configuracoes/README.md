# Produção: site + painel

O **site e o painel** são o mesmo app Next.js (`web/`), hospedado na **Vercel**. Ele depende da **API** (`api/`, Java) e do
**PostgreSQL**, que a Vercel não roda. A API fica no Render e o banco no Neon. Sem a API, o site abre com dados padrão e o `/admin` não entra.

```
Navegador → Vercel (web) --/api/*, /uploads/*--> API (Render) → PostgreSQL (Neon)
```

## 1. Subir a API (Render) com o banco no Neon
1. Crie conta em https://render.com e conecte o GitHub (repo `marcos17f/ConsultoriaRH`).
2. **New → Blueprint**, escolha o repositório e o caminho `configuracoes/render.yaml`.
3. Quando pedir as variáveis (`sync:false`), preencha com `api.env.exemplo` como guia:
   - `DATABASE_URL`: `jdbc:postgresql://<host>/<banco>?sslmode=require`. No Neon: **Connect** → desmarque *Connection pooling*
     (use o host **direto**, sem `-pooler`, por causa do Flyway) e copie host e nome do banco. A URL JDBC **não** leva usuário/senha.
   - `DB_USER` / `DB_PASSWORD`: usuário e senha que o Neon mostra no mesmo *Connect*.
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD`: **seu login do painel em produção** (use senha forte, não `admin12345`).
   - `CORS_ORIGINS`, `SITE_URL`, `PUBLIC_BASE_URL`: `https://consultoria-rh-bay.vercel.app` (ou o domínio final).
   - `MAIL_*` e `LEAD_NOTIFY_TO`: SMTP real, para receber aviso de lead e recuperar senha.
4. Espere o deploy ficar *Live*. Teste: `https://<sua-api>.onrender.com/actuator/health` deve responder `{"status":"UP"}`.
   O admin é criado sozinho no primeiro start (`AdminSeeder`) com `ADMIN_EMAIL`/`ADMIN_PASSWORD`.

## 2. Apontar a Vercel para a API
No projeto `consultoria-rh` → Settings → Environment Variables (Production), conforme `vercel.env.exemplo`:
- `API_BASE_URL` = `https://<sua-api>.onrender.com`
- `NEXT_PUBLIC_SITE_URL` = `https://consultoria-rh-bay.vercel.app`

Depois faça **Redeploy** (Deployments → ⋯ → Redeploy). `API_BASE_URL` é lida no build (`web/next.config.ts`), então sem
Redeploy não vale.

## 3. Conferir
- `https://consultoria-rh-bay.vercel.app/admin/login` → entra com o `ADMIN_EMAIL`/`ADMIN_PASSWORD` do passo 1.
- Em Configurações do painel, preencha título/subtítulo do hero, contatos e serviços (ficam no banco).

## Limites do plano grátis (decida antes de ir "de verdade")
- Render free: a API **dorme** sem tráfego (primeira visita demora).
- Neon free: o banco **não expira**, mas pausa por inatividade e a primeira consulta acorda (alguns segundos).
- Uploads (`/uploads`) ficam em disco local da API e **somem a cada deploy** no plano free. Para produção real: plano
  pago com disco persistente, ou trocar o storage (hoje só `local`).

## O vídeo do hero
O arquivo é `web/public/video/hero.mp4` (usado por padrão). `NEXT_PUBLIC_HERO_VIDEO` só serve para trocar o caminho
(ou deixar vazio para desligar).

# API

Spring Boot 3 (Java 21). Documentação interativa (Swagger) em `/swagger-ui` quando habilitada. Em produção o navegador acessa a API pelo mesmo domínio do site (rewrite `/api/*` do Next).

Autenticação: JWT de acesso (cabeçalho `Authorization: Bearer`) e refresh em cookie `httpOnly`. Rotas `/api/admin/**` exigem login; `/api/public/**` e as de autenticação são abertas.

## Públicas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/public/settings` | Configurações do site |
| GET | `/api/public/services` | Serviços publicados |
| GET | `/api/public/services/{slug}` | Serviço por slug |
| GET | `/api/public/jobs` | Vagas publicadas |
| GET | `/api/public/testimonials` | Depoimentos publicados |
| POST | `/api/public/leads` | Envio do formulário de contato (exige consentimento LGPD) |
| GET | `/actuator/health` | Saúde da API |

## Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Renova o token (rotaciona o refresh) |
| POST | `/api/auth/logout` | Encerra a sessão |
| GET | `/api/auth/me` | Usuário logado |
| POST | `/api/auth/forgot-password` | Pede recuperação de senha por e-mail |
| POST | `/api/auth/reset-password` | Redefine a senha com o token |

## Administrativas

| Recurso | Rotas |
|---|---|
| Dashboard | `GET /api/admin/dashboard` |
| Leads | `GET /api/admin/leads`, `GET /api/admin/leads/{id}`, `GET /api/admin/leads/export`, `PATCH /api/admin/leads/{id}/status`, `POST /api/admin/leads/{id}/notes` |
| Serviços | `GET/POST /api/admin/services`, `GET/PUT/DELETE /api/admin/services/{id}`, `PATCH /api/admin/services/{id}/publish`, `PATCH /api/admin/services/reorder` |
| Vagas | `GET/POST /api/admin/jobs`, `PUT/DELETE /api/admin/jobs/{id}` |
| Depoimentos | `GET/POST /api/admin/testimonials`, `PUT/DELETE /api/admin/testimonials/{id}` |
| Configurações | `PUT /api/admin/settings` |
| Usuários | `/api/admin/users` (somente administrador) |
| Uploads | `/api/admin/uploads` |

## Vaga (`/api/admin/jobs`)

```json
{
  "title": "Auxiliar Administrativo",
  "location": "São Paulo, presencial",
  "contractType": "CLT",
  "description": "Atividades, requisitos e benefícios.",
  "published": true,
  "sortOrder": 0
}
```

Limites: `title` até 160, `location` até 120, `contractType` até 60, `description` até 2000 caracteres.

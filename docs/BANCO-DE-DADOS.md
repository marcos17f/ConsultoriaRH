# Banco de dados

PostgreSQL 16. O schema é controlado só pelo Flyway (`ddl-auto: none`). Migrações em `api/src/main/resources/db/migration`.

## Histórico de migrações

| Versão | Arquivo | O que faz |
|---|---|---|
| V1 | `V1__init.sql` | Tabelas base: usuários, serviços, leads, notas, configurações, depoimentos, tokens e auditoria |
| V2 | `V2__seed.sql` | Dados iniciais (serviço e configurações de exemplo) |
| V3 | `V3__jobs.sql` | Tabela `jobs` (vagas abertas) |
| V4 | `V4__textos_institucionais.sql` | Textos de Quem somos, valores e resumo da home, além de WhatsApp, Instagram e LinkedIn oficiais |
| V5 | `V5__servicos_recrutamento.sql` | Remove o serviço de exemplo e cadastra os 6 serviços de Recrutamento e Seleção |
| V6 | `V6__vagas_area_e_candidatos.sql` | Coluna `area` em `jobs` e tabela `candidates` (banco de talentos) |

Atenção: V4 e V5 **sobrescrevem** valores já editados no painel para esses campos e serviços. Em ambientes com conteúdo próprio, revisar antes de aplicar.

## Tabela `jobs`

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | UUID | Chave primária |
| `title` | VARCHAR(160) | Obrigatório |
| `location` | VARCHAR(120) | Opcional |
| `contract_type` | VARCHAR(60) | Opcional (CLT, PJ, Temporário…) |
| `description` | VARCHAR(2000) | Obrigatório |
| `published` | BOOLEAN | Padrão `false` |
| `sort_order` | INT | Ordem de exibição |

## Tabela `candidates`

Nome, e-mail, telefone, cidade, área, vaga (opcional), mensagem, status (`NEW`, `REVIEWING`, `ARCHIVED`), consentimento LGPD e hash do IP. O PDF fica em `<UPLOAD_DIR>/curriculos` (dentro do volume de uploads), com a rota pública `/uploads/curriculos/**` bloqueada; só o painel autenticado baixa. Excluir o candidato apaga também o arquivo. O backup do volume de uploads cobre os currículos.

## Configurações do site

Tabela `site_settings` (chave e valor em JSON). Chaves usadas pelo front: `brand_name`, `tagline`, `whatsapp_number`, `whatsapp_default_message`, `contact_email`, `phone`, `instagram`, `linkedin`, `home_hero_title`, `home_hero_subtitle`, `home_about_text`, `about_history`, `about_values`, `privacy_policy`, `default_seo_title`, `default_seo_description`, `og_image_url`.

## Backup

`backup.sh` na raiz gera o backup diário. A tabela `audit_log` é imutável por gatilho.

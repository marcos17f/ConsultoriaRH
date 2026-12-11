-- Índices de consulta/FK ausentes e suporte a auditoria de eventos sem UUID de entidade (ex.: settings, export CSV).

ALTER TABLE audit_log ALTER COLUMN entity_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_candidates_created_at ON candidates (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_candidates_job_id ON candidates (job_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_published_sort ON jobs (published, sort_order, id);
CREATE INDEX IF NOT EXISTS idx_testimonials_published_sort ON testimonials (published, sort_order, id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log (created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS ux_users_email_lower ON users (LOWER(email));

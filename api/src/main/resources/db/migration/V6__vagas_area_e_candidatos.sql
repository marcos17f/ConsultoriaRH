ALTER TABLE jobs ADD COLUMN area VARCHAR(20) CHECK (area IN ('ADMINISTRATIVA', 'OPERACIONAL'));

-- Banco de talentos: currículos enviados pelo site (o PDF fica em disco privado, fora de /uploads).
CREATE TABLE candidates (
    id          UUID PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    email       VARCHAR(255) NOT NULL,
    phone       VARCHAR(30),
    city        VARCHAR(120),
    area        VARCHAR(20) CHECK (area IN ('ADMINISTRATIVA', 'OPERACIONAL')),
    job_id      UUID REFERENCES jobs (id) ON DELETE SET NULL,
    message     VARCHAR(1000),
    resume_file VARCHAR(80) NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWING', 'ARCHIVED')),
    consent     BOOLEAN     NOT NULL CHECK (consent),
    consent_at  TIMESTAMPTZ NOT NULL,
    ip_hash     CHAR(64),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_candidates_status_created ON candidates (status, created_at DESC);

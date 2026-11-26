-- Schema inicial da consultoria. O schema é do Flyway (ddl-auto: none).

CREATE TABLE users (
    id            UUID PRIMARY KEY,
    name          VARCHAR(120) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(10)  NOT NULL CHECK (role IN ('ADMIN', 'EDITOR')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE services (
    id              UUID PRIMARY KEY,
    slug            VARCHAR(160) NOT NULL UNIQUE,
    area            VARCHAR(20)  NOT NULL CHECK (area IN ('RH', 'TELEMARKETING', 'BACKOFFICE', 'MARKETING', 'FINANCEIRO')),
    title           VARCHAR(160) NOT NULL,
    summary         VARCHAR(400) NOT NULL,
    description     TEXT         NOT NULL DEFAULT '',
    benefits        JSONB        NOT NULL DEFAULT '[]'::jsonb,
    icon            VARCHAR(60),
    cover_image_url VARCHAR(500),
    sort_order      INT          NOT NULL DEFAULT 0,
    published       BOOLEAN      NOT NULL DEFAULT FALSE,
    seo_title       VARCHAR(160),
    seo_description VARCHAR(300),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_services_published_sort ON services (published, sort_order);

CREATE TABLE leads (
    id           UUID PRIMARY KEY,
    name         VARCHAR(120) NOT NULL,
    email        VARCHAR(255) NOT NULL,
    phone        VARCHAR(30),
    company      VARCHAR(160),
    message      VARCHAR(2000) NOT NULL,
    service_id   UUID REFERENCES services (id) ON DELETE SET NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'PROPOSAL_SENT', 'WON', 'LOST')),
    source       VARCHAR(40),
    utm_source   VARCHAR(120),
    utm_medium   VARCHAR(120),
    utm_campaign VARCHAR(120),
    landing_page VARCHAR(500),
    consent      BOOLEAN      NOT NULL CHECK (consent),
    consent_at   TIMESTAMPTZ  NOT NULL,
    ip_hash      CHAR(64),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_leads_status_created ON leads (status, created_at DESC);
CREATE INDEX idx_leads_service ON leads (service_id);

CREATE TABLE lead_notes (
    id         UUID PRIMARY KEY,
    lead_id    UUID        NOT NULL REFERENCES leads (id) ON DELETE CASCADE,
    user_id    UUID        NOT NULL REFERENCES users (id),
    note       TEXT        NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lead_notes_lead ON lead_notes (lead_id, created_at);

CREATE TABLE site_settings (
    key        VARCHAR(80) PRIMARY KEY,
    value      JSONB       NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Refresh e reset de senha: só o hash do token é guardado.
CREATE TABLE refresh_tokens (
    id         UUID PRIMARY KEY,
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash CHAR(64)    NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked    BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE password_reset_tokens (
    id         UUID PRIMARY KEY,
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash CHAR(64)    NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used       BOOLEAN     NOT NULL DEFAULT FALSE
);

CREATE TABLE audit_log (
    id          UUID PRIMARY KEY,
    user_id     UUID        NOT NULL REFERENCES users (id),
    action      VARCHAR(40) NOT NULL,
    entity      VARCHAR(40) NOT NULL,
    entity_id   UUID        NOT NULL,
    detail      VARCHAR(255),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_entity ON audit_log (entity, entity_id);

CREATE TABLE testimonials (
    id         UUID PRIMARY KEY,
    author     VARCHAR(120) NOT NULL,
    role       VARCHAR(120),
    text       VARCHAR(600) NOT NULL,
    published  BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT     NOT NULL DEFAULT 0
);

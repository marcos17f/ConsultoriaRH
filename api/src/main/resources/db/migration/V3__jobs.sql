CREATE TABLE jobs (
    id            UUID PRIMARY KEY,
    title         VARCHAR(160) NOT NULL,
    location      VARCHAR(120),
    contract_type VARCHAR(60),
    description   VARCHAR(2000) NOT NULL,
    published     BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order    INT     NOT NULL DEFAULT 0
);

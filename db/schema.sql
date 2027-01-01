-- Kestrel standalone PostgreSQL 17 / TimescaleDB schema (credential-free CSV imports only)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS holding_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  custodian TEXT NOT NULL,
  symbol TEXT NOT NULL,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity >= 0),
  market_value_usd NUMERIC(18, 2) NOT NULL CHECK (market_value_usd >= 0),
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_holding_snapshots_user_time ON holding_snapshots (user_id, captured_at DESC);

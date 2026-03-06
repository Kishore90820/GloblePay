CREATE TABLE fx_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  base_currency CHAR(3) NOT NULL,
  quote_currency CHAR(3) NOT NULL,
  rate NUMERIC(18,8) NOT NULL,
  effective_at TIMESTAMPTZ NOT NULL,
  source TEXT NOT NULL DEFAULT 'POC_STATIC',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_fx_rates_latest ON fx_rates(base_currency, quote_currency, effective_at DESC);

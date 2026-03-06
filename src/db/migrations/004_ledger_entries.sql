CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID REFERENCES payments(id),
  reference_id TEXT,
  debit_wallet_id UUID REFERENCES wallet_accounts(id),
  credit_wallet_id UUID REFERENCES wallet_accounts(id),
  amount_minor BIGINT NOT NULL,
  currency CHAR(3) NOT NULL,
  entry_type ledger_entry_type NOT NULL,
  status ledger_entry_status NOT NULL DEFAULT 'POSTED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ledger_entries_payment_id ON ledger_entries(payment_id);
CREATE INDEX idx_ledger_entries_debit_wallet_id ON ledger_entries(debit_wallet_id);
CREATE INDEX idx_ledger_entries_credit_wallet_id ON ledger_entries(credit_wallet_id);
CREATE INDEX idx_ledger_entries_status ON ledger_entries(status);
CREATE INDEX idx_ledger_entries_created_at ON ledger_entries(created_at);

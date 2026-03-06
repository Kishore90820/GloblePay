CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id TEXT UNIQUE,
  sender_user_id UUID NOT NULL REFERENCES users(id),
  receiver_user_id UUID NOT NULL REFERENCES users(id),
  sender_currency CHAR(3) NOT NULL,
  receiver_currency CHAR(3) NOT NULL,
  sender_amount_minor BIGINT NOT NULL,
  receiver_amount_minor BIGINT NOT NULL,
  fx_rate NUMERIC(18,8),
  fx_fee_minor BIGINT NOT NULL DEFAULT 0,
  status payment_status NOT NULL,
  failure_code TEXT,
  failure_message TEXT,
  idempotency_key TEXT NOT NULL,
  idempotency_scope TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(idempotency_scope, idempotency_key)
);

CREATE INDEX idx_payments_sender_user_id ON payments(sender_user_id);
CREATE INDEX idx_payments_receiver_user_id ON payments(receiver_user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_idempotency ON payments(idempotency_scope, idempotency_key);
CREATE INDEX idx_payments_created_at ON payments(created_at);

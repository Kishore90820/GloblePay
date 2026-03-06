CREATE TABLE fraud_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES payments(id),
  flag_type fraud_flag_type NOT NULL,
  severity fraud_severity NOT NULL,
  status fraud_flag_status NOT NULL DEFAULT 'OPEN',
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id)
);

CREATE INDEX idx_fraud_flags_payment_id ON fraud_flags(payment_id);
CREATE INDEX idx_fraud_flags_status ON fraud_flags(status);

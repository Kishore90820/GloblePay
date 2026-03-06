-- Enums
CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
CREATE TYPE user_status AS ENUM ('ACTIVE', 'FROZEN', 'CLOSED');
CREATE TYPE wallet_status AS ENUM ('OPEN', 'FROZEN', 'CLOSED');
CREATE TYPE payment_status AS ENUM ('INITIATED', 'AUTHORIZED', 'POSTED', 'COMPLETED', 'FAILED');
CREATE TYPE ledger_entry_type AS ENUM ('TRANSFER', 'REVERSAL', 'ADJUSTMENT', 'FEE');
CREATE TYPE ledger_entry_status AS ENUM ('POSTED', 'VOID');
CREATE TYPE fraud_flag_type AS ENUM ('AMOUNT_THRESHOLD', 'VELOCITY', 'PATTERN', 'MANUAL');
CREATE TYPE fraud_severity AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE fraud_flag_status AS ENUM ('OPEN', 'DISMISSED', 'CONFIRMED');
CREATE TYPE admin_action_type AS ENUM ('FREEZE_USER', 'UNFREEZE_USER', 'REVERSE_PAYMENT', 'ADJUST_BALANCE', 'UPDATE_FX');
CREATE TYPE admin_target_type AS ENUM ('USER', 'PAYMENT', 'FX_RATE', 'WALLET');

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE,
  display_name TEXT,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'USER',
  status user_status NOT NULL DEFAULT 'ACTIVE',
  country_code CHAR(2),
  primary_currency CHAR(3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

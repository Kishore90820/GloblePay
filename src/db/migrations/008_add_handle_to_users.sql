-- Add unique @handle (username) for user discovery. Required at signup. Run after DB reset (no existing users).
ALTER TABLE users ADD COLUMN handle VARCHAR(32) NOT NULL UNIQUE;
CREATE INDEX idx_users_handle_lower ON users(LOWER(handle));

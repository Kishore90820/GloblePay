-- Symmetric friend system: requests (PENDING → ACCEPTED/REJECTED) then friends table (both directions).
CREATE TYPE friend_request_status AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

CREATE TABLE friend_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status friend_request_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT friend_requests_no_self CHECK (requester_user_id != addressee_user_id),
  UNIQUE (requester_user_id, addressee_user_id)
);

CREATE INDEX idx_friend_requests_addressee_status ON friend_requests(addressee_user_id, status);

CREATE TABLE friends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT friends_no_self CHECK (user_id != friend_user_id),
  UNIQUE (user_id, friend_user_id)
);

CREATE INDEX idx_friends_user_id ON friends(user_id);

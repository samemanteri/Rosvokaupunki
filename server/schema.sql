CREATE TABLE IF NOT EXISTS players(
 id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 name text UNIQUE NOT NULL, password_hash text NOT NULL,
 state jsonb, revision integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions(
 digest text PRIMARY KEY, player integer NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 expires timestamptz NOT NULL DEFAULT now()+ interval '7 days'
);
CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);

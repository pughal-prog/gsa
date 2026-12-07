-- One-time email codes for new sign-ups. A row holds the validated sign-up details
-- (password already hashed) until the person enters the code sent to their email.
CREATE TABLE IF NOT EXISTS signup_otps (
  email TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  payload TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  sends INTEGER NOT NULL DEFAULT 1,
  first_sent INTEGER NOT NULL,
  last_sent INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_signup_otps_first ON signup_otps(first_sent);

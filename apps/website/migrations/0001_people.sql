-- Everyone who wants to hear when Pro is on sale (lib/email-list.ts). Leaving deletes the row, so nothing of them stays.
CREATE TABLE IF NOT EXISTS people (
  -- In small letters.
  email TEXT PRIMARY KEY,
  -- When they joined, in milliseconds.
  joined_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS people_joined ON people (joined_at);

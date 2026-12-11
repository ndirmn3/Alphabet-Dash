-- current fastest run (single row)
CREATE TABLE IF NOT EXISTS record (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  time_ms REAL NOT NULL,
  created_at INTEGER NOT NULL
);

-- every run that ever set a record, for trends
CREATE TABLE IF NOT EXISTS record_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  time_ms REAL NOT NULL,
  created_at INTEGER NOT NULL
);

-- best WPM per Daily Dash number; rows are deleted 5 days after their day ends
CREATE TABLE IF NOT EXISTS daily_best (
  day INTEGER PRIMARY KEY,
  wpm REAL NOT NULL,
  created_at INTEGER NOT NULL
);


const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "..", "data");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(
  path.join(dataDir, "roadies.sqlite")
);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Guild settings
db.exec(`
  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY,
    welcome_channel TEXT,
    log_channel TEXT,
    auto_role TEXT,
    ticket_category TEXT,
    vc_log_channel TEXT,
    prefix TEXT DEFAULT '!',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    moderator_id TEXT NOT NULL,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS afk (
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS levels (
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 0,
    last_message INTEGER DEFAULT 0,
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS antinuke_settings (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER DEFAULT 0,
    action_limit INTEGER DEFAULT 3,
    whitelist TEXT DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS giveaways (
    message_id TEXT PRIMARY KEY,
    guild_id TEXT NOT NULL,
    channel_id TEXT NOT NULL,
    prize TEXT NOT NULL,
    winner_count INTEGER DEFAULT 1,
    end_time INTEGER NOT NULL,
    ended INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    channel_id TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS jail_settings (
    guild_id TEXT PRIMARY KEY,
    jail_role_id TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

const queries = {
  getSettings: db.prepare(
    "SELECT * FROM guild_settings WHERE guild_id = ?"
  ),

  createSettings: db.prepare(
    "INSERT OR IGNORE INTO guild_settings (guild_id) VALUES (?)"
  ),

  addWarning: db.prepare(`
    INSERT INTO warnings (guild_id, user_id, moderator_id, reason)
    VALUES (?, ?, ?, ?)
  `),

  getWarnings: db.prepare(`
    SELECT * FROM warnings
    WHERE guild_id = ? AND user_id = ?
    ORDER BY id DESC
  `),

  getAFK: db.prepare(
    "SELECT * FROM afk WHERE guild_id = ? AND user_id = ?"
  ),

  setAFK: db.prepare(`
    INSERT OR REPLACE INTO afk (guild_id, user_id, reason)
    VALUES (?, ?, ?)
  `),

  removeAFK: db.prepare(
    "DELETE FROM afk WHERE guild_id = ? AND user_id = ?"
  )
};

module.exports = {
  db,
  queries
};

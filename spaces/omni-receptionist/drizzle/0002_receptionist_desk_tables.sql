DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE roles (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  timezone TEXT NOT NULL,
  slot_minutes INTEGER NOT NULL,
  buffer_minutes INTEGER NOT NULL,
  reminder_hours_before INTEGER NOT NULL,
  hours_json TEXT NOT NULL,
  disclosure TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role_slug TEXT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  keywords_json TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role_slug TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'space',
  contact_name TEXT NOT NULL,
  contact_handle TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  state_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  sender TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  role_slug TEXT NOT NULL,
  service_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_handle TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  conversation_id INTEGER,
  reminder_sent INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role_slug TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_handle TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  conversation_id INTEGER,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE handoffs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  role_slug TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  resolved_at INTEGER
);
--> statement-breakpoint
CREATE TABLE voice_intakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gmail_message_id TEXT UNIQUE,
  caller_name TEXT NOT NULL,
  caller_phone TEXT NOT NULL,
  transcript TEXT NOT NULL,
  received_at INTEGER NOT NULL,
  conversation_id INTEGER,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE channel_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

// Drizzle schema for the Omni-Receptionist Space.
//
// The desk serves one business — WhoVisions — whose four roles are the
// channels: Photographer, Videographer, Model, WhoVisions Manager.
// Role/service/FAQ rows are the registry the `discover` action reads at
// runtime; they are seeded once (insert-if-absent) from the handoff's
// role structure and stay editable in the UI.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const roles = sqliteTable("roles", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  timezone: text("timezone").notNull(),
  slotMinutes: integer("slot_minutes").notNull(),
  bufferMinutes: integer("buffer_minutes").notNull(),
  reminderHoursBefore: integer("reminder_hours_before").notNull(),
  // JSON: { "0": [["09:00","18:00"]], ... } keyed by weekday, 0 = Monday.
  hoursJson: text("hours_json").notNull(),
  disclosure: text("disclosure").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roleSlug: text("role_slug").notNull(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const faqs = sqliteTable("faqs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  // Null roleSlug = general WhoVisions question, asked on every channel.
  roleSlug: text("role_slug"),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  keywordsJson: text("keywords_json").notNull(),
});

export const conversations = sqliteTable("conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roleSlug: text("role_slug").notNull(),
  // How the conversation arrived: typed into this Space, or by phone
  // (Google Voice voicemail transcript / call intake).
  channel: text("channel", { enum: ["space", "phone"] })
    .notNull()
    .default("space"),
  contactName: text("contact_name").notNull(),
  contactHandle: text("contact_handle").notNull(),
  status: text("status", {
    enum: ["open", "handed_off", "closed", "opted_out"],
  })
    .notNull()
    .default("open"),
  // JSON intake/offer state the deterministic brain carries between turns:
  // { service?, date?, offered?: [{date,time}], leadAnswers?: string[] }
  stateJson: text("state_json").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  conversationId: integer("conversation_id").notNull(),
  sender: text("sender", {
    enum: ["visitor", "receptionist", "human"],
  }).notNull(),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reference: text("reference").notNull().unique(),
  roleSlug: text("role_slug").notNull(),
  serviceName: text("service_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactHandle: text("contact_handle").notNull(),
  // Wall-clock in the role's timezone: date "YYYY-MM-DD", times "HH:MM".
  date: text("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  status: text("status", { enum: ["confirmed", "cancelled"] })
    .notNull()
    .default("confirmed"),
  conversationId: integer("conversation_id"),
  reminderSent: integer("reminder_sent").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roleSlug: text("role_slug").notNull(),
  contactName: text("contact_name").notNull(),
  contactHandle: text("contact_handle").notNull(),
  summary: text("summary").notNull(),
  status: text("status", { enum: ["new", "contacted", "closed"] })
    .notNull()
    .default("new"),
  conversationId: integer("conversation_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const handoffs = sqliteTable("handoffs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  conversationId: integer("conversation_id").notNull(),
  roleSlug: text("role_slug").notNull(),
  reason: text("reason").notNull(),
  status: text("status", { enum: ["pending", "resolved"] })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  resolvedAt: integer("resolved_at", { mode: "timestamp_ms" }),
});

// One row per Google Voice voicemail/call transcript pulled into the desk.
// gmailMessageId dedupes the Gmail refresh; manual intakes leave it null.
export const voiceIntakes = sqliteTable("voice_intakes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  gmailMessageId: text("gmail_message_id").unique(),
  callerName: text("caller_name").notNull(),
  callerPhone: text("caller_phone").notNull(),
  transcript: text("transcript").notNull(),
  receivedAt: integer("received_at", { mode: "timestamp_ms" }).notNull(),
  conversationId: integer("conversation_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Small key/value store for channel wiring the operator can edit
// (e.g. the Google Voice number, once Dave provides it).
export const channelConfig = sqliteTable("channel_config", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

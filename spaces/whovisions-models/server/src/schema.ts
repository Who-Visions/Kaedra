import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  interest: text("interest").notNull(),
  message: text("message").notNull(),
  bookingType: text("booking_type").notNull().default("project"),
  garment: text("garment").notNull().default(""),
  preferredTime: text("preferred_time").notNull().default(""),
  channels: text("channels").notNull().default(""),
  duration: text("duration").notNull().default(""),
  exclusivity: text("exclusivity").notNull().default(""),
  styles: integer("styles").notNull().default(0),
  colors: integer("colors").notNull().default(0),
  views: text("views").notNull().default(""),
  launchDate: text("launch_date").notNull().default(""),
  productionMode: text("production_mode").notNull().default(""),
  presentation: text("presentation").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const shortlist = sqliteTable("shortlist", {
  modelKey: text("model_key").primaryKey(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

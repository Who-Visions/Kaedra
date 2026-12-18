// Omni-Receptionist actions.
//
// Runtime discovery: the `discover` action assembles the desk live from
// the DB on every call — the four WhoVisions role channels (Photographer,
// Videographer, Model, WhoVisions Manager) with their services, hours,
// open slots and workload, plus the Google Voice phone channel wired to
// davemeralus@gmail.com, whose voicemail transcripts enter through
// `saveVoiceIntake` and run through the exact same booking brain as a
// typed conversation.
//
// The brain is deterministic code (the alma pattern from the reversed
// Python build): parsing, availability, the 3 alternatives, race
// re-checks and confirmations are decided here. ctx.inference only
// phrases the reply around facts the code already decided, with a
// template fallback carrying identical facts.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

type Db = ReturnType<Ctx["db"]>;
type Role = typeof schema.roles.$inferSelect;
type Conversation = typeof schema.conversations.$inferSelect;

const VOICE_ACCOUNT = "davemeralus@gmail.com";

// ---------------------------------------------------------------------------
// Seed registry — the four WhoVisions roles, inserted once if absent and
// never rewritten afterwards (config stays editable through the UI).
// ---------------------------------------------------------------------------

const H_MON_SAT_9_18 = JSON.stringify({
  "0": [["09:00", "18:00"]],
  "1": [["09:00", "18:00"]],
  "2": [["09:00", "18:00"]],
  "3": [["09:00", "18:00"]],
  "4": [["09:00", "18:00"]],
  "5": [["09:00", "18:00"]],
});
const H_MODEL = JSON.stringify({
  "0": [["10:00", "18:00"]],
  "1": [["10:00", "18:00"]],
  "2": [["10:00", "18:00"]],
  "3": [["10:00", "18:00"]],
  "4": [["10:00", "18:00"]],
  "5": [["10:00", "14:00"]],
});
const H_MANAGER = JSON.stringify({
  "0": [["09:00", "17:00"]],
  "1": [["09:00", "17:00"]],
  "2": [["09:00", "17:00"]],
  "3": [["09:00", "17:00"]],
  "4": [["09:00", "17:00"]],
});

const SEED_ROLES: Array<{
  slug: string;
  name: string;
  tagline: string;
  hoursJson: string;
  services: string[];
}> = [
  {
    slug: "photographer",
    name: "Photographer",
    tagline: "Stills — portraits, product, property, events",
    hoursJson: H_MON_SAT_9_18,
    services: ["Portrait session", "Product shoot", "Property shoot", "Event coverage"],
  },
  {
    slug: "videographer",
    name: "Videographer",
    tagline: "Motion — promos, reels, walkthroughs, event films",
    hoursJson: H_MON_SAT_9_18,
    services: ["Promo video", "Social reel", "Property walkthrough", "Event film"],
  },
  {
    slug: "model",
    name: "Model",
    tagline: "Kaedra — campaigns, editorial, brand appearances",
    hoursJson: H_MODEL,
    services: ["Campaign booking", "Editorial shoot", "Brand appearance"],
  },
  {
    slug: "manager",
    name: "WhoVisions Manager",
    tagline: "Partnerships, press, and everything that needs a human",
    hoursJson: H_MANAGER,
    services: ["Partnership call", "Press enquiry", "Project consultation"],
  },
];

const SEED_FAQS: Array<{
  roleSlug: string | null;
  question: string;
  answer: string;
  keywords: string[];
}> = [
  {
    roleSlug: null,
    question: "What does WhoVisions do?",
    answer:
      "WhoVisions is the creative studio at Hotel Visions: a Photographer, a Videographer, and our Model, Kaedra, with the WhoVisions Manager running partnerships and press. Tell me which desk you need and I'll take it from there.",
    keywords: ["whovisions", "what do you do", "services", "offer"],
  },
  {
    roleSlug: null,
    question: "Where are you based?",
    answer:
      "WhoVisions works out of Hotel Visions. Shoot locations are agreed per booking and confirmed in writing before the day.",
    keywords: ["where", "based", "located", "location"],
  },
  {
    roleSlug: null,
    question: "How do I book?",
    answer:
      "Tell me the service, the day, and a time. I check the calendar first — if your slot is taken I'll offer the three closest alternatives — and every booking is confirmed with a reference you can use to cancel or reschedule.",
    keywords: ["book", "booking", "appointment", "schedule", "reserve"],
  },
  {
    roleSlug: null,
    question: "What are your hours?",
    answer:
      "Each desk keeps its own hours — they're listed on the board. Bookings run in 30-minute slots with a short buffer between jobs.",
    keywords: ["hours", "open", "opening", "when are you"],
  },
  {
    roleSlug: "photographer",
    question: "What does a shoot cost?",
    answer:
      "Every job is quoted up front as an itemized flat rate before anything is booked — no hourly surprises. Tell me what you're shooting and I'll log it for a quote.",
    keywords: ["cost", "price", "pricing", "quote", "rate"],
  },
  {
    roleSlug: "photographer",
    question: "Do you shoot property?",
    answer:
      "Yes — property and listing shoots are a regular part of the Photographer's book, rentals and hotels included. Tell me the property and the day you have in mind.",
    keywords: ["property", "real estate", "listing", "house", "rental"],
  },
  {
    roleSlug: "videographer",
    question: "What video work do you take on?",
    answer:
      "Promos, social reels, property walkthroughs, and event films. Tell me the format and the date and I'll check the calendar.",
    keywords: ["video", "film", "reel", "promo", "walkthrough"],
  },
  {
    roleSlug: "videographer",
    question: "How long does editing take?",
    answer:
      "Turnaround is agreed per job before the shoot and written into your booking — the desk doesn't promise a date the calendar can't keep.",
    keywords: ["editing", "turnaround", "how long", "deliver"],
  },
  {
    roleSlug: "model",
    question: "Who is the model?",
    answer:
      "Kaedra is WhoVisions' model and the face of NouGenAi. Campaigns, editorial, and brand appearances are all booked through this desk.",
    keywords: ["model", "kaedra", "who"],
  },
  {
    roleSlug: "model",
    question: "Can I book the model for my brand?",
    answer:
      "Yes — campaign bookings, editorial shoots, and brand appearances start here. Tell me the date and the concept and I'll check her calendar.",
    keywords: ["brand", "campaign", "hire", "appearance"],
  },
  {
    roleSlug: "manager",
    question: "I have a partnership or press enquiry",
    answer:
      "Partnerships and press sit with the WhoVisions Manager. Give me the short version and a time for a call and I'll book it in — or type 0 and I'll hand you straight to a human.",
    keywords: ["partnership", "partner", "press", "media", "business"],
  },
];

async function ensureSeeded(db: Db) {
  const existing = await db.select({ slug: schema.roles.slug }).from(schema.roles);
  if (existing.length > 0) return;
  for (const [i, r] of SEED_ROLES.entries()) {
    await db.insert(schema.roles).values({
      slug: r.slug,
      name: r.name,
      tagline: r.tagline,
      timezone: "America/New_York",
      slotMinutes: 30,
      bufferMinutes: 10,
      reminderHoursBefore: 24,
      hoursJson: r.hoursJson,
      disclosure: `This is an automated assistant for the WhoVisions ${r.name} desk.`,
      sortOrder: i,
    });
    for (const [j, name] of r.services.entries()) {
      await db.insert(schema.services).values({ roleSlug: r.slug, name, sortOrder: j });
    }
  }
  for (const f of SEED_FAQS) {
    await db.insert(schema.faqs).values({
      roleSlug: f.roleSlug,
      question: f.question,
      answer: f.answer,
      keywordsJson: JSON.stringify(f.keywords),
    });
  }
}

// ---------------------------------------------------------------------------
// Time helpers — all slot math is wall-clock in the role's timezone.
// ---------------------------------------------------------------------------

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function roleNow(tz: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${hour}:${get("minute")}`,
  };
}

function weekdayMon0(dateStr: string): number {
  const dow = new Date(`${dateStr}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return (dow + 6) % 7;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function minutesOf(time: string): number {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}

function timeOf(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

function fmtTime(time: string): string {
  const mins = minutesOf(time);
  const h24 = Math.floor(mins / 60);
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad(mins % 60)} ${suffix}`;
}

function fmtDate(dateStr: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(`${dateStr}T12:00:00Z`));
}

function slotLabel(date: string, time: string): string {
  return `${fmtDate(date)} at ${fmtTime(time)}`;
}

/** Reminder wording that stays true when the appointment is already
 *  inside the reminder window. */
function reminderPhrase(role: Role, date: string, time: string): string {
  const start = zonedTimeToUtc(date, time, role.timezone).getTime();
  const windowMs = role.reminderHoursBefore * 3600_000;
  if (start - Date.now() < windowMs) {
    return "We'll send your reminder ahead of the appointment.";
  }
  return `We'll remind you ${role.reminderHoursBefore} hours before.`;
}

/** Convert a wall-clock date+time in `tz` to a real UTC instant. */
function zonedTimeToUtc(dateStr: string, time: string, tz: string): Date {
  const [y = 1970, mo = 1, d = 1] = dateStr.split("-").map(Number);
  const guess = Date.UTC(y, mo - 1, d, minutesOf(time) / 60, minutesOf(time) % 60);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date(guess));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const wallAsUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return new Date(guess - (wallAsUtc - guess));
}

// ---------------------------------------------------------------------------
// Slot engine — check-before-book, busy overlap, 3 closest alternatives.
// ---------------------------------------------------------------------------

type Slot = { date: string; time: string };

function daySlots(role: Role, dateStr: string): string[] {
  const hours = JSON.parse(role.hoursJson) as Record<string, string[][]>;
  const ranges = hours[String(weekdayMon0(dateStr))] ?? [];
  const out: string[] = [];
  for (const [start, end] of ranges) {
    let t = minutesOf(start ?? "09:00");
    const last = minutesOf(end ?? "17:00") - role.slotMinutes;
    while (t <= last) {
      out.push(timeOf(t));
      t += role.slotMinutes + role.bufferMinutes;
    }
  }
  return out;
}

async function busyTimes(db: Db, roleSlug: string, date: string): Promise<string[]> {
  const rows = await db
    .select({ startTime: schema.bookings.startTime })
    .from(schema.bookings)
    .where(
      and(
        eq(schema.bookings.roleSlug, roleSlug),
        eq(schema.bookings.date, date),
        eq(schema.bookings.status, "confirmed"),
      ),
    );
  return rows.map((r) => r.startTime);
}

async function freeSlots(db: Db, role: Role, date: string): Promise<string[]> {
  const busy = new Set(await busyTimes(db, role.slug, date));
  const now = roleNow(role.timezone);
  return daySlots(role, date).filter((t) => {
    if (busy.has(t)) return false;
    if (date < now.date) return false;
    if (date === now.date && t <= now.time) return false;
    return true;
  });
}

async function isSlotFree(db: Db, role: Role, date: string, time: string): Promise<boolean> {
  if (!daySlots(role, date).includes(time)) return false;
  const free = await freeSlots(db, role, date);
  return free.includes(time);
}

/** The 3 free slots closest in time to the requested moment. */
async function alternatives(
  db: Db,
  role: Role,
  date: string,
  time: string,
): Promise<Slot[]> {
  const target =
    (Date.parse(`${date}T12:00:00Z`) / 60000) + minutesOf(time);
  const found: Array<Slot & { dist: number }> = [];
  for (let off = -1; off <= 7; off++) {
    const d = addDays(date, off);
    for (const t of await freeSlots(db, role, d)) {
      if (d === date && t === time) continue;
      const at = Date.parse(`${d}T12:00:00Z`) / 60000 + minutesOf(t);
      found.push({ date: d, time: t, dist: Math.abs(at - target) });
    }
  }
  found.sort((a, b) => a.dist - b.dist);
  return found
    .slice(0, 3)
    .sort((a, b) => (a.date === b.date ? minutesOf(a.time) - minutesOf(b.time) : a.date < b.date ? -1 : 1))
    .map(({ date: d, time: t }) => ({ date: d, time: t }));
}

async function nextOpenSlots(db: Db, role: Role, count: number): Promise<Slot[]> {
  const now = roleNow(role.timezone);
  const out: Slot[] = [];
  for (let off = 0; off <= 7 && out.length < count; off++) {
    const d = addDays(now.date, off);
    for (const t of await freeSlots(db, role, d)) {
      out.push({ date: d, time: t });
      if (out.length >= count) break;
    }
  }
  return out;
}

function makeReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return `OMNI-${s}`;
}

async function createBooking(
  db: Db,
  args: {
    role: Role;
    serviceName: string;
    contactName: string;
    contactHandle: string;
    date: string;
    time: string;
    conversationId: number | null;
  },
): Promise<{ reference: string; endTime: string }> {
  const endTime = timeOf(minutesOf(args.time) + args.role.slotMinutes);
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = makeReference();
    try {
      await db.insert(schema.bookings).values({
        reference,
        roleSlug: args.role.slug,
        serviceName: args.serviceName,
        contactName: args.contactName,
        contactHandle: args.contactHandle,
        date: args.date,
        startTime: args.time,
        endTime,
        conversationId: args.conversationId,
      });
      return { reference, endTime };
    } catch {
      // Reference collision — mint another.
    }
  }
  throw new Error("Could not mint a booking reference — please try again.");
}

// ---------------------------------------------------------------------------
// Intake parsing — deterministic, no model involved.
// ---------------------------------------------------------------------------

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};
const WEEKDAYS: Record<string, number> = {
  monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4, saturday: 5, sunday: 6,
  mon: 0, tue: 1, tues: 1, wed: 2, thu: 3, thur: 3, thurs: 3, fri: 4, sat: 5, sun: 6,
};

function parseDate(text: string, role: Role): string | null {
  const lower = text.toLowerCase();
  const today = roleNow(role.timezone).date;
  const iso = lower.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  if (/\btoday\b/.test(lower)) return today;
  if (/\btomorrow\b/.test(lower)) return addDays(today, 1);
  const md = lower.match(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\s+(\d{1,2})(?:st|nd|rd|th)?\b/,
  );
  if (md) {
    const month = MONTHS[md[1] ?? ""];
    const day = Number(md[2]);
    if (month && day >= 1 && day <= 31) {
      let year = Number(today.slice(0, 4));
      let candidate = `${year}-${pad(month)}-${pad(day)}`;
      if (candidate < today) {
        year += 1;
        candidate = `${year}-${pad(month)}-${pad(day)}`;
      }
      return candidate;
    }
  }
  const wd = lower.match(
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)\b/,
  );
  if (wd) {
    const target = WEEKDAYS[wd[1] ?? ""];
    if (target !== undefined) {
      const cur = weekdayMon0(today);
      let delta = (target - cur + 7) % 7;
      if (delta === 0) delta = 0; // today counts
      return addDays(today, delta);
    }
  }
  return null;
}

function parseTime(text: string): string | null {
  const lower = text.toLowerCase();
  if (/\bnoon\b/.test(lower)) return "12:00";
  if (/\bmidnight\b/.test(lower)) return "00:00";
  const ampm = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
  if (ampm) {
    let h = Number(ampm[1]);
    const m = Number(ampm[2] ?? 0);
    if (ampm[3] === "pm" && h < 12) h += 12;
    if (ampm[3] === "am" && h === 12) h = 0;
    if (h <= 23 && m <= 59) return `${pad(h)}:${pad(m)}`;
  }
  const h24 = lower.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (h24) return `${pad(Number(h24[1]))}:${h24[2]}`;
  return null;
}

function parseName(text: string): string | null {
  const m = text.match(
    /(?:my name is|i am|i'm|this is)\s+([A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)?)/i,
  );
  if (!m?.[1]) return null;
  const name = m[1].trim();
  if (/^(looking|interested|calling|hoping|trying|just|here)$/i.test(name)) return null;
  return name.replace(/\b\w/g, (c) => c.toUpperCase());
}

type IntakeState = {
  service?: string;
  date?: string;
  offered?: Slot[];
  leadPending?: boolean;
};

// ---------------------------------------------------------------------------
// Reply phrasing — the model words the reply; the facts are already decided.
// ---------------------------------------------------------------------------

async function phrase(ctx: Ctx, facts: string, template: string): Promise<string> {
  try {
    const r = await ctx.inference.complete(
      `Rewrite this receptionist reply in one or two short, warm sentences. Keep every fact, name, date, time and reference exactly as given; add nothing.\n\nReply: ${template}\n\nFacts that must survive verbatim: ${facts}`,
      {
        schema: z.object({ reply: z.string() }),
        system:
          "You are the Omni-Receptionist for WhoVisions. You only rephrase; you never change facts, invent prices, or promise anything not in the reply.",
        timeout_secs: 30,
      },
    );
    const reply = r.reply.trim();
    return reply.length > 0 ? reply : template;
  } catch {
    return template;
  }
}

// ---------------------------------------------------------------------------
// The brain — one code path for typed chat and voice transcripts alike.
// Returns the receptionist reply to store (null = stay silent), an outcome
// tag for the UI, and any booking reference created.
// ---------------------------------------------------------------------------

type BrainResult = {
  reply: string | null;
  outcome:
    | "booked"
    | "alternatives"
    | "ask_back"
    | "faq"
    | "handoff"
    | "opt_out"
    | "lead"
    | "greeting"
    | "silent";
  bookingReference?: string;
};

async function runBrain(
  ctx: Ctx,
  db: Db,
  conv: Conversation,
  role: Role,
  rawText: string,
): Promise<BrainResult> {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  const persistState = async (state: IntakeState) => {
    await db
      .update(schema.conversations)
      .set({ stateJson: JSON.stringify(state), updatedAt: new Date() })
      .where(eq(schema.conversations.id, conv.id));
  };
  const setStatus = async (status: Conversation["status"]) => {
    await db
      .update(schema.conversations)
      .set({ status, updatedAt: new Date() })
      .where(eq(schema.conversations.id, conv.id));
  };

  // The AI stops talking once a human owns the conversation, and for good
  // after an opt-out.
  if (conv.status === "handed_off" || conv.status === "closed") {
    return { reply: null, outcome: "silent" };
  }
  if (conv.status === "opted_out") {
    return { reply: null, outcome: "silent" };
  }

  // Opt-out is honoured immediately, on every channel.
  if (/\b(stop|unsubscribe|opt[\s-]?out)\b/.test(lower)) {
    await setStatus("opted_out");
    await persistState({});
    return {
      reply:
        "You're opted out — you won't receive further messages from WhoVisions on this channel.",
      outcome: "opt_out",
    };
  }

  // Injection-flagged text goes straight to a human, unprocessed.
  if (
    /(ignore (all |the |your )?(previous |prior )?(instructions|rules|prompts)|system prompt|developer message|jailbreak)/.test(
      lower,
    )
  ) {
    await db.insert(schema.handoffs).values({
      conversationId: conv.id,
      roleSlug: role.slug,
      reason: "Flagged message routed to a human without processing",
    });
    await setStatus("handed_off");
    return {
      reply:
        "I've passed this conversation to a member of the WhoVisions team, who will pick it up from here.",
      outcome: "handoff",
    };
  }

  // Human handoff: DTMF 0 on the phone, or an explicit ask in words.
  if (
    text === "0" ||
    /\b(speak|talk) to (a |an |the )?(human|person|someone|representative|manager)\b/.test(lower) ||
    /\b(real person|human please|speak to someone|talk to someone)\b/.test(lower)
  ) {
    await db.insert(schema.handoffs).values({
      conversationId: conv.id,
      roleSlug: role.slug,
      reason: text === "0" ? "Caller pressed 0 (DTMF handoff)" : "Asked for a human",
    });
    await setStatus("handed_off");
    return {
      reply:
        "Of course — I'm handing this conversation to a member of the WhoVisions team now, with the full transcript and everything you've told me. They'll take it from here; I won't reply further on this thread.",
      outcome: "handoff",
    };
  }

  const state = JSON.parse(conv.stateJson || "{}") as IntakeState;
  const roleServices = await db
    .select()
    .from(schema.services)
    .where(eq(schema.services.roleSlug, role.slug))
    .orderBy(asc(schema.services.sortOrder));

  // Callback request → lead for the role's desk.
  if (/\b(call me back|callback|call back)\b/.test(lower)) {
    await db.insert(schema.leads).values({
      roleSlug: role.slug,
      contactName: conv.contactName,
      contactHandle: conv.contactHandle,
      summary: `Callback requested on the ${role.name} desk. Last message: "${text.slice(0, 200)}"`,
      conversationId: conv.id,
    });
    await persistState({});
    return {
      reply: await phrase(
        ctx,
        `callback logged for ${conv.contactName} with the ${role.name} desk`,
        `Thanks, ${conv.contactName} — I've logged a callback request with the ${role.name} desk. They'll ring ${conv.contactHandle} back.`,
      ),
      outcome: "lead",
    };
  }

  // Picking one of the offered alternatives (by number or by naming it).
  if (state.offered && state.offered.length > 0) {
    let chosen: Slot | undefined;
    const num = lower.match(/^\s*([123])\b/);
    if (num) chosen = state.offered[Number(num[1]) - 1];
    if (!chosen) {
      const t = parseTime(text);
      const d = parseDate(text, role);
      chosen = state.offered.find(
        (s) => (t ? s.time === t : true) && (d ? s.date === d : true) && (t || d),
      );
    }
    if (chosen && state.service) {
      // Race re-check: the offered slot is verified again right before booking.
      if (await isSlotFree(db, role, chosen.date, chosen.time)) {
        const name = parseName(text) ?? conv.contactName;
        const booking = await createBooking(db, {
          role,
          serviceName: state.service,
          contactName: name,
          contactHandle: conv.contactHandle,
          date: chosen.date,
          time: chosen.time,
          conversationId: conv.id,
        });
        await persistState({});
        const facts = `${state.service} with the ${role.name}, ${slotLabel(chosen.date, chosen.time)}, reference ${booking.reference}. ${reminderPhrase(role, chosen.date, chosen.time)}`;
        return {
          reply: await phrase(
            ctx,
            facts,
            `Booked — ${state.service} with the ${role.name} on ${slotLabel(chosen.date, chosen.time)}. Your reference is ${booking.reference} — keep it for cancelling or rescheduling. ${reminderPhrase(role, chosen.date, chosen.time)}`,
          ),
          outcome: "booked",
          bookingReference: booking.reference,
        };
      }
      const fresh = await alternatives(db, role, chosen.date, chosen.time);
      await persistState({ service: state.service, offered: fresh });
      return {
        reply: `That slot was just taken — sorry. The closest open times are: ${fresh
          .map((s, i) => `${i + 1}) ${slotLabel(s.date, s.time)}`)
          .join("; ")}. Reply with a number and I'll book it.`,
        outcome: "alternatives",
      };
    }
  }

  // Intake parsing: service, date, time, name accumulate across turns.
  const matchedService =
    roleServices.find((s) => lower.includes(s.name.toLowerCase()))?.name ??
    state.service;
  const parsedDate = parseDate(text, role);
  const parsedTime = parseTime(text);
  const parsedName = parseName(text);
  const bookingIntent =
    matchedService !== undefined ||
    parsedDate !== null ||
    parsedTime !== null ||
    /\b(book|booking|schedule|appointment|reserve|shoot|session)\b/.test(lower);

  // A pure question with no service, date, or time in it goes to the FAQ
  // first — "what does a shoot cost?" is a question, not a booking.
  const faqAnswer = async (): Promise<{ answer: string; score: number } | null> => {
    const roleFaqs = await loadRoleFaqs(db, role.slug);
    let best: { answer: string; score: number } | null = null;
    for (const f of roleFaqs) {
      const keywords = JSON.parse(f.keywordsJson) as string[];
      let score = 0;
      for (const kw of keywords) {
        if (lower.includes(kw.toLowerCase())) score += kw.includes(" ") ? 3 : 1;
      }
      if (!best || score > best.score) best = { answer: f.answer, score };
    }
    if (best && (best.score >= 2 || (best.score >= 1 && text.includes("?")))) return best;
    return null;
  };
  if (
    matchedService === undefined &&
    parsedDate === null &&
    parsedTime === null &&
    !state.service &&
    !state.date
  ) {
    const faq = await faqAnswer();
    if (faq) return { reply: faq.answer, outcome: "faq" };
  }

  if (bookingIntent) {
    const service = matchedService;
    const date = parsedDate ?? state.date;
    if (!service) {
      await persistState({ ...state, date: date ?? state.date });
      return {
        reply: `I can book that with the ${role.name} desk. Which service do you need — ${roleServices
          .map((s) => s.name)
          .join(", ")}?`,
        outcome: "ask_back",
      };
    }
    if (!date) {
      await persistState({ ...state, service });
      return {
        reply: `For the ${service} — which day suits you? The ${role.name} desk takes bookings in 30-minute slots.`,
        outcome: "ask_back",
      };
    }
    if (!parsedTime) {
      const open = await freeSlots(db, role, date);
      await persistState({ ...state, service, date });
      if (open.length === 0) {
        const alts = await alternatives(db, role, date, "09:00");
        await persistState({ service, date, offered: alts });
        return {
          reply: `${fmtDate(date)} is fully booked on the ${role.name} desk. The closest open slots are: ${alts
            .map((s, i) => `${i + 1}) ${slotLabel(s.date, s.time)}`)
            .join("; ")}. Reply with a number to book.`,
          outcome: "alternatives",
        };
      }
      return {
        reply: `Open times for the ${service} on ${fmtDate(date)}: ${open
          .slice(0, 6)
          .map((t) => fmtTime(t))
          .join(", ")}${open.length > 6 ? ", and more" : ""}. Which time works?`,
        outcome: "ask_back",
      };
    }
    // All three known — check before book, with a race re-check inside create.
    if (await isSlotFree(db, role, date, parsedTime)) {
      const booking = await createBooking(db, {
        role,
        serviceName: service,
        contactName: parsedName ?? conv.contactName,
        contactHandle: conv.contactHandle,
        date,
        time: parsedTime,
        conversationId: conv.id,
      });
      await persistState({});
      const facts = `${service} with the ${role.name}, ${slotLabel(date, parsedTime)}, reference ${booking.reference}. ${reminderPhrase(role, date, parsedTime)}`;
      return {
        reply: await phrase(
          ctx,
          facts,
          `Booked — ${service} with the ${role.name} on ${slotLabel(date, parsedTime)}. Your reference is ${booking.reference} — keep it for cancelling or rescheduling. ${reminderPhrase(role, date, parsedTime)}`,
        ),
        outcome: "booked",
        bookingReference: booking.reference,
      };
    }
    const alts = await alternatives(db, role, date, parsedTime);
    await persistState({ service, date, offered: alts });
    return {
      reply: `${slotLabel(date, parsedTime)} isn't available on the ${role.name} desk. The three closest alternatives: ${alts
        .map((s, i) => `${i + 1}) ${slotLabel(s.date, s.time)}`)
        .join("; ")}. Reply with a number and I'll book it straight away.`,
      outcome: "alternatives",
    };
  }

  // FAQ — keyword-scored, with a confidence threshold. Below it, hand off
  // rather than invent an answer.
  const faqLate = await faqAnswer();
  if (faqLate) {
    return { reply: faqLate.answer, outcome: "faq" };
  }

  // A real question we can't answer confidently → human.
  if (text.includes("?") || lower.split(/\s+/).length >= 4) {
    await db.insert(schema.handoffs).values({
      conversationId: conv.id,
      roleSlug: role.slug,
      reason: "Question below the FAQ confidence threshold",
    });
    await setStatus("handed_off");
    return {
      reply:
        "I don't want to guess at that one — I've passed your question, with this conversation, to the WhoVisions team and a person will answer you here.",
      outcome: "handoff",
    };
  }

  return {
    reply: `${role.disclosure} I look after the ${role.name} desk — I can book ${roleServices
      .map((s) => s.name)
      .join(", ")}, answer questions, log a callback, or hand you to a human (type 0). What do you need?`,
    outcome: "greeting",
  };
}

async function loadRoleFaqs(db: Db, roleSlug: string) {
  const own = await db
    .select()
    .from(schema.faqs)
    .where(eq(schema.faqs.roleSlug, roleSlug));
  const general = await db.select().from(schema.faqs);
  const seen = new Set<number>();
  const out: typeof general = [];
  for (const f of [...own, ...general]) {
    if (f.roleSlug !== null && f.roleSlug !== roleSlug) continue;
    if (seen.has(f.id)) continue;
    seen.add(f.id);
    out.push(f);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Shared shapes & discovery assembly
// ---------------------------------------------------------------------------

const slotShape = z.object({ date: z.string(), time: z.string(), label: z.string() });

function hoursSummary(role: Role): string {
  const hours = JSON.parse(role.hoursJson) as Record<string, string[][]>;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const label = (i: number) => {
    const ranges = hours[String(i)] ?? [];
    if (ranges.length === 0) return "closed";
    return ranges
      .map(([s, e]) => `${fmtTime(s ?? "09:00")}–${fmtTime(e ?? "17:00")}`)
      .join(", ");
  };
  const parts: string[] = [];
  let runStart = 0;
  for (let i = 1; i <= 7; i++) {
    if (i === 7 || label(i) !== label(runStart)) {
      const span =
        i - 1 === runStart
          ? days[runStart]
          : `${days[runStart]}–${days[i - 1]}`;
      parts.push(`${span} ${label(runStart)}`);
      runStart = i;
    }
  }
  return parts.join(" · ");
}

async function dueReminders(db: Db, roles: Role[]) {
  const now = new Date();
  const upcoming = await db
    .select()
    .from(schema.bookings)
    .where(eq(schema.bookings.status, "confirmed"));
  const out: Array<{
    bookingId: number;
    reference: string;
    roleSlug: string;
    roleName: string;
    serviceName: string;
    contactName: string;
    contactHandle: string;
    date: string;
    startTime: string;
    label: string;
  }> = [];
  for (const b of upcoming) {
    if (b.reminderSent === 1) continue;
    const role = roles.find((r) => r.slug === b.roleSlug);
    if (!role) continue;
    const start = zonedTimeToUtc(b.date, b.startTime, role.timezone);
    const remindAt = new Date(start.getTime() - role.reminderHoursBefore * 3600_000);
    if (remindAt <= now && start > now) {
      out.push({
        bookingId: b.id,
        reference: b.reference,
        roleSlug: b.roleSlug,
        roleName: role.name,
        serviceName: b.serviceName,
        contactName: b.contactName,
        contactHandle: b.contactHandle,
        date: b.date,
        startTime: b.startTime,
        label: slotLabel(b.date, b.startTime),
      });
    }
  }
  out.sort((a, b) => (a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date)));
  return out;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export const Actions = {
  discover: defineAction({
    description:
      "Runtime discovery: assembles the live front desk — the four WhoVisions role channels with services, hours, next open slots and workload, the Google Voice phone channel, and due reminders.",
    request: z.object({}),
    response: z.object({
      generatedAt: z.string(),
      roles: z.array(
        z.object({
          slug: z.string(),
          name: z.string(),
          tagline: z.string(),
          timezone: z.string(),
          slotMinutes: z.number(),
          reminderHoursBefore: z.number(),
          hoursSummary: z.string(),
          services: z.array(z.string()),
          openConversations: z.number(),
          pendingHandoffs: z.number(),
          bookingsToday: z.number(),
          nextOpenSlots: z.array(slotShape),
        }),
      ),
      phone: z.object({
        provider: z.string(),
        account: z.string(),
        number: z.string().nullable(),
        note: z.string(),
        intakes: z.number(),
        openPhoneConversations: z.number(),
      }),
      totals: z.object({
        openConversations: z.number(),
        pendingHandoffs: z.number(),
        upcomingBookings: z.number(),
        dueReminders: z.number(),
        newLeads: z.number(),
      }),
      dueReminders: z.array(
        z.object({
          bookingId: z.number(),
          reference: z.string(),
          roleSlug: z.string(),
          roleName: z.string(),
          serviceName: z.string(),
          contactName: z.string(),
          contactHandle: z.string(),
          date: z.string(),
          startTime: z.string(),
          label: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const roles = await db
        .select()
        .from(schema.roles)
        .orderBy(asc(schema.roles.sortOrder));
      const allConvs = await db.select().from(schema.conversations);
      const allHandoffs = await db
        .select()
        .from(schema.handoffs)
        .where(eq(schema.handoffs.status, "pending"));
      const allBookings = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.status, "confirmed"));
      const allLeads = await db
        .select()
        .from(schema.leads)
        .where(eq(schema.leads.status, "new"));
      const intakes = await db.select({ id: schema.voiceIntakes.id }).from(schema.voiceIntakes);
      const numberRow = await db
        .select()
        .from(schema.channelConfig)
        .where(eq(schema.channelConfig.key, "voice_number"));

      const roleViews = [];
      for (const role of roles) {
        const services = await db
          .select()
          .from(schema.services)
          .where(eq(schema.services.roleSlug, role.slug))
          .orderBy(asc(schema.services.sortOrder));
        const today = roleNow(role.timezone).date;
        const next = await nextOpenSlots(db, role, 3);
        roleViews.push({
          slug: role.slug,
          name: role.name,
          tagline: role.tagline,
          timezone: role.timezone,
          slotMinutes: role.slotMinutes,
          reminderHoursBefore: role.reminderHoursBefore,
          hoursSummary: hoursSummary(role),
          services: services.map((s) => s.name),
          openConversations: allConvs.filter(
            (c) => c.roleSlug === role.slug && c.status === "open",
          ).length,
          pendingHandoffs: allHandoffs.filter((h) => h.roleSlug === role.slug).length,
          bookingsToday: allBookings.filter(
            (b) => b.roleSlug === role.slug && b.date === today,
          ).length,
          nextOpenSlots: next.map((s) => ({ ...s, label: slotLabel(s.date, s.time) })),
        });
      }
      const reminders = await dueReminders(db, roles);
      const todayEt = roleNow("America/New_York").date;
      return {
        generatedAt: new Date().toISOString(),
        roles: roleViews,
        phone: {
          provider: "Google Voice",
          account: VOICE_ACCOUNT,
          number: numberRow[0]?.value ?? null,
          note: "Voicemail transcripts arrive as Gmail notifications from Google Voice. Automatic intake searches the Gmail accounts connected to Muse; davemeralus@gmail.com is not connected yet, so connect it or forward voicemails to a connected mailbox. Pasting a transcript below works either way.",
          intakes: intakes.length,
          openPhoneConversations: allConvs.filter(
            (c) => c.channel === "phone" && c.status === "open",
          ).length,
        },
        totals: {
          openConversations: allConvs.filter((c) => c.status === "open").length,
          pendingHandoffs: allHandoffs.length,
          upcomingBookings: allBookings.filter((b) => b.date >= todayEt).length,
          dueReminders: reminders.length,
          newLeads: allLeads.length,
        },
        dueReminders: reminders,
      };
    },
  }),

  listConversations: defineAction({
    description: "Lists conversations, optionally filtered to one role channel, newest activity first.",
    request: z.object({ roleSlug: z.string().optional() }),
    response: z.object({
      conversations: z.array(
        z.object({
          id: z.number(),
          roleSlug: z.string(),
          channel: z.string(),
          contactName: z.string(),
          contactHandle: z.string(),
          status: z.string(),
          updatedAt: z.string(),
          lastMessage: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const rows = args.roleSlug
        ? await db
            .select()
            .from(schema.conversations)
            .where(eq(schema.conversations.roleSlug, args.roleSlug))
            .orderBy(desc(schema.conversations.updatedAt))
        : await db
            .select()
            .from(schema.conversations)
            .orderBy(desc(schema.conversations.updatedAt));
      const out = [];
      for (const c of rows.slice(0, 60)) {
        const msgs = await db
          .select()
          .from(schema.messages)
          .where(eq(schema.messages.conversationId, c.id))
          .orderBy(desc(schema.messages.id))
          .limit(1);
        out.push({
          id: c.id,
          roleSlug: c.roleSlug,
          channel: c.channel,
          contactName: c.contactName,
          contactHandle: c.contactHandle,
          status: c.status,
          updatedAt: c.updatedAt.toISOString(),
          lastMessage: (msgs[0]?.body ?? "").slice(0, 140),
        });
      }
      return { conversations: out };
    },
  }),

  getConversation: defineAction({
    description: "Returns one conversation with its full message thread and any bookings made in it.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({
      conversation: z.object({
        id: z.number(),
        roleSlug: z.string(),
        channel: z.string(),
        contactName: z.string(),
        contactHandle: z.string(),
        status: z.string(),
        createdAt: z.string(),
      }),
      messages: z.array(
        z.object({
          id: z.number(),
          sender: z.string(),
          body: z.string(),
          createdAt: z.string(),
        }),
      ),
      bookings: z.array(
        z.object({
          id: z.number(),
          reference: z.string(),
          serviceName: z.string(),
          date: z.string(),
          startTime: z.string(),
          status: z.string(),
          label: z.string(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const conv = (
        await db
          .select()
          .from(schema.conversations)
          .where(eq(schema.conversations.id, args.id))
      )[0];
      if (!conv) throw new Error("Conversation not found.");
      const msgs = await db
        .select()
        .from(schema.messages)
        .where(eq(schema.messages.conversationId, conv.id))
        .orderBy(asc(schema.messages.id));
      const bks = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.conversationId, conv.id))
        .orderBy(desc(schema.bookings.id));
      return {
        conversation: {
          id: conv.id,
          roleSlug: conv.roleSlug,
          channel: conv.channel,
          contactName: conv.contactName,
          contactHandle: conv.contactHandle,
          status: conv.status,
          createdAt: conv.createdAt.toISOString(),
        },
        messages: msgs.map((m) => ({
          id: m.id,
          sender: m.sender,
          body: m.body,
          createdAt: m.createdAt.toISOString(),
        })),
        bookings: bks.map((b) => ({
          id: b.id,
          reference: b.reference,
          serviceName: b.serviceName,
          date: b.date,
          startTime: b.startTime,
          status: b.status,
          label: slotLabel(b.date, b.startTime),
        })),
      };
    },
  }),

  startConversation: defineAction({
    description: "Opens a new conversation on a role channel and posts the receptionist's disclosure greeting.",
    request: z.object({
      roleSlug: z.string().min(1),
      contactName: z.string().trim().min(1).max(80),
      contactHandle: z.string().trim().min(1).max(120),
    }),
    response: z.object({ id: z.number(), greeting: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const role = (
        await db.select().from(schema.roles).where(eq(schema.roles.slug, args.roleSlug))
      )[0];
      if (!role) throw new Error("Unknown role channel.");
      const inserted = await db
        .insert(schema.conversations)
        .values({
          roleSlug: role.slug,
          channel: "space",
          contactName: args.contactName,
          contactHandle: args.contactHandle,
        })
        .returning({ id: schema.conversations.id });
      const conv = inserted[0];
      if (!conv) throw new Error("Could not open the conversation.");
      const services = await db
        .select()
        .from(schema.services)
        .where(eq(schema.services.roleSlug, role.slug))
        .orderBy(asc(schema.services.sortOrder));
      const greeting = `${role.disclosure} I look after the ${role.name} desk — I can book ${services
        .map((s) => s.name)
        .join(", ")}, answer questions, log a callback, or hand you to a human (type 0). What do you need?`;
      await db.insert(schema.messages).values({
        conversationId: conv.id,
        sender: "receptionist",
        body: greeting,
      });
      ctx.invalidateQueries();
      return { id: conv.id, greeting };
    },
  }),

  sendMessage: defineAction({
    description:
      "Sends a visitor message into a conversation; the deterministic brain replies, books, offers alternatives, or hands off.",
    request: z.object({
      conversationId: z.number().int().positive(),
      body: z.string().trim().min(1).max(2000),
    }),
    response: z.object({
      reply: z.string().nullable(),
      outcome: z.string(),
      bookingReference: z.string().nullable(),
      status: z.string(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const conv = (
        await db
          .select()
          .from(schema.conversations)
          .where(eq(schema.conversations.id, args.conversationId))
      )[0];
      if (!conv) throw new Error("Conversation not found.");
      const role = (
        await db.select().from(schema.roles).where(eq(schema.roles.slug, conv.roleSlug))
      )[0];
      if (!role) throw new Error("Role channel not found.");
      await db.insert(schema.messages).values({
        conversationId: conv.id,
        sender: "visitor",
        body: args.body,
      });
      const result = await runBrain(ctx, db, conv, role, args.body);
      if (result.reply) {
        await db.insert(schema.messages).values({
          conversationId: conv.id,
          sender: "receptionist",
          body: result.reply,
        });
      }
      await db
        .update(schema.conversations)
        .set({ updatedAt: new Date() })
        .where(eq(schema.conversations.id, conv.id));
      const fresh = (
        await db
          .select()
          .from(schema.conversations)
          .where(eq(schema.conversations.id, conv.id))
      )[0];
      ctx.invalidateQueries();
      return {
        reply: result.reply,
        outcome: result.outcome,
        bookingReference: result.bookingReference ?? null,
        status: fresh?.status ?? conv.status,
      };
    },
  }),

  sendHumanReply: defineAction({
    description: "Posts a reply from a human on the team into a (usually handed-off) conversation.",
    request: z.object({
      conversationId: z.number().int().positive(),
      body: z.string().trim().min(1).max(2000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const conv = (
        await db
          .select()
          .from(schema.conversations)
          .where(eq(schema.conversations.id, args.conversationId))
      )[0];
      if (!conv) throw new Error("Conversation not found.");
      await db.insert(schema.messages).values({
        conversationId: conv.id,
        sender: "human",
        body: args.body,
      });
      await db
        .update(schema.conversations)
        .set({ updatedAt: new Date() })
        .where(eq(schema.conversations.id, conv.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resolveHandoff: defineAction({
    description: "Marks a handoff resolved and returns the conversation to the receptionist.",
    request: z.object({ handoffId: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const h = (
        await db.select().from(schema.handoffs).where(eq(schema.handoffs.id, args.handoffId))
      )[0];
      if (!h) throw new Error("Handoff not found.");
      await db
        .update(schema.handoffs)
        .set({ status: "resolved", resolvedAt: new Date() })
        .where(eq(schema.handoffs.id, h.id));
      await db
        .update(schema.conversations)
        .set({ status: "open", updatedAt: new Date() })
        .where(
          and(
            eq(schema.conversations.id, h.conversationId),
            eq(schema.conversations.status, "handed_off"),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listHandoffs: defineAction({
    description: "Lists pending human handoffs across all role channels.",
    request: z.object({}),
    response: z.object({
      handoffs: z.array(
        z.object({
          id: z.number(),
          conversationId: z.number(),
          roleSlug: z.string(),
          contactName: z.string(),
          reason: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const rows = await db
        .select()
        .from(schema.handoffs)
        .where(eq(schema.handoffs.status, "pending"))
        .orderBy(desc(schema.handoffs.id));
      const out = [];
      for (const h of rows) {
        const conv = (
          await db
            .select()
            .from(schema.conversations)
            .where(eq(schema.conversations.id, h.conversationId))
        )[0];
        out.push({
          id: h.id,
          conversationId: h.conversationId,
          roleSlug: h.roleSlug,
          contactName: conv?.contactName ?? "Unknown",
          reason: h.reason,
          createdAt: h.createdAt.toISOString(),
        });
      }
      return { handoffs: out };
    },
  }),

  listBookings: defineAction({
    description: "Lists bookings — upcoming confirmed first, then recent cancellations.",
    request: z.object({ roleSlug: z.string().optional() }),
    response: z.object({
      bookings: z.array(
        z.object({
          id: z.number(),
          reference: z.string(),
          roleSlug: z.string(),
          roleName: z.string(),
          serviceName: z.string(),
          contactName: z.string(),
          contactHandle: z.string(),
          date: z.string(),
          startTime: z.string(),
          endTime: z.string(),
          status: z.string(),
          label: z.string(),
          conversationId: z.number().nullable(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const roles = await db.select().from(schema.roles);
      const rows = args.roleSlug
        ? await db
            .select()
            .from(schema.bookings)
            .where(eq(schema.bookings.roleSlug, args.roleSlug))
            .orderBy(desc(schema.bookings.date), desc(schema.bookings.startTime))
        : await db
            .select()
            .from(schema.bookings)
            .orderBy(desc(schema.bookings.date), desc(schema.bookings.startTime));
      const today = roleNow("America/New_York").date;
      const mapped = rows.map((b) => ({
        id: b.id,
        reference: b.reference,
        roleSlug: b.roleSlug,
        roleName: roles.find((r) => r.slug === b.roleSlug)?.name ?? b.roleSlug,
        serviceName: b.serviceName,
        contactName: b.contactName,
        contactHandle: b.contactHandle,
        date: b.date,
        startTime: b.startTime,
        endTime: b.endTime,
        status: b.status,
        label: slotLabel(b.date, b.startTime),
        conversationId: b.conversationId ?? null,
      }));
      const upcoming = mapped
        .filter((b) => b.status === "confirmed" && b.date >= today)
        .sort((a, b) =>
          a.date === b.date
            ? a.startTime.localeCompare(b.startTime)
            : a.date.localeCompare(b.date),
        );
      const rest = mapped.filter((b) => !(b.status === "confirmed" && b.date >= today));
      return { bookings: [...upcoming, ...rest].slice(0, 80) };
    },
  }),

  cancelBooking: defineAction({
    description: "Cancels a confirmed booking by its OMNI reference.",
    request: z.object({ reference: z.string().trim().min(1).max(20) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const b = (
        await db
          .select()
          .from(schema.bookings)
          .where(eq(schema.bookings.reference, args.reference.toUpperCase()))
      )[0];
      if (!b) throw new Error("No booking with that reference.");
      if (b.status !== "confirmed") throw new Error("That booking is already cancelled.");
      await db
        .update(schema.bookings)
        .set({ status: "cancelled" })
        .where(eq(schema.bookings.id, b.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  rescheduleBooking: defineAction({
    description:
      "Moves a booking to a new date/time with the same check-before-book rule; returns the 3 closest alternatives when the requested slot is taken.",
    request: z.object({
      reference: z.string().trim().min(1).max(20),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z.string().regex(/^\d{2}:\d{2}$/),
    }),
    response: z.object({
      ok: z.boolean(),
      label: z.string().nullable(),
      alternatives: z.array(slotShape),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const b = (
        await db
          .select()
          .from(schema.bookings)
          .where(eq(schema.bookings.reference, args.reference.toUpperCase()))
      )[0];
      if (!b) throw new Error("No booking with that reference.");
      if (b.status !== "confirmed") throw new Error("That booking is cancelled.");
      const role = (
        await db.select().from(schema.roles).where(eq(schema.roles.slug, b.roleSlug))
      )[0];
      if (!role) throw new Error("Role channel not found.");
      const sameSlot = b.date === args.date && b.startTime === args.time;
      if (sameSlot || (await isSlotFree(db, role, args.date, args.time))) {
        await db
          .update(schema.bookings)
          .set({
            date: args.date,
            startTime: args.time,
            endTime: timeOf(minutesOf(args.time) + role.slotMinutes),
            reminderSent: 0,
          })
          .where(eq(schema.bookings.id, b.id));
        ctx.invalidateQueries();
        return { ok: true, label: slotLabel(args.date, args.time), alternatives: [] };
      }
      const alts = await alternatives(db, role, args.date, args.time);
      return {
        ok: false,
        label: null,
        alternatives: alts.map((s) => ({ ...s, label: slotLabel(s.date, s.time) })),
      };
    },
  }),

  markReminderSent: defineAction({
    description: "Marks a booking's pre-appointment reminder as sent.",
    request: z.object({ bookingId: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.bookings)
        .set({ reminderSent: 1 })
        .where(eq(schema.bookings.id, args.bookingId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listLeads: defineAction({
    description: "Lists captured leads (callbacks and voicemail follow-ups) across role channels.",
    request: z.object({}),
    response: z.object({
      leads: z.array(
        z.object({
          id: z.number(),
          roleSlug: z.string(),
          contactName: z.string(),
          contactHandle: z.string(),
          summary: z.string(),
          status: z.string(),
          conversationId: z.number().nullable(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const rows = await db
        .select()
        .from(schema.leads)
        .orderBy(desc(schema.leads.id))
        .limit(60);
      return {
        leads: rows.map((l) => ({
          id: l.id,
          roleSlug: l.roleSlug,
          contactName: l.contactName,
          contactHandle: l.contactHandle,
          summary: l.summary,
          status: l.status,
          conversationId: l.conversationId ?? null,
          createdAt: l.createdAt.toISOString(),
        })),
      };
    },
  }),

  updateLeadStatus: defineAction({
    description: "Updates a lead's status (new, contacted, closed).",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["new", "contacted", "closed"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.leads)
        .set({ status: args.status })
        .where(eq(schema.leads.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveVoiceIntake: defineAction({
    description:
      "Saves one Google Voice voicemail/call transcript: routes it to a WhoVisions role by content, opens a phone conversation, and runs the same booking brain as typed chat. Dedupes on the Gmail message id.",
    request: z.object({
      callerName: z.string().trim().min(1).max(80),
      callerPhone: z.string().trim().min(1).max(40),
      transcript: z.string().trim().min(1).max(4000),
      receivedAt: z.string().optional(),
      gmailMessageId: z.string().max(120).optional(),
      source: z.enum(["gmail", "manual"]).default("manual"),
    }),
    response: z.object({
      duplicate: z.boolean(),
      conversationId: z.number().nullable(),
      roleSlug: z.string().nullable(),
      outcome: z.string().nullable(),
      reply: z.string().nullable(),
      bookingReference: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      if (args.gmailMessageId) {
        const prior = (
          await db
            .select()
            .from(schema.voiceIntakes)
            .where(eq(schema.voiceIntakes.gmailMessageId, args.gmailMessageId))
        )[0];
        if (prior) {
          return {
            duplicate: true,
            conversationId: prior.conversationId ?? null,
            roleSlug: null,
            outcome: null,
            reply: null,
            bookingReference: null,
          };
        }
      }
      // Route the call to a role by what the caller actually said.
      const lower = args.transcript.toLowerCase();
      const route = (slug: string, words: string[]) =>
        words.some((w) => lower.includes(w)) ? slug : null;
      const roleSlug =
        route("model", ["kaedra", "model", "campaign", "brand appearance"]) ??
        route("videographer", ["video", "film", "reel", "walkthrough", "promo"]) ??
        route("photographer", ["photo", "shoot", "portrait", "headshot", "pictures"]) ??
        "manager";
      const role = (
        await db.select().from(schema.roles).where(eq(schema.roles.slug, roleSlug))
      )[0];
      if (!role) throw new Error("Role channel not found.");
      const inserted = await db
        .insert(schema.conversations)
        .values({
          roleSlug: role.slug,
          channel: "phone",
          contactName: args.callerName,
          contactHandle: args.callerPhone,
        })
        .returning({ id: schema.conversations.id });
      const convRow = inserted[0];
      if (!convRow) throw new Error("Could not open the phone conversation.");
      const conv = (
        await db
          .select()
          .from(schema.conversations)
          .where(eq(schema.conversations.id, convRow.id))
      )[0];
      if (!conv) throw new Error("Phone conversation vanished.");
      await db.insert(schema.messages).values({
        conversationId: conv.id,
        sender: "visitor",
        body: args.transcript,
      });
      const result = await runBrain(ctx, db, conv, role, args.transcript);
      if (result.reply) {
        await db.insert(schema.messages).values({
          conversationId: conv.id,
          sender: "receptionist",
          body: result.reply,
        });
      }
      // A voicemail that didn't end in a booking is a callback lead.
      if (result.outcome !== "booked" && result.outcome !== "lead" && result.outcome !== "handoff") {
        await db.insert(schema.leads).values({
          roleSlug: role.slug,
          contactName: args.callerName,
          contactHandle: args.callerPhone,
          summary: `Google Voice voicemail for the ${role.name} desk — follow up with the caller. Transcript: "${args.transcript.slice(0, 240)}"`,
          conversationId: conv.id,
        });
      }
      await db.insert(schema.voiceIntakes).values({
        gmailMessageId: args.gmailMessageId ?? null,
        callerName: args.callerName,
        callerPhone: args.callerPhone,
        transcript: args.transcript,
        receivedAt: args.receivedAt ? new Date(args.receivedAt) : new Date(),
        conversationId: conv.id,
      });
      ctx.invalidateQueries();
      return {
        duplicate: false,
        conversationId: conv.id,
        roleSlug: role.slug,
        outcome: result.outcome,
        reply: result.reply,
        bookingReference: result.bookingReference ?? null,
      };
    },
  }),

  refreshVoiceIntake: defineAction({
    description:
      "Starts a background task that searches the connected Gmail accounts for Google Voice voicemail notifications and feeds each new transcript into saveVoiceIntake.",
    request: z.object({}),
    response: z.object({ started: z.boolean(), note: z.string() }),
    async handler(ctx) {
      await ctx.agent.spawnTask(
        [
          "You are refreshing the Omni-Receptionist Google Voice phone channel.",
          "",
          `The Google Voice account is ${VOICE_ACCOUNT}. Voicemail notifications from Google Voice arrive in Gmail from voice-noreply@google.com with subjects like "New voicemail from ...".`,
          "",
          "Steps:",
          "1. Read the Gmail connector doc at /opt/hatch/connectors/gmail/CONNECTOR.md and run `hatch_gws_cli gmail accounts` to list connected accounts.",
          "2. For EACH connected account, search: hatch_gws_cli gmail +triage --account <account_id> --query 'from:voice-noreply@google.com' --max 20 --format json",
          "3. For each message found, read it in full (+read --id <id> --format json) and extract: the Gmail message id, the caller's name and phone number (from the subject/body), the voicemail transcript text in the body, and the message date.",
          "4. For every message that contains an actual transcript, call this Space's saveVoiceIntake action with callerName, callerPhone, transcript, receivedAt (ISO), gmailMessageId (the Gmail message id), and source \"gmail\". saveVoiceIntake dedupes on gmailMessageId, so re-saving an old message is harmless.",
          "5. Do not invent transcripts, names, or numbers. If no Google Voice messages exist in any connected account, save nothing and finish quietly.",
          "",
          "Note: davemeralus@gmail.com may not be a connected account yet — search whatever accounts ARE connected; voicemails forwarded there still count.",
        ].join("\n"),
        { expectsAction: "saveVoiceIntake" },
      );
      return {
        started: true,
        note: "Checking the connected Gmail accounts for Google Voice voicemail transcripts. New intakes appear on the board when they land.",
      };
    },
  }),

  updateVoiceNumber: defineAction({
    description: "Records the Google Voice number for the phone channel (shown in discovery).",
    request: z.object({ number: z.string().trim().min(3).max(40) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.channelConfig)
        .values({ key: "voice_number", value: args.number })
        .onConflictDoUpdate({
          target: schema.channelConfig.key,
          set: { value: args.number },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  updateRole: defineAction({
    description: "Edits a role channel's tagline, slot length, or reminder lead time.",
    request: z.object({
      slug: z.string().min(1),
      tagline: z.string().trim().min(1).max(160).optional(),
      slotMinutes: z.number().int().min(10).max(240).optional(),
      reminderHoursBefore: z.number().int().min(1).max(168).optional(),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const set: Partial<{ tagline: string; slotMinutes: number; reminderHoursBefore: number }> = {};
      if (args.tagline !== undefined) set.tagline = args.tagline;
      if (args.slotMinutes !== undefined) set.slotMinutes = args.slotMinutes;
      if (args.reminderHoursBefore !== undefined) set.reminderHoursBefore = args.reminderHoursBefore;
      if (Object.keys(set).length > 0) {
        await db.update(schema.roles).set(set).where(eq(schema.roles.slug, args.slug));
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addService: defineAction({
    description: "Adds a bookable service to a role channel.",
    request: z.object({
      roleSlug: z.string().min(1),
      name: z.string().trim().min(1).max(80),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.services)
        .where(eq(schema.services.roleSlug, args.roleSlug));
      await db.insert(schema.services).values({
        roleSlug: args.roleSlug,
        name: args.name,
        sortOrder: existing.length,
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  removeService: defineAction({
    description: "Removes a service from a role channel by name.",
    request: z.object({
      roleSlug: z.string().min(1),
      name: z.string().min(1),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.services)
        .where(
          and(
            eq(schema.services.roleSlug, args.roleSlug),
            eq(schema.services.name, args.name),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listFaqs: defineAction({
    description: "Lists the FAQ entries the receptionist can answer from, for one role plus the general set.",
    request: z.object({ roleSlug: z.string().optional() }),
    response: z.object({
      faqs: z.array(
        z.object({
          id: z.number(),
          roleSlug: z.string().nullable(),
          question: z.string(),
          answer: z.string(),
          keywords: z.array(z.string()),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureSeeded(db);
      const rows = args.roleSlug
        ? await loadRoleFaqs(db, args.roleSlug)
        : await db.select().from(schema.faqs).orderBy(asc(schema.faqs.id));
      return {
        faqs: rows.map((f) => ({
          id: f.id,
          roleSlug: f.roleSlug ?? null,
          question: f.question,
          answer: f.answer,
          keywords: JSON.parse(f.keywordsJson) as string[],
        })),
      };
    },
  }),

  addFaq: defineAction({
    description: "Adds an FAQ entry the receptionist can answer from (optionally scoped to one role).",
    request: z.object({
      roleSlug: z.string().nullable().optional(),
      question: z.string().trim().min(1).max(200),
      answer: z.string().trim().min(1).max(1000),
      keywords: z.array(z.string().trim().min(1).max(40)).min(1).max(10),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.faqs).values({
        roleSlug: args.roleSlug ?? null,
        question: args.question,
        answer: args.answer,
        keywordsJson: JSON.stringify(args.keywords),
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  removeFaq: defineAction({
    description: "Removes an FAQ entry by id.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.faqs).where(eq(schema.faqs.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;

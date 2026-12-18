import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const MODEL_KEYS = ["kaedra", "ember", "versai", "curlymix", "myxed-nyx"] as const;

export const Actions = {
  getState: defineAction({
    description:
      "Returns the saved shortlist model keys and how many booking inquiries have been received.",
    request: z.object({}),
    response: z.object({
      shortlist: z.array(z.string()),
      inquiryCount: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const picks = await db.select().from(schema.shortlist);
      const rows = await db.select({ id: schema.inquiries.id }).from(schema.inquiries);
      return {
        shortlist: picks.map((p) => p.modelKey),
        inquiryCount: rows.length,
      };
    },
  }),

  toggleShortlist: defineAction({
    description: "Adds a model to the shortlist, or removes her if she is already shortlisted.",
    request: z.object({ modelKey: z.enum(MODEL_KEYS) }),
    response: z.object({ shortlist: z.array(z.string()) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.shortlist)
        .where(eq(schema.shortlist.modelKey, args.modelKey));
      if (existing.length > 0) {
        await db.delete(schema.shortlist).where(eq(schema.shortlist.modelKey, args.modelKey));
      } else {
        await db.insert(schema.shortlist).values({ modelKey: args.modelKey });
      }
      const picks = await db.select().from(schema.shortlist);
      ctx.invalidateQueries();
      return { shortlist: picks.map((p) => p.modelKey) };
    },
  }),

  submitInquiry: defineAction({
    description:
      "Saves a casting call, custom identity, swim or lingerie quote, or project inquiry with contact details and the production scope for Who Visions to follow up.",
    request: z.object({
      name: z.string().trim().min(1, "Add your name.").max(120),
      email: z.string().trim().email("Add a valid email.").max(200),
      interest: z.string().trim().min(1).max(160),
      message: z.string().trim().min(1, "Tell us about the project.").max(2000),
      bookingType: z
        .enum(["casting-call", "custom-identity", "swim-lingerie-quote", "project"])
        .default("project"),
      garment: z.string().trim().max(160).default(""),
      preferredTime: z.string().trim().max(80).default(""),
      channels: z.string().trim().max(240).default(""),
      duration: z.string().trim().max(80).default(""),
      exclusivity: z.string().trim().max(80).default(""),
      styles: z.number().int().min(0).max(200).default(0),
      colors: z.number().int().min(0).max(60).default(0),
      views: z.string().trim().max(240).default(""),
      launchDate: z.string().trim().max(20).default(""),
      productionMode: z.string().trim().max(40).default(""),
      presentation: z.string().trim().max(40).default(""),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [inserted] = await db
        .insert(schema.inquiries)
        .values({
          name: args.name,
          email: args.email,
          interest: args.interest,
          message: args.message,
          bookingType: args.bookingType,
          garment: args.garment,
          preferredTime: args.preferredTime,
          channels: args.channels,
          duration: args.duration,
          exclusivity: args.exclusivity,
          styles: args.styles,
          colors: args.colors,
          views: args.views,
          launchDate: args.launchDate,
          productionMode: args.productionMode,
          presentation: args.presentation,
        })
        .returning({ id: schema.inquiries.id });
      if (!inserted) throw new Error("Inquiry could not be saved. Try again.");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

} satisfies ActionsModule;

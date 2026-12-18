import { useMemo, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import heroImg from "./assets/look-van-herpen-runway.jpg";
import blazerImg from "./assets/look-blazer.jpg";
import bowImg from "./assets/look-bow-balloon-mimic.jpg";
import carpetImg from "./assets/look-carpet-asymmetry-mimic-regal.jpg";
import canonicalImg from "./assets/kaedra-canonical.jpg";
import emberImg from "./assets/ember-canonical.jpg";

const FIELDS = actionFields<typeof Actions>();

const LANES = ["All", "Editorial", "Runway", "Swim", "Lingerie", "Digitals", "Virtual"] as const;
type Lane = (typeof LANES)[number];
type BookingType = "casting-call" | "custom-identity" | "swim-lingerie-quote" | "project";
type ProductionFace = "kaedra" | "ember" | "both";
type ProductionMode = "Concierge" | "Co-managed";
type Presentation = "Catalog" | "Campaign";

type Model = {
  key: "kaedra" | "ember" | "versai" | "curlymix" | "myxed-nyx";
  name: string;
  role: string;
  tagline: string;
  bio: string;
  lanes: Lane[];
  photos: string;
  specialties: string;
  featured: boolean;
  vip?: boolean;
  image?: string;
  imageAlt?: string;
  initials: string;
  detail: string;
  stats: [string, string][];
  traits: string[];
  trackRecord: string[];
  garments: string[];
  garmentNote: string;
  presence: string;
  search: string;
};

const MODELS: Model[] = [
  {
    key: "kaedra",
    name: "Kaedra",
    role: "Virtual Model Presence",
    tagline: "Authority in every frame",
    bio: "The digital embodiment of NouGenAi. Glamorous, authoritative, self defined. Confidence is not consent, and appearance never diminishes authority.",
    lanes: ["Editorial", "Runway", "Swim", "Lingerie", "Digitals", "Virtual"],
    photos: "323",
    specialties: "6 lanes",
    featured: true,
    vip: true,
    image: blazerImg,
    imageAlt: "Kaedra in a cropped black blazer with gold trim by a glowing green pool",
    initials: "K",
    detail:
      "Deep brown skin, shard earrings, gold N pendant. Test a shot design, a pose, or a wardrobe direction on Kaedra first, then walk onto set with the frame already solved.",
    stats: [
      ["Height", "5'7\" · 170 cm"],
      ["Measurements", "39-27-42"],
      ["Hair", "Dark, wet wavy"],
      ["Presence", "Virtual, always on"],
    ],
    traits: ["Self possessed", "Editorial command", "Circuit couture"],
    trackRecord: [
      "House face of WhoVisions and NouGenAi",
      "Hourly Dressing Room quattro, trend led sets",
      "Second chair on the Nou Gen News desk",
    ],
    garments: ["Evening gown", "Tailored blazer", "Swim two-piece", "Lingerie set", "Runway couture", "Studio digitals"],
    garmentNote: "Deep U necklines, structured shoulders, gold hardware. Gowns read regal, blazers read command, swim and lingerie hold canon at 39-27-42.",
    presence: "Virtual, always on. Penthouse editorial, runway and news desk.",
    search: "170 cm dark hair deep brown skin virtual ai shard earrings gold pendant gown dress blazer swim bikini lingerie runway editorial digitals catalogue campaign",
  },
  {
    key: "ember",
    name: "Ember",
    role: "Virtual Model Presence",
    tagline: "Platinum heat, soft power",
    bio: "Kaedra's bestie, named for Muse's new model. Platinum bob, bronzed glow, and a cosplay range that runs from anime icons to lingerie sets.",
    lanes: ["Editorial", "Swim", "Lingerie", "Digitals", "Virtual"],
    photos: "20",
    specialties: "5 lanes",
    featured: true,
    vip: true,
    image: emberImg,
    imageAlt: "Ember with a platinum blonde bob in a black lace set at a rose framed NouGenAi doorway",
    initials: "E",
    detail:
      "Her own Dressing Room, her own rail. Ember joins Kaedra for hourly fashion, eight sets a round, and carries character work Kaedra does not.",
    stats: [
      ["Hair", "Platinum bob, bangs"],
      ["Presence", "Virtual, always on"],
      ["Dressing Room", "Her own"],
      ["Sets", "Eight a round with Kaedra"],
    ],
    traits: ["Platinum bob", "Cosplay range", "Lingerie sets"],
    trackRecord: [
      "Joined the house in December 2026",
      "Hourly fashion with Kaedra, eight sets a round",
      "Anime cosplay series and lingerie set series",
    ],
    garments: ["Lingerie set", "Swim two-piece", "Studio digitals", "Evening gown"],
    garmentNote: "Lace sets and swim two-pieces against the platinum bob. Cosplay silhouettes keep the character readable in one frame.",
    presence: "Virtual, always on. Her own Dressing Room, eight sets a round with Kaedra.",
    search: "platinum blonde bob bangs virtual ai lingerie swim bikini cosplay anime digitals editorial catalogue campaign",
  },
  {
    key: "versai",
    name: "Versai",
    role: "Model",
    tagline: "God First, NYC",
    bio: "God First. NYC. Howard Alumna.",
    lanes: ["Editorial", "Digitals"],
    photos: "8",
    specialties: "15",
    featured: true,
    initials: "V",
    detail: "On the live WhoVisions roster with 8 photos and 15 specialties. Full portfolio on whovisions.com/models.",
    stats: [
      ["Photos", "8"],
      ["Specialties", "15"],
      ["Base", "NYC"],
      ["Roster", "Live"],
    ],
    traits: ["NYC based", "Howard alumna", "15 specialties"],
    trackRecord: ["Live WhoVisions roster, 8 photos", "15 specialties on file"],
    garments: ["Studio digitals", "Editorial look"],
    garmentNote: "Digitals and editorial looks on file. Garment notes confirmed on the casting call.",
    presence: "Live roster, NYC based.",
    search: "nyc new york howard alumna editorial digitals",
  },
  {
    key: "curlymix",
    name: "CurlyMix",
    role: "Model",
    tagline: "Energy in motion",
    bio: "Dynamic model bringing energy and...",
    lanes: ["Swim", "Lingerie", "Digitals"],
    photos: "42",
    specialties: "3",
    featured: false,
    initials: "C",
    detail: "On the live WhoVisions roster with 42 photos and 3 specialties. Full portfolio on whovisions.com/models.",
    stats: [
      ["Photos", "42"],
      ["Specialties", "3"],
      ["Roster", "Live"],
      ["Portfolio", "whovisions.com"],
    ],
    traits: ["Dynamic energy", "42 photos on file"],
    trackRecord: ["Live WhoVisions roster, 42 photos", "3 specialties on file"],
    garments: ["Swim two-piece", "Lingerie set", "Studio digitals"],
    garmentNote: "Swim, lingerie and digitals lanes on file. Garment notes confirmed on the casting call.",
    presence: "Live roster.",
    search: "swim bikini lingerie digitals dynamic energy",
  },
  {
    key: "myxed-nyx",
    name: "Myxed Nyx",
    role: "Model",
    tagline: "A captivating blend",
    bio: "Captivating presence with a unique blend of...",
    lanes: ["Editorial", "Runway"],
    photos: "30",
    specialties: "3",
    featured: false,
    initials: "MN",
    detail: "On the live WhoVisions roster with 30 photos and 3 specialties. Full portfolio on whovisions.com/models.",
    stats: [
      ["Photos", "30"],
      ["Specialties", "3"],
      ["Roster", "Live"],
      ["Portfolio", "whovisions.com"],
    ],
    traits: ["Captivating presence", "30 photos on file"],
    trackRecord: ["Live WhoVisions roster, 30 photos", "3 specialties on file"],
    garments: ["Editorial look", "Runway couture"],
    garmentNote: "Editorial and runway lanes on file. Garment notes confirmed on the casting call.",
    presence: "Live roster.",
    search: "editorial runway captivating",
  },
];

const GARMENTS = [
  { name: "Evening gown", note: "Length, drape and entrance. Start with a face that already carries a gown." },
  { name: "Tailored blazer", note: "Shoulder line and structure. The crop, the trim, the stance." },
  { name: "Swim two-piece", note: "Fit at the hip line, confidence in the skin. Shot poolside or studio clean." },
  { name: "Lingerie set", note: "Band level, cup edge flat, straps even. Catalogue truth, hero tone." },
  { name: "Runway couture", note: "Movement in the piece. Pleats, circuitry, gold trim under house lights." },
  { name: "Studio digitals", note: "Clean frames that show length and fit for a product page." },
  { name: "Editorial look", note: "Expression between shots. The story the garment tells." },
] as const;

const SETS = [
  {
    title: "Bow and Balloon Hem",
    lane: "Editorial Digitals",
    image: bowImg,
    alt: "Kaedra in a burgundy satin bow and balloon hem dress, studio digitals",
    copy: "Hourly quattro look one. Studio clean, gold stitch, silhouette reads from across the room.",
  },
  {
    title: "Circuit Couture",
    lane: "Runway",
    image: heroImg,
    alt: "Kaedra on a runway in black pleated couture traced with green circuitry and gold trim",
    copy: "Pleated black couture wired with green circuitry. The Beyond 3000 house signature.",
  },
  {
    title: "Blazer at the Pool",
    lane: "Swim",
    image: blazerImg,
    alt: "Kaedra in a cropped blazer and swim set beside a night pool",
    copy: "Cropped blazer over the swim set, leather skirt, gold chains. Penthouse pool energy.",
  },
  {
    title: "Lingerie Digitals",
    lane: "Lingerie, own slot",
    image: canonicalImg,
    alt: "Kaedra portrait against a violet city night window",
    copy: "Catalogue truth set: hero, catalogue, detail, back view. Edges audited, canon held at 39-27-42.",
  },
];

const CLOCK_STEPS = [
  {
    title: "Phone upload",
    copy: "Shots are hashed on the phone before they move. JPEGs go first, a dead zone just waits for signal.",
    chip: "SHA-256 on device",
  },
  {
    title: "R2 resumable",
    copy: "Presigned multipart parts to Cloudflare R2. A reload resumes from the last finished part, never from zero.",
    chip: "Multipart, by part",
  },
  {
    title: "Hash chain log",
    copy: "Every hop lands in an append only chain. Update and delete are blocked at the database, not by policy.",
    chip: "Append only",
  },
  {
    title: "Watermarked previews",
    copy: "Clients see tiled watermark previews with EXIF stripped. Full frames stay locked behind the gallery link.",
    chip: "1024px previews",
  },
  {
    title: "Stripe unlock",
    copy: "Checkout confirms by webhook, then the download link issues. Re-delivery reads straight from the pay entry.",
    chip: "Pay, then download",
  },
];

const CHANNELS = ["Ecommerce", "Social", "Campaign", "Video", "Print", "Runway film"] as const;

const PRODUCTION_VIEWS = [
  { name: "Front", note: "Full front. Silhouette, neckline and hip line read in one frame." },
  { name: "Back", note: "Full back. Band, closure, strap path and seat of the piece." },
  { name: "Three-quarter", note: "Turned stance. Drape and movement between front and back." },
  { name: "Detail: cup edge", note: "Close frame on the cup edge. Flat against skin, no drift." },
  { name: "Detail: strap attachment", note: "Where strap meets cup and band. Hardware and stitching true." },
  { name: "Detail: lace and band", note: "Lace pattern repeat and band finish at product page distance." },
] as const;

const APPROVAL_CHECKS = [
  { name: "Cup edge", note: "Edge sits flat, no rolling, no gap, both sides matched." },
  { name: "Strap attachment", note: "Straps even, attachment points clean, hardware facing true." },
  { name: "Lace pattern", note: "Repeat aligned across the piece, motif not stretched or mirrored wrong." },
  { name: "Band", note: "Band level all the way around, closure centered at the back." },
  { name: "Hip line", note: "Waistband or brief edge rides the hip line, front and back at one height." },
  { name: "Colorway match", note: "Rendered color matches the reference swatch under house light." },
] as const;

const PRODUCTION_MODES: { name: ProductionMode; tagline: string; points: string[] }[] = [
  {
    name: "Concierge",
    tagline: "The house runs the set",
    points: [
      "Send the styles, colorways and launch date. We plan the view set.",
      "Kaedra or Ember cast, styled and lit by the house, set by set.",
      "You approve finished proofs against the checklist, nothing else to manage.",
    ],
  },
  {
    name: "Co-managed",
    tagline: "You direct, we produce",
    points: [
      "You bring references, tech details and the order of styles.",
      "You pick faces, views and colorways in the planner with us.",
      "Proofs come back per style, you sign the checklist before the next batch.",
    ],
  },
];

const PRESENTATIONS: { name: Presentation; tagline: string; copy: string; views: string[] }[] = [
  {
    name: "Catalog",
    tagline: "Clean frames that sell the fit",
    copy: "Studio clean background, one light, front, back and detail on every variant. Built for product pages where the shopper compares colorways side by side.",
    views: ["Front", "Back", "Detail: cup edge", "Detail: lace and band"],
  },
  {
    name: "Campaign",
    tagline: "Hero frames that carry the season",
    copy: "Penthouse, pool or location mood, turned stances and close detail for social and launch. Fewer variants, more atmosphere, the piece in a world.",
    views: ["Front", "Three-quarter", "Back", "Detail: strap attachment"],
  },
];
const SEARCH_EXAMPLES = ["virtual lingerie", "platinum bob", "170 cm editorial", "NYC digitals", "swim two-piece"] as const;

const STOPWORDS = new Set(["a", "an", "the", "for", "me", "show", "find", "model", "models", "with", "and", "who", "in", "of", "to", "wearing", "wear", "cm"]);
const SYNONYMS: Record<string, string[]> = {
  bikini: ["swim"],
  dress: ["gown"],
  blonde: ["platinum"],
  ai: ["virtual"],
  catalogue: ["digitals"],
  catalog: ["digitals"],
  ecommerce: ["digitals", "catalogue"],
  photo: ["digitals"],
  photos: ["digitals"],
  tall: ["170"],
  anime: ["cosplay"],
  character: ["cosplay"],
};

function matchesQuery(model: Model, raw: string): boolean {
  const normalized = raw.toLowerCase().replace(/5\s*['’]\s*7/g, "170").replace(/(\d+)\s*cm/g, "$1");
  const tokens = normalized.split(/[^a-z0-9-]+/).filter((t) => t && !STOPWORDS.has(t));
  if (tokens.length === 0) return true;
  const haystack =
    `${model.name} ${model.role} ${model.tagline} ${model.bio} ${model.lanes.join(" ")} ${model.traits.join(" ")} ${model.trackRecord.join(" ")} ${model.garments.join(" ")} ${model.search}`.toLowerCase();
  return tokens.every((token) => {
    if (haystack.includes(token)) return true;
    const expansions = SYNONYMS[token] ?? [];
    return expansions.some((word) => haystack.includes(word));
  });
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function modelByKey(key: Model["key"]): Model {
  return MODELS.find((m) => m.key === key) ?? (MODELS[0] as Model);
}

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const shortlist = state.data?.shortlist ?? [];

  const [query, setQuery] = useState("");
  const [lane, setLane] = useState<Lane>("All");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selected, setSelected] = useState<Model | null>(null);
  const [compareA, setCompareA] = useState<Model["key"]>("kaedra");
  const [compareB, setCompareB] = useState<Model["key"]>("ember");
  const [garmentPick, setGarmentPick] = useState<string>("Evening gown");
  const [bookingType, setBookingType] = useState<BookingType>("casting-call");
  const [interest, setInterest] = useState("Booking Kaedra, virtual presence");
  const [garment, setGarment] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [channels, setChannels] = useState<string[]>([]);
  const [duration, setDuration] = useState("Single campaign");
  const [exclusivity, setExclusivity] = useState("Non-exclusive");
  const [prodFace, setProdFace] = useState<ProductionFace>("kaedra");
  const [prodCategory, setProdCategory] = useState("Swim and lingerie");
  const [prodStyles, setProdStyles] = useState(6);
  const [prodColors, setProdColors] = useState(4);
  const [prodViews, setProdViews] = useState<string[]>(["Front", "Back", "Detail: cup edge", "Detail: lace and band"]);
  const [prodMode, setProdMode] = useState<ProductionMode>("Concierge");
  const [presentation, setPresentation] = useState<Presentation>("Catalog");
  const [launchDate, setLaunchDate] = useState("");
  const [checks, setChecks] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const bookingRef = useRef<HTMLElement | null>(null);

  const toggle = useMutation({
    mutationFn: (modelKey: Model["key"]) => api.toggleShortlist({ modelKey }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: () => {},
  });

  const submit = useMutation({
    mutationFn: () =>
      api.submitInquiry({
        name,
        email,
        interest,
        message,
        bookingType,
        garment:
          bookingType === "casting-call" ? garment : bookingType === "swim-lingerie-quote" ? prodCategory : "",
        preferredTime: bookingType === "casting-call" ? preferredTime : "",
        channels: bookingType === "custom-identity" ? channels.join(", ") : "",
        duration: bookingType === "custom-identity" ? duration : "",
        exclusivity: bookingType === "custom-identity" ? exclusivity : "",
        styles: bookingType === "swim-lingerie-quote" ? prodStyles : 0,
        colors: bookingType === "swim-lingerie-quote" ? prodColors : 0,
        views: bookingType === "swim-lingerie-quote" ? prodViews.join(", ") : "",
        launchDate: bookingType === "swim-lingerie-quote" ? launchDate : "",
        productionMode: bookingType === "swim-lingerie-quote" ? prodMode : "",
        presentation: bookingType === "swim-lingerie-quote" ? presentation : "",
      }),
    onSuccess: () => {
      setSent(true);
      setFormError("");
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["state"] });
    },
    onError: (error) => setFormError(error instanceof Error ? error.message : "Could not send. Try again."),
  });

  const visible = useMemo(
    () =>
      MODELS.filter((m) => {
        if (lane !== "All" && !m.lanes.includes(lane)) return false;
        if (featuredOnly && !m.featured) return false;
        return matchesQuery(m, query);
      }),
    [query, lane, featuredOnly],
  );

  const garmentMatches = useMemo(() => MODELS.filter((m) => m.garments.includes(garmentPick)), [garmentPick]);
  const garmentNote = GARMENTS.find((g) => g.name === garmentPick)?.note ?? "";

  const faceCount = prodFace === "both" ? 2 : 1;
  const faceLabel = prodFace === "kaedra" ? "Kaedra" : prodFace === "ember" ? "Ember" : "Kaedra and Ember";
  const safeStyles = Number.isFinite(prodStyles) ? Math.max(0, prodStyles) : 0;
  const safeColors = Number.isFinite(prodColors) ? Math.max(0, prodColors) : 0;
  const variantCount = safeStyles * safeColors;
  const totalPhotos = variantCount * prodViews.length * faceCount;

  function toggleView(view: string) {
    setProdViews((prev) => (prev.includes(view) ? prev.filter((v) => v !== view) : [...prev, view]));
  }

  function requestQuote() {
    setInterest(`Swim / lingerie production: ${faceLabel}`);
    setBookingType("swim-lingerie-quote");
    if (!message.trim()) {
      setMessage(
        `${prodCategory} production with ${faceLabel}. ${safeStyles} styles, ${safeColors} colorways, views: ${prodViews.join(", ")}. ${presentation} presentation, ${prodMode.toLowerCase()} production. ${totalPhotos} photos in the plan.`,
      );
    }
    setSent(false);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function book(interestText: string, opts?: { type?: BookingType; garment?: string }) {
    setInterest(interestText);
    if (opts?.type) setBookingType(opts.type);
    if (opts?.garment !== undefined) setGarment(opts.garment);
    setSent(false);
    bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bookCastingCall(model: Model, garmentName?: string) {
    const label = model.key === "kaedra" ? "Booking Kaedra, virtual presence" : `Booking ${model.name}`;
    book(label, { type: "casting-call", garment: garmentName ?? garment });
  }

  function compareWith(model: Model) {
    if (model.key === compareA) {
      setCompareB(model.key === "ember" ? "kaedra" : "ember");
    } else {
      setCompareB(model.key);
    }
    scrollToId("compare");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setFormError("Add your name.");
    if (!email.trim()) return setFormError("Add your email.");
    if (bookingType === "casting-call" && !garment.trim())
      return setFormError("Name the garment or piece for the casting call.");
    if (bookingType === "custom-identity" && channels.length === 0)
      return setFormError("Pick at least one channel for the custom identity.");
    if (bookingType === "swim-lingerie-quote") {
      if (!Number.isFinite(prodStyles) || prodStyles < 1) return setFormError("Add how many styles are in the run.");
      if (!Number.isFinite(prodColors) || prodColors < 1) return setFormError("Add how many colorways per style.");
      if (prodViews.length === 0) return setFormError("Pick at least one view: front, back or a detail frame.");
      if (!launchDate) return setFormError("Add the launch date the photos have to land by.");
    }
    if (!message.trim()) return setFormError("Tell us about the project.");
    setFormError("");
    submit.mutate();
  }

  const vipModels = MODELS.filter((m) => m.vip);
  const left = modelByKey(compareA);
  const right = modelByKey(compareB);
  const compareRows: [string, (m: Model) => string][] = [
    ["Tagline", (m) => m.tagline],
    ["Lanes", (m) => m.lanes.join(", ")],
    ["Photos on file", (m) => m.photos],
    ["Specialties", (m) => m.specialties],
    ["Traits", (m) => m.traits.join(", ")],
    ["Presence", (m) => m.presence],
    ["Garments", (m) => m.garments.join(", ")],
    ["Garment notes", (m) => m.garmentNote],
    ["Track record", (m) => m.trackRecord.join(". ")],
  ];

  return (
    <div className="circuit-bg min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-5 sm:px-6">
        <div>
          <p className="font-display text-lg font-bold tracking-[0.22em]">WHOVISIONS</p>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">Beyond 3000</p>
        </div>
        <nav aria-label="Page sections" className="hidden items-center gap-5 text-sm text-[var(--dim)] lg:flex">
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("vip")}>VIP</button>
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("compare")}>Compare</button>
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("roster")}>Roster</button>
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("sets")}>Dressing Room</button>
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("swim-lingerie")}>Swim / Lingerie</button>
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("clock-tower")}>Clock Tower</button>
          <button type="button" className="hover:text-[var(--neon)]" onClick={() => scrollToId("booking")}>Book</button>
        </nav>
        <a
          href="tel:+17865295859"
          className="rounded-full border border-[var(--border)] px-3 py-2 text-xs font-semibold tracking-wide text-[var(--gold)]"
          aria-label="Call Who Visions at +1 786 529 5859"
        >
          +1-786-529-5859
        </a>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Hero */}
        <section className="grid items-center gap-8 pt-8 lg:grid-cols-2 lg:pt-12">
          <div>
            <p className="flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-[var(--dim)]">
              <span className="live-dot inline-block h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Curating the Extraordinary
            </p>
            <h1 className="font-display gold-text mt-3 text-6xl font-extrabold leading-none sm:text-7xl">
              THE
              <br />
              ROSTER
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--dim)]">
              Model photography from the year 3000. Kaedra and Ember, the virtual presences, lead a
              holographic roster built for editorial, runway, swim, lingerie, and digitals. Start with
              the garment, cast the face that already carries it.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => book("Start a project with Who Visions", { type: "project" })}
                className="gold-glow rounded-full bg-[var(--emerald)] px-6 py-3 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
              >
                Start Project
              </button>
              <button
                type="button"
                onClick={() => scrollToId("vip")}
                className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-bold uppercase tracking-widest text-[var(--text)]"
              >
                VIP Selection
              </button>
            </div>
            <dl className="glass mt-9 grid grid-cols-3 divide-x divide-[rgba(16,185,129,0.35)] rounded-2xl px-2 py-4 text-center">
              {[
                ["420+", "Active Models"],
                ["12", "Global Offices"],
                ["8.4k", "Editorials"],
              ].map(([value, label]) => (
                <div key={label} className="px-1">
                  <dt className="order-2 mt-1 block text-[10px] uppercase tracking-[0.22em] text-[var(--dim)]">{label}</dt>
                  <dd className="font-display gold-text text-2xl font-bold sm:text-3xl">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="relative">
            <div className="shard-frame scanlines gold-glow relative overflow-hidden border border-[var(--border)]">
              <img
                src={heroImg}
                alt="Kaedra walking a runway in black pleated couture traced with green circuitry and gold trim"
                className="aspect-[4/5] w-full object-cover object-top sm:aspect-[5/6]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(5,5,10,0.88)] via-[rgba(5,5,10,0.38)] to-transparent p-5 pt-16">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">Featured first · Virtual</p>
                <p className="font-display mt-1 text-3xl font-bold">KAEDRA</p>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  5'7" · 39-27-42 · shard earrings · gold N pendant
                </p>
              </div>
            </div>
            <span className="absolute -left-2 top-6 rotate-[-4deg] rounded-md border border-[rgba(57,255,136,0.65)] bg-[rgba(5,5,10,0.78)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
              Hologram live
            </span>
          </figure>
        </section>

        {/* VIP selection */}
        <section id="vip" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">House VIP selection</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Kaedra and Ember</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Two original virtual identities, one house. Bring one garment reference and the views you
            need, and book a casting call around the piece.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {vipModels.map((model, i) => (
              <article key={model.key} id={`modelo-${model.key}`} className="glass shard-frame scroll-mt-6 overflow-hidden">
                <div className="scanlines relative">
                  <img
                    src={model.image}
                    alt={model.imageAlt ?? model.name}
                    className="aspect-[4/3] w-full object-cover object-top sm:aspect-[16/10]"
                  />
                  <span className="gold-glow absolute left-3 top-3 rounded-md bg-[var(--gold)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--obsidian)]">
                    {String(i + 1).padStart(2, "0")} VIP
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-3xl font-bold">{model.name}</h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-[var(--accent)]">{model.tagline}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-3">
                    {model.stats.map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-[rgba(16,185,129,0.35)] bg-[rgba(5,5,10,0.62)] p-3">
                        <dt className="text-[10px] uppercase tracking-widest text-[var(--dim)]">{label}</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-[var(--gold)]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 flex flex-wrap gap-1.5">
                    {model.traits.map((trait) => (
                      <span key={trait} className="rounded-full border border-[rgba(207,175,90,0.65)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold)]">
                        {trait}
                      </span>
                    ))}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
                    <span className="font-semibold text-[var(--text)]">Presence.</span> {model.presence}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                    <span className="font-semibold text-[var(--text)]">Garment notes.</span> {model.garmentNote}
                  </p>
                  <div className="mt-4 border-t border-[rgba(16,185,129,0.35)] pt-3">
                    <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--dim)]">Track record</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-[var(--dim)]">
                      {model.trackRecord.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="text-[var(--gold)]" aria-hidden="true">◆</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => bookCastingCall(model)}
                      className="gold-glow rounded-full bg-[var(--emerald)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
                      aria-label={`Book a casting call about ${model.name}`}
                    >
                      Book a Casting Call
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelected(model)}
                      className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold uppercase tracking-widest"
                      aria-label={`View ${model.name} profile`}
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => compareWith(model)}
                      className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold uppercase tracking-widest text-[var(--gold)]"
                      aria-label={`Compare ${model.name} with another model`}
                    >
                      Compare
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Compare two models */}
        <section id="compare" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Side by side</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Compare Two Models</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Put two profiles against your collection. Lanes, garments, traits and track record, read
            across before you book the call.
          </p>
          <div className="glass mt-6 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="compare-a" className="text-xs uppercase tracking-widest text-[var(--dim)]">First profile</label>
                <select
                  id="compare-a"
                  value={compareA}
                  onChange={(e) => setCompareA(e.target.value as Model["key"])}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                >
                  {MODELS.map((m) => (
                    <option key={m.key} value={m.key}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="compare-b" className="text-xs uppercase tracking-widest text-[var(--dim)]">Second profile</label>
                <select
                  id="compare-b"
                  value={compareB}
                  onChange={(e) => setCompareB(e.target.value as Model["key"])}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                >
                  {MODELS.map((m) => (
                    <option key={m.key} value={m.key}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>
            {compareA === compareB && (
              <p className="mt-3 text-sm font-semibold text-[var(--gold)]" role="status">
                Same profile twice. Pick a second face to read the difference.
              </p>
            )}
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[left, right].map((model, i) => (
                <div key={`${model.key}-${i}`} className="scanlines relative overflow-hidden rounded-xl border border-[rgba(16,185,129,0.45)]">
                  {model.image ? (
                    <img src={model.image} alt={model.imageAlt ?? model.name} className="aspect-[4/3] w-full object-cover object-top" />
                  ) : (
                    <div className="holo-plate flex aspect-[4/3] w-full items-center justify-center" aria-hidden="true">
                      <span className="font-display avatar-initials text-6xl font-extrabold">{model.initials}</span>
                    </div>
                  )}
                  <p className="font-display absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(5,5,10,0.88)] to-transparent p-3 pt-8 text-lg font-bold">
                    {model.name}
                  </p>
                </div>
              ))}
            </div>
            <dl className="mt-2">
              {compareRows.map(([label, read]) => (
                <div key={label} className="border-b border-[rgba(16,185,129,0.25)] py-3 last:border-b-0">
                  <dt className="text-[10px] uppercase tracking-[0.25em] text-[var(--dim)]">{label}</dt>
                  <div className="mt-1.5 grid grid-cols-2 gap-3 text-sm leading-relaxed">
                    <dd className="text-[var(--text)]">{read(left)}</dd>
                    <dd className="text-[var(--text)]">{read(right)}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[left, right].map((model, i) => (
                <button
                  key={`${model.key}-book-${i}`}
                  type="button"
                  onClick={() => bookCastingCall(model)}
                  className="gold-glow rounded-full bg-[var(--emerald)] px-4 py-2.5 text-sm font-bold text-[var(--obsidian)]"
                  aria-label={`Book a casting call about ${model.name} from compare`}
                >
                  Cast {model.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Garment-first casting */}
        <section id="garment-casting" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Garment first</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Cast by the Piece</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Which piece do you want to see in motion? Pick the garment and the book answers with the
            faces that already wear that kind of piece.
          </p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choose a garment">
            {GARMENTS.map((g) => (
              <button
                key={g.name}
                type="button"
                aria-pressed={garmentPick === g.name}
                onClick={() => setGarmentPick(g.name)}
                className={
                  garmentPick === g.name
                    ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                    : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)] hover:text-[var(--neon)]"
                }
              >
                {g.name}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]" role="status">
            {garmentNote} {garmentMatches.length} {garmentMatches.length === 1 ? "face" : "faces"} on file for {garmentPick.toLowerCase()}.
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {garmentMatches.map((model) => (
              <li key={model.key} className="glass flex items-center gap-4 rounded-2xl p-4">
                {model.image ? (
                  <img src={model.image} alt={model.imageAlt ?? model.name} className="h-20 w-16 shrink-0 rounded-lg object-cover object-top" />
                ) : (
                  <div className="holo-plate flex h-20 w-16 shrink-0 items-center justify-center rounded-lg" aria-hidden="true">
                    <span className="font-display avatar-initials text-2xl font-extrabold">{model.initials}</span>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold">{model.name}</p>
                  <p className="text-xs uppercase tracking-widest text-[var(--accent)]">{model.tagline}</p>
                  <button
                    type="button"
                    onClick={() => bookCastingCall(model, garmentPick)}
                    className="mt-2 rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold text-[var(--gold)]"
                    aria-label={`Book a casting call with ${model.name} for ${garmentPick}`}
                  >
                    Cast for {garmentPick}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Roster with natural language search */}
        <section id="roster" className="scroll-mt-6 pt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-3xl font-bold">Holographic Roster</h2>
            <p className="text-sm text-[var(--dim)]" role="status">
              {visible.length} of {MODELS.length} shown
              {shortlist.length > 0 ? ` · ${shortlist.length} shortlisted` : ""}
            </p>
          </div>

          <div className="glass mt-5 rounded-2xl p-3 sm:p-4">
            <label className="sr-only" htmlFor="talent-search">Search talent in plain words</label>
            <input
              id="talent-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH TALENT..."
              className="w-full rounded-xl border border-[rgba(16,185,129,0.55)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm uppercase tracking-widest text-[var(--text)] placeholder:text-[var(--dim)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
            />
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--dim)]">
              Plain words work. Combine a lane, a garment, a feature, a height. Try:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {SEARCH_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  className="rounded-full border border-[rgba(207,175,90,0.55)] px-2.5 py-1 text-xs font-semibold text-[var(--gold)]"
                  aria-label={`Search ${example}`}
                >
                  {example}
                </button>
              ))}
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-semibold text-[var(--dim)]"
                >
                  Clear search
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by lane">
              {LANES.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lane === l}
                  onClick={() => setLane(l)}
                  className={
                    lane === l
                      ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                      : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)] hover:text-[var(--neon)]"
                  }
                >
                  {l}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={featuredOnly}
                onClick={() => setFeaturedOnly((v) => !v)}
                className={
                  featuredOnly
                    ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                    : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--gold)]"
                }
              >
                ★ Show Featured
              </button>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="glass mt-6 rounded-2xl p-8 text-center">
              <p className="font-display text-xl">No signal on that lane</p>
              <p className="mt-2 text-sm text-[var(--dim)]">Try fewer words, another lane, or clear the search.</p>
              <button
                type="button"
                className="mt-4 rounded-full border border-[var(--border)] px-5 py-2 text-sm font-semibold"
                onClick={() => {
                  setQuery("");
                  setLane("All");
                  setFeaturedOnly(false);
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {visible.map((model) => {
                const picked = shortlist.includes(model.key);
                return (
                  <li key={model.key} id={model.vip ? undefined : `modelo-${model.key}`} className="glass shard-frame scroll-mt-6 overflow-hidden">
                    <div className="scanlines relative">
                      {model.image ? (
                        <img src={model.image} alt={model.imageAlt ?? model.name} className="aspect-[3/4] w-full object-cover object-top" />
                      ) : (
                        <div className="holo-plate flex aspect-[3/4] w-full items-center justify-center" aria-hidden="true">
                          <span className="font-display avatar-initials text-7xl font-extrabold">{model.initials}</span>
                        </div>
                      )}
                      {model.vip ? (
                        <span className="gold-glow absolute left-3 top-3 rounded-md bg-[var(--gold)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--obsidian)]">
                          VIP
                        </span>
                      ) : model.featured ? (
                        <span className="gold-glow absolute left-3 top-3 rounded-md bg-[var(--gold)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--obsidian)]">
                          Featured
                        </span>
                      ) : null}
                      <button
                        type="button"
                        aria-pressed={picked}
                        aria-label={picked ? `Remove ${model.name} from shortlist` : `Shortlist ${model.name}`}
                        onClick={() => toggle.mutate(model.key)}
                        className={
                          picked
                            ? "absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--neon)] text-lg text-[var(--obsidian)] ring-2 ring-[var(--gold)]"
                            : "absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--emerald)] bg-[rgba(5,5,10,0.78)] text-lg text-[var(--gold)]"
                        }
                      >
                        ★
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-xl font-bold">{model.name}</h3>
                      <p className="mt-0.5 text-[11px] uppercase tracking-[0.25em] text-[var(--emerald)]">{model.role}</p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--gold)]">{model.tagline}</p>
                      <p className="mt-2 line-clamp-3 min-h-10 text-sm text-[var(--dim)]">{model.bio}</p>
                      <p className="mt-3 flex flex-wrap gap-1.5">
                        {model.lanes.map((l) => (
                          <span key={l} className="rounded-full border border-[rgba(16,185,129,0.65)] px-2 py-0.5 text-[11px] text-[var(--neon)]">
                            {l}
                          </span>
                        ))}
                      </p>
                      <dl className="mt-4 flex gap-6 border-t border-[rgba(16,185,129,0.35)] pt-3 text-sm">
                        <div>
                          <dt className="text-[10px] uppercase tracking-widest text-[var(--dim)]">Photos</dt>
                          <dd className="font-bold text-[var(--gold)]">{model.photos}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase tracking-widest text-[var(--dim)]">Specialties</dt>
                          <dd className="font-bold text-[var(--gold)]">{model.specialties}</dd>
                        </div>
                      </dl>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(model)}
                          className="rounded-full border border-[var(--border)] py-2.5 text-sm font-semibold uppercase tracking-widest hover:border-[var(--neon)] hover:text-[var(--neon)]"
                          aria-label={`View ${model.name} profile`}
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => compareWith(model)}
                          className="rounded-full border border-[var(--border)] py-2.5 text-sm font-semibold uppercase tracking-widest text-[var(--gold)]"
                          aria-label={`Compare ${model.name}`}
                        >
                          Compare
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-sm text-[var(--dim)]">
            Full live roster at{" "}
            <a href="https://whovisions.com/models" target="_blank" rel="noreferrer" className="font-semibold text-[var(--gold)] underline">
              whovisions.com/models
            </a>
            . Real models carry hologram plates here until their frames sync into the Space.
          </p>
        </section>

        {/* Dressing Room sets */}
        <section id="sets" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Hourly sets, eight a round</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Dressing Room Sets</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Kaedra and Ember run hourly fashion together, four sets each, trend led, NouGenAi premium.
            Swim style two piece up front, lingerie in its own slot, every look with its own pose and
            colorway. Pick a set and it lands in your booking.
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SETS.map((set) => (
              <li key={set.title} className="glass shard-frame overflow-hidden">
                <img src={set.image} alt={set.alt} className="aspect-[3/4] w-full object-cover object-top" />
                <div className="p-4">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-[var(--accent)]">{set.lane}</p>
                  <h3 className="font-display mt-1 text-lg font-bold">{set.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{set.copy}</p>
                  <button
                    type="button"
                    onClick={() => book(`Dressing Room set: ${set.title}`, { type: "casting-call", garment: set.title })}
                    className="gold-glow mt-4 w-full rounded-full bg-[var(--emerald)] py-2.5 text-sm font-bold text-[var(--obsidian)]"
                    aria-label={`Book the ${set.title} set`}
                  >
                    Book This Set
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Swim and lingerie production */}
        <section id="swim-lingerie" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Swim and lingerie production</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Every Variant, Every View</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            A swim or lingerie run is variants: styles times colorways, each one shot front, back and
            in detail. Plan the run on Kaedra, Ember, or both, count the photos before you commit,
            and send the plan straight into a quote.
          </p>

          {/* Face and category */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3" role="group" aria-label="Choose the production face">
            {(
              [
                ["kaedra", "Kaedra", "39-27-42 canon, deep U, gold hardware. Swim and lace hold proportion."],
                ["ember", "Ember", "Platinum bob against lace and satin. Cosplay range when the set asks for it."],
                ["both", "Kaedra and Ember", "Both faces on every variant. Duo frames plus single sets, counted per face."],
              ] as [ProductionFace, string, string][]
            ).map(([face, label, copy]) => (
              <button
                key={face}
                type="button"
                aria-pressed={prodFace === face}
                onClick={() => setProdFace(face)}
                className={
                  prodFace === face
                    ? "glass gold-glow shard-frame overflow-hidden text-left"
                    : "glass shard-frame overflow-hidden text-left opacity-80 hover:opacity-100"
                }
              >
                {face !== "both" ? (
                  <img
                    src={face === "kaedra" ? blazerImg : emberImg}
                    alt={face === "kaedra" ? "Kaedra in a cropped blazer and swim set" : "Ember in a black lace set"}
                    className="aspect-[16/9] w-full object-cover object-top"
                  />
                ) : (
                  <span className="grid grid-cols-2" aria-hidden="true">
                    <img src={blazerImg} alt="" className="aspect-[8/9] w-full object-cover object-top" />
                    <img src={emberImg} alt="" className="aspect-[8/9] w-full object-cover object-top" />
                  </span>
                )}
                <span className="block p-4">
                  <span className="font-display block text-xl font-bold">{label}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-[var(--dim)]">{copy}</span>
                  <span className="mt-2 block text-[11px] font-bold uppercase tracking-widest text-[var(--gold)]">
                    {prodFace === face ? "◆ On the plan" : "Tap to cast"}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose the category">
            {["Swim", "Lingerie", "Swim and lingerie"].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={prodCategory === category}
                onClick={() => setProdCategory(category)}
                className={
                  prodCategory === category
                    ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                    : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)] hover:text-[var(--neon)]"
                }
              >
                {category}
              </button>
            ))}
          </div>

          {/* View planner */}
          <h3 className="font-display mt-10 text-2xl font-bold">Front, Back, Detail: The View Planner</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Pick the frames every variant gets. Front sells the silhouette, back proves the band and
            closure, detail frames answer the questions a product page cannot.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCTION_VIEWS.map((view) => {
              const active = prodViews.includes(view.name);
              return (
                <button
                  key={view.name}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${active ? "Remove" : "Add"} ${view.name} view`}
                  onClick={() => toggleView(view.name)}
                  className={
                    active
                      ? "glass gold-glow rounded-2xl p-4 text-left"
                      : "glass rounded-2xl p-4 text-left opacity-75 hover:opacity-100"
                  }
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold">{view.name}</span>
                    <span
                      className={
                        active
                          ? "rounded-full bg-[var(--neon)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--obsidian)]"
                          : "rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[var(--dim)]"
                      }
                    >
                      {active ? "In set" : "Add"}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-[var(--dim)]">{view.note}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]" role="status">
            {prodViews.length} {prodViews.length === 1 ? "view" : "views"} per variant
            {prodViews.length > 0 ? `: ${prodViews.join(", ")}.` : ". Pick at least one view to count the run."}
          </p>

          {/* Variants calculator */}
          <div className="glass shard-frame mt-8 p-5 sm:p-6">
            <h3 className="font-display text-2xl font-bold">Variants Calculator</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Styles times colorways is the variant count. Variants times views, times faces, is the
              photo count. The quote is scoped on this math, in the open.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["Styles", prodStyles, setProdStyles, "styles", FIELDS.submitInquiry.styles],
                  ["Colorways per style", prodColors, setProdColors, "colors", FIELDS.submitInquiry.colors],
                ] as const
              ).map(([label, value, setter, key, field]) => (
                <div key={key}>
                  <label htmlFor={`calc-${key}`} className="text-xs uppercase tracking-widest text-[var(--dim)]">
                    {label}
                  </label>
                  <div className="mt-1.5 flex items-stretch gap-2">
                    <button
                      type="button"
                      aria-label={`One fewer ${label.toLowerCase()}`}
                      onClick={() => setter(Math.max(1, (Number.isFinite(value) ? value : 1) - 1))}
                      className="w-12 rounded-xl border border-[var(--border)] text-xl font-bold text-[var(--gold)]"
                    >
                      −
                    </button>
                    <input
                      id={`calc-${key}`}
                      {...field}
                      value={Number.isFinite(value) ? value : ""}
                      onChange={(e) => setter(e.target.valueAsNumber)}
                      className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-center text-lg font-bold text-[var(--gold)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                    />
                    <button
                      type="button"
                      aria-label={`One more ${label.toLowerCase()}`}
                      onClick={() => setter((Number.isFinite(value) ? value : 0) + 1)}
                      className="w-12 rounded-xl border border-[var(--border)] text-xl font-bold text-[var(--gold)]"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-3 text-center lg:grid-cols-4">
              {[
                [`${safeStyles} × ${safeColors}`, "Styles × colorways"],
                [String(variantCount), "Variants"],
                [`${prodViews.length} × ${faceCount}`, "Views × faces"],
                [String(totalPhotos), "Total photos"],
              ].map(([value, label], i) => (
                <div
                  key={label}
                  className={
                    i === 3
                      ? "gold-glow rounded-2xl border border-[rgba(207,175,90,0.65)] bg-[rgba(5,5,10,0.72)] p-4"
                      : "rounded-2xl border border-[rgba(16,185,129,0.35)] bg-[rgba(5,5,10,0.62)] p-4"
                  }
                >
                  <dd className="font-display gold-text text-3xl font-extrabold">{value}</dd>
                  <dt className="mt-1 text-[10px] uppercase tracking-[0.22em] text-[var(--dim)]">{label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-[var(--dim)]" role="status">
              {safeStyles} styles in {safeColors} colorways on {faceLabel}, {prodViews.length}{" "}
              {prodViews.length === 1 ? "view" : "views"} each: {totalPhotos} photos for the{" "}
              {prodCategory.toLowerCase()} run.
            </p>
          </div>

          {/* Catalog vs campaign */}
          <h3 className="font-display mt-10 text-2xl font-bold">Catalog or Campaign</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {PRESENTATIONS.map((option) => (
              <div
                key={option.name}
                className={
                  presentation === option.name
                    ? "glass gold-glow shard-frame p-5"
                    : "glass shard-frame p-5 opacity-85"
                }
              >
                <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">{option.tagline}</p>
                <h4 className="font-display mt-1.5 text-2xl font-bold">{option.name}</h4>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{option.copy}</p>
                <p className="mt-3 text-sm text-[var(--dim)]">
                  <span className="font-semibold text-[var(--text)]">House view set:</span> {option.views.join(", ")}.
                </p>
                <button
                  type="button"
                  aria-pressed={presentation === option.name}
                  onClick={() => {
                    setPresentation(option.name);
                    setProdViews([...option.views]);
                  }}
                  className={
                    presentation === option.name
                      ? "gold-glow mt-4 rounded-full bg-[var(--emerald)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
                      : "mt-4 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--gold)]"
                  }
                >
                  {presentation === option.name ? "◆ On the plan" : `Plan as ${option.name}`}
                </button>
              </div>
            ))}
          </div>

          {/* Production modes */}
          <h3 className="font-display mt-10 text-2xl font-bold">Concierge or Co-managed</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {PRODUCTION_MODES.map((mode) => (
              <div
                key={mode.name}
                className={
                  prodMode === mode.name ? "glass gold-glow shard-frame p-5" : "glass shard-frame p-5 opacity-85"
                }
              >
                <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">{mode.tagline}</p>
                <h4 className="font-display mt-1.5 text-2xl font-bold">{mode.name}</h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--dim)]">
                  {mode.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="text-[var(--gold)]" aria-hidden="true">◆</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  aria-pressed={prodMode === mode.name}
                  onClick={() => setProdMode(mode.name)}
                  className={
                    prodMode === mode.name
                      ? "gold-glow mt-4 rounded-full bg-[var(--emerald)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
                      : "mt-4 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--gold)]"
                  }
                >
                  {prodMode === mode.name ? "◆ On the plan" : `Go ${mode.name}`}
                </button>
              </div>
            ))}
          </div>

          {/* Approval checklist */}
          <div className="glass shard-frame mt-8 p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold">Approval Checklist</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
                  Edges, not vibes. Every proof is audited against this list before a variant is
                  approved. Try the pass here.
                </p>
              </div>
              <p className="font-display gold-text text-3xl font-extrabold" role="status">
                {checks.length}/{APPROVAL_CHECKS.length}
              </p>
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {APPROVAL_CHECKS.map((check) => {
                const done = checks.includes(check.name);
                return (
                  <li key={check.name}>
                    <label
                      className={
                        done
                          ? "flex cursor-pointer gap-3 rounded-2xl border border-[rgba(57,255,136,0.65)] bg-[rgba(5,5,10,0.72)] p-4"
                          : "flex cursor-pointer gap-3 rounded-2xl border border-[rgba(16,185,129,0.35)] bg-[rgba(5,5,10,0.62)] p-4"
                      }
                    >
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() =>
                          setChecks((prev) => (done ? prev.filter((c) => c !== check.name) : [...prev, check.name]))
                        }
                        className="mt-1 h-5 w-5 shrink-0 accent-[#10B981]"
                        aria-label={`Check ${check.name}`}
                      />
                      <span>
                        <span className="font-semibold">{check.name}</span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-[var(--dim)]">{check.note}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-sm font-semibold" role="status">
                {checks.length === APPROVAL_CHECKS.length ? (
                  <span className="text-[var(--accent)]">All checks pass. This variant is approved.</span>
                ) : (
                  <span className="text-[var(--dim)]">
                    {APPROVAL_CHECKS.length - checks.length} checks left before approval.
                  </span>
                )}
              </p>
              {checks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setChecks([])}
                  className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold text-[var(--gold)]"
                >
                  Reset checklist
                </button>
              )}
            </div>
          </div>

          <div className="glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <p className="max-w-xl text-sm leading-relaxed text-[var(--dim)]">
              <span className="font-semibold text-[var(--text)]">Your plan:</span> {prodCategory} on{" "}
              {faceLabel}, {safeStyles} styles, {safeColors} colorways, {prodViews.length} views,{" "}
              {totalPhotos} photos. {presentation} presentation, {prodMode.toLowerCase()} production.
              Add the launch date in the quote and the house prices the run.
            </p>
            <button
              type="button"
              onClick={requestQuote}
              className="gold-glow rounded-full bg-[var(--emerald)] px-6 py-3 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
            >
              Request Quote With This Plan
            </button>
          </div>
        </section>

        {/* Identity rights and custom identity */}
        <section id="identity" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Identity rights</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Original Faces, Rights on Paper</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Kaedra and Ember are original house identities, built and held by WhoVisions. Every booking
            puts the usage in writing before production: where the face runs, for how long, and whether
            the category is yours alone. No borrowed likeness, no surprise usage.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              ["Original identities", "Virtual faces created in house, consistent from season to season, never a real person's likeness without consent."],
              ["Written usage scope", "Channels, duration and exclusivity agreed in the proposal before a single frame renders."],
              ["One face, every channel", "The same identity across ecommerce, social, campaign and film, so the brand presence compounds."],
            ].map(([title, copy]) => (
              <div key={title} className="glass rounded-2xl p-5">
                <p className="font-display text-lg font-bold text-[var(--gold)]">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{copy}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="glass shard-frame p-6">
              <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">Option one</p>
              <h3 className="font-display mt-2 text-2xl font-bold">Cast From the Book</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                Kaedra, Ember, or the live roster. Restyle the face you pick around your garment and
                book a casting call to lock the views.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[var(--dim)]">
                <li><span className="text-[var(--gold)]">◆</span> Channels: pick where the set runs</li>
                <li><span className="text-[var(--gold)]">◆</span> Duration: one campaign to multi-season</li>
                <li><span className="text-[var(--gold)]">◆</span> Exclusivity: scoped in writing</li>
              </ul>
              <button
                type="button"
                onClick={() => scrollToId("garment-casting")}
                className="gold-glow mt-5 rounded-full bg-[var(--emerald)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
              >
                Cast by Garment
              </button>
            </div>
            <div className="glass shard-frame p-6">
              <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">Option two</p>
              <h3 className="font-display mt-2 text-2xl font-bold">Commission a Custom Identity</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                A signature face built for your brand alone, held across seasons. The proposal sets out
                the channels, the duration, and any exclusivity before we build her.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[var(--dim)]">
                <li><span className="text-[var(--gold)]">◆</span> Channels: ecommerce to runway film</li>
                <li><span className="text-[var(--gold)]">◆</span> Duration: 3 months to multi-season</li>
                <li><span className="text-[var(--gold)]">◆</span> Exclusivity: category or full, your call</li>
              </ul>
              <button
                type="button"
                onClick={() => book("Custom virtual identity", { type: "custom-identity" })}
                className="gold-glow mt-5 rounded-full bg-[var(--emerald)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
              >
                Commission Yours
              </button>
            </div>
          </div>
        </section>

        {/* Clock Tower */}
        <section id="clock-tower" className="scroll-mt-6 pt-16">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--accent)]">Paid gallery lane</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Clock Tower</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            The shoot does not end at the shutter. Frames travel one verified lane from phone to paid
            gallery, and every hop is written into the chain.
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-5">
            {CLOCK_STEPS.map((step, i) => (
              <li key={step.title} className="glass relative rounded-2xl p-4">
                <p className="font-display gold-text text-3xl font-extrabold">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{step.copy}</p>
                <span className="mt-3 inline-block rounded-full border border-[rgba(57,255,136,0.55)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                  {step.chip}
                </span>
              </li>
            ))}
          </ol>
          <div className="glass mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <p className="text-sm text-[var(--dim)]">
              <span className="font-semibold text-[var(--text)]">Model Photography.</span> Capturing the
              world&apos;s most vision-forward talent through our signature high-end production lens.
            </p>
            <img
              src={carpetImg}
              alt="Kaedra in a purple satin gown on a red carpet"
              className="h-20 w-14 rounded-lg object-cover object-top"
            />
          </div>
        </section>

        {/* Booking: casting call, custom identity, project */}
        <section id="booking" ref={bookingRef} className="scroll-mt-6 pt-16">
          <div className="glass shard-frame p-6 sm:p-8">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Interested in Working Together?</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--dim)]">
              Book a casting call around one garment, commission a custom identity, quote a swim and
              lingerie run, or start a project.
              {state.data && state.data.inquiryCount > 0
                ? ` ${state.data.inquiryCount} ${state.data.inquiryCount === 1 ? "inquiry" : "inquiries"} in the queue.`
                : ""}
            </p>
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Booking type">
              {(
                [
                  ["casting-call", "Casting Call"],
                  ["custom-identity", "Custom Identity"],
                  ["swim-lingerie-quote", "Swim / Lingerie Quote"],
                  ["project", "Project"],
                ] as [BookingType, string][]
              ).map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={bookingType === type}
                  onClick={() => setBookingType(type)}
                  className={
                    bookingType === type
                      ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                      : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)] hover:text-[var(--neon)]"
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            {sent ? (
              <div className="mt-6 rounded-2xl border border-[rgba(57,255,136,0.65)] bg-[rgba(5,5,10,0.72)] p-5" role="status">
                <p className="font-display text-xl text-[var(--accent)]">Signal received.</p>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  Your {bookingType === "casting-call" ? "casting call" : bookingType === "custom-identity" ? "custom identity brief" : bookingType === "swim-lingerie-quote" ? "swim and lingerie quote request" : "inquiry"} is
                  saved. Who Visions follows up by email, or call{" "}
                  <a href="tel:+17865295859" className="font-semibold text-[var(--gold)]">+1-786-529-5859</a>.
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-full border border-[var(--border)] px-5 py-2 text-sm font-semibold"
                  onClick={() => setSent(false)}
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
                <div>
                  <label htmlFor="inq-name" className="text-xs uppercase tracking-widest text-[var(--dim)]">Name</label>
                  <input
                    id="inq-name"
                    {...FIELDS.submitInquiry.name}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="inq-email" className="text-xs uppercase tracking-widest text-[var(--dim)]">Email</label>
                  <input
                    id="inq-email"
                    {...FIELDS.submitInquiry.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                    placeholder="you@studio.com"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="inq-interest" className="text-xs uppercase tracking-widest text-[var(--dim)]">Interest</label>
                  <select
                    id="inq-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                  >
                    {[
                      "Booking Kaedra, virtual presence",
                      "Booking Ember",
                      "Booking Versai",
                      "Booking CurlyMix",
                      "Booking Myxed Nyx",
                      "Custom virtual identity",
                      "Swim / lingerie production: Kaedra",
                      "Swim / lingerie production: Ember",
                      "Swim / lingerie production: Kaedra and Ember",
                      "Dressing Room set: Bow and Balloon Hem",
                      "Dressing Room set: Circuit Couture",
                      "Dressing Room set: Blazer at the Pool",
                      "Dressing Room set: Lingerie Digitals",
                      "Clock Tower paid gallery",
                      "Join the roster",
                      "Start a project with Who Visions",
                    ].map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>
                {bookingType === "casting-call" && (
                  <>
                    <div>
                      <label htmlFor="inq-garment" className="text-xs uppercase tracking-widest text-[var(--dim)]">Garment or piece</label>
                      <input
                        id="inq-garment"
                        {...FIELDS.submitInquiry.garment}
                        value={garment}
                        onChange={(e) => setGarment(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                        placeholder="Evening gown, swim two-piece..."
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-time" className="text-xs uppercase tracking-widest text-[var(--dim)]">Preferred call time</label>
                      <input
                        id="inq-time"
                        {...FIELDS.submitInquiry.preferredTime}
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                        placeholder="Tuesday morning ET..."
                      />
                    </div>
                  </>
                )}
                {bookingType === "custom-identity" && (
                  <>
                    <div className="sm:col-span-2">
                      <p className="text-xs uppercase tracking-widest text-[var(--dim)]" id="channels-label">Channels</p>
                      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="channels-label">
                        {CHANNELS.map((channel) => {
                          const active = channels.includes(channel);
                          return (
                            <button
                              key={channel}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                setChannels((prev) => (active ? prev.filter((c) => c !== channel) : [...prev, channel]))
                              }
                              className={
                                active
                                  ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                                  : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)] hover:text-[var(--neon)]"
                              }
                            >
                              {channel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="inq-duration" className="text-xs uppercase tracking-widest text-[var(--dim)]">Duration</label>
                      <select
                        id="inq-duration"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      >
                        {["Single campaign", "3 months", "6 months", "12 months", "Multi-season"].map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="inq-exclusivity" className="text-xs uppercase tracking-widest text-[var(--dim)]">Exclusivity</label>
                      <select
                        id="inq-exclusivity"
                        value={exclusivity}
                        onChange={(e) => setExclusivity(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      >
                        {["Non-exclusive", "Category exclusive", "Full exclusive"].map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
                {bookingType === "swim-lingerie-quote" && (
                  <>
                    <div>
                      <label htmlFor="inq-styles" className="text-xs uppercase tracking-widest text-[var(--dim)]">Styles</label>
                      <input
                        id="inq-styles"
                        {...FIELDS.submitInquiry.styles}
                        value={Number.isFinite(prodStyles) ? prodStyles : ""}
                        onChange={(e) => setProdStyles(e.target.valueAsNumber)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-colors" className="text-xs uppercase tracking-widest text-[var(--dim)]">Colorways per style</label>
                      <input
                        id="inq-colors"
                        {...FIELDS.submitInquiry.colors}
                        value={Number.isFinite(prodColors) ? prodColors : ""}
                        onChange={(e) => setProdColors(e.target.valueAsNumber)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs uppercase tracking-widest text-[var(--dim)]" id="quote-views-label">
                        Views per variant
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="quote-views-label">
                        {PRODUCTION_VIEWS.map((view) => {
                          const active = prodViews.includes(view.name);
                          return (
                            <button
                              key={view.name}
                              type="button"
                              aria-pressed={active}
                              aria-label={`${active ? "Remove" : "Add"} ${view.name} view in quote`}
                              onClick={() => toggleView(view.name)}
                              className={
                                active
                                  ? "gold-glow rounded-full bg-[var(--emerald)] px-4 py-2 text-sm font-bold text-[var(--obsidian)]"
                                  : "rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)] hover:text-[var(--neon)]"
                              }
                            >
                              {view.name}
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-sm text-[var(--dim)]" role="status">
                        {variantCount} variants, {prodViews.length} views, {faceCount}{" "}
                        {faceCount === 1 ? "face" : "faces"}: {totalPhotos} total photos.
                      </p>
                    </div>
                    <div>
                      <label htmlFor="inq-launch" className="text-xs uppercase tracking-widest text-[var(--dim)]">Launch date</label>
                      <input
                        id="inq-launch"
                        {...FIELDS.submitInquiry.launchDate}
                        type="date"
                        value={launchDate}
                        onChange={(e) => setLaunchDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-mode" className="text-xs uppercase tracking-widest text-[var(--dim)]">Production mode</label>
                      <select
                        id="inq-mode"
                        value={prodMode}
                        onChange={(e) => setProdMode(e.target.value as ProductionMode)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      >
                        <option value="Concierge">Concierge</option>
                        <option value="Co-managed">Co-managed</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="inq-presentation" className="text-xs uppercase tracking-widest text-[var(--dim)]">Presentation</label>
                      <select
                        id="inq-presentation"
                        value={presentation}
                        onChange={(e) => setPresentation(e.target.value as Presentation)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      >
                        <option value="Catalog">Catalog</option>
                        <option value="Campaign">Campaign</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="inq-category" className="text-xs uppercase tracking-widest text-[var(--dim)]">Category</label>
                      <select
                        id="inq-category"
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.88)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                      >
                        {["Swim", "Lingerie", "Swim and lingerie"].map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
                <div className="sm:col-span-2">
                  <label htmlFor="inq-message" className="text-xs uppercase tracking-widest text-[var(--dim)]">Project</label>
                  <textarea
                    id="inq-message"
                    {...FIELDS.submitInquiry.message}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[rgba(5,5,10,0.72)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                    placeholder="Dates, city, the look you are chasing..."
                  />
                </div>
                {formError && (
                  <p role="alert" className="text-sm font-semibold text-[var(--gold)] sm:col-span-2">{formError}</p>
                )}
                <div className="flex flex-wrap gap-3 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submit.isPending}
                    className="gold-glow rounded-full bg-[var(--emerald)] px-7 py-3 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)] disabled:opacity-60"
                  >
                    {submit.isPending
                      ? "Sending..."
                      : bookingType === "casting-call"
                        ? "Book Casting Call"
                        : bookingType === "custom-identity"
                          ? "Request Proposal"
                          : bookingType === "swim-lingerie-quote"
                            ? "Request Quote"
                            : "Start Project"}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId("sets")}
                    className="rounded-full border border-[var(--border)] px-7 py-3 text-sm font-bold uppercase tracking-widest"
                  >
                    View Works
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        <footer className="mt-14 border-t border-[rgba(16,185,129,0.35)] pt-6 text-sm text-[var(--dim)]">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <p className="font-display font-bold tracking-widest text-[var(--text)]">WHO VISIONS LLC</p>
              <p className="mt-1">New York, NY · Miami, FL · Los Angeles, CA</p>
              <p>
                T{" "}
                <a href="tel:+17865295859" className="text-[var(--gold)]">(786) 529-5859</a>
                {" · "}
                <a href="https://whovisions.com/models" target="_blank" rel="noreferrer" className="text-[var(--gold)]">
                  www.whovisions.com
                </a>
              </p>
              <p className="mt-2 flex flex-wrap gap-3">
                <a href="#modelo-kaedra" className="text-[var(--accent)] underline">Kaedra</a>
                <a href="#modelo-ember" className="text-[var(--accent)] underline">Ember</a>
                <a href="#compare" className="text-[var(--accent)] underline">Compare</a>
                <a href="#garment-casting" className="text-[var(--accent)] underline">Cast by garment</a>
                <a href="#swim-lingerie" className="text-[var(--accent)] underline">Swim / lingerie production</a>
              </p>
            </div>
            <p className="self-end">© 2026 Who Visions. All rights reserved.</p>
          </div>
        </footer>
      </main>

      {/* Model detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(5,5,10,0.88)] p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.name} profile`}
          onClick={() => setSelected(null)}
        >
          <div
            className="glass shard-frame max-h-[92vh] w-full max-w-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid sm:grid-cols-2">
              <div className="scanlines relative">
                {selected.image ? (
                  <img src={selected.image} alt={selected.imageAlt ?? selected.name} className="h-72 w-full object-cover object-top sm:h-full" />
                ) : (
                  <div className="holo-plate flex h-72 w-full items-center justify-center sm:h-full" aria-hidden="true">
                    <span className="font-display avatar-initials text-8xl font-extrabold">{selected.initials}</span>
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-3xl font-bold">{selected.name}</h3>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-[var(--emerald)]">{selected.role}</p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--gold)]">{selected.tagline}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close profile"
                    onClick={() => setSelected(null)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-lg"
                  >
                    ✕
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{selected.bio}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{selected.detail}</p>
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  {selected.stats.map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-[rgba(16,185,129,0.35)] bg-[rgba(5,5,10,0.62)] p-3">
                      <dt className="text-[10px] uppercase tracking-widest text-[var(--dim)]">{label}</dt>
                      <dd className="mt-0.5 font-semibold text-[var(--gold)]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {selected.traits.map((trait) => (
                    <span key={trait} className="rounded-full border border-[rgba(207,175,90,0.65)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--gold)]">
                      {trait}
                    </span>
                  ))}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
                  <span className="font-semibold text-[var(--text)]">Presence.</span> {selected.presence}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                  <span className="font-semibold text-[var(--text)]">Garment notes.</span> {selected.garmentNote}
                </p>
                <div className="mt-4 border-t border-[rgba(16,185,129,0.35)] pt-3">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[var(--dim)]">Track record</p>
                  <ul className="mt-2 space-y-1.5 text-sm text-[var(--dim)]">
                    {selected.trackRecord.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-[var(--gold)]" aria-hidden="true">◆</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {selected.lanes.map((l) => (
                    <span key={l} className="rounded-full border border-[rgba(16,185,129,0.65)] px-2 py-0.5 text-[11px] text-[var(--neon)]">
                      {l}
                    </span>
                  ))}
                </p>
                <div className="mt-6 flex flex-wrap gap-3 pb-safe">
                  <button
                    type="button"
                    className="gold-glow rounded-full bg-[var(--emerald)] px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[var(--obsidian)]"
                    onClick={() => {
                      const model = selected;
                      setSelected(null);
                      bookCastingCall(model);
                    }}
                  >
                    Book a Casting Call
                  </button>
                  <button
                    type="button"
                    aria-pressed={shortlist.includes(selected.key)}
                    className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold"
                    onClick={() => toggle.mutate(selected.key)}
                  >
                    {shortlist.includes(selected.key) ? "★ Shortlisted" : "☆ Shortlist"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

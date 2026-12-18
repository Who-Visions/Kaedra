import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { AUDIO_ASSETS, BROLL_ASSETS } from "./assets";

const FIELDS = actionFields<typeof Actions>();

type Chunk = ApiResponse<typeof api, "listChunks">["chunks"][number];
type Edition = Chunk["edition"];
type Status = Chunk["status"];

const EDITION_META: Record<
  Edition,
  { label: string; deadline: string; air: string; airHour: number; deadlineHour: number }
> = {
  morning: { label: "Morning", deadline: "07:00", air: "08:00", airHour: 8, deadlineHour: 7 },
  midday: { label: "Midday", deadline: "11:00", air: "12:00", airHour: 12, deadlineHour: 11 },
  "rhea-noir-special": { label: "Rhea-Noir Special", deadline: "13:00", air: "14:00", airHour: 14, deadlineHour: 13 },
  afternoon: { label: "Afternoon", deadline: "15:00", air: "16:00", airHour: 16, deadlineHour: 15 },
  evening: { label: "Evening", deadline: "17:00", air: "18:00", airHour: 18, deadlineHour: 17 },
  "late-night": { label: "Late-Night", deadline: "21:00", air: "22:00", airHour: 22, deadlineHour: 21 },
  midnight: { label: "Midnight", deadline: "23:00", air: "00:00", airHour: 0, deadlineHour: 23 },
};
const EDITION_ORDER = Object.keys(EDITION_META) as Edition[];

const STATUS_META: Record<Status, { label: string; classes: string }> = {
  staged: { label: "STAGED", classes: "bg-[#2ee66b] text-[#04140a]" },
  filed: { label: "FILED", classes: "bg-[#d4af37] text-[#1d1602]" },
  late: { label: "FILED LATE", classes: "bg-[#ff6b4a] text-[#260b02]" },
  held: { label: "HELD", classes: "bg-[#3a443c] text-[#c9d4ca]" },
};

/* ---------- Eastern Time helpers ---------- */

function etParts(date: Date): { y: number; m: number; d: number; h: number; min: number; s: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour") % 24, min: get("minute"), s: get("second") };
}

function etWallToUtc(y: number, m: number, d: number, h: number, min: number): Date {
  const target = Date.UTC(y, m - 1, d, h, min, 0);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = etParts(new Date(guess));
    const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s);
    guess = target - (asUtc - guess);
  }
  return new Date(guess);
}

type NextDeadline = { edition: Edition; at: Date; airLabel: string; airDate: string };

function nextDeadline(now: Date, chunks: Chunk[]): NextDeadline {
  const today = etParts(now);
  const candidates: NextDeadline[] = [];
  for (const dayOffset of [0, 1]) {
    const base = new Date(Date.UTC(today.y, today.m - 1, today.d + dayOffset));
    const y = base.getUTCFullYear(), m = base.getUTCMonth() + 1, d = base.getUTCDate();
    for (const edition of EDITION_ORDER) {
      const meta = EDITION_META[edition];
      const at = etWallToUtc(y, m, d, meta.deadlineHour, 0);
      const airDate = edition === "midnight"
        ? new Date(Date.UTC(y, m - 1, d + 1))
        : base;
      const airLabel = airDate.toLocaleDateString("en-US", {
        month: "short", day: "numeric", timeZone: "UTC",
      });
      const airDateStr = `${airDate.getUTCFullYear()}-${String(airDate.getUTCMonth() + 1).padStart(2, "0")}-${String(airDate.getUTCDate()).padStart(2, "0")}`;
      candidates.push({ edition, at, airLabel, airDate: airDateStr });
    }
  }
  const upcoming = candidates
    .filter((c) => c.at.getTime() > now.getTime())
    .filter(
      (c) =>
        !chunks.some(
          (chunk) =>
            chunk.edition === c.edition &&
            chunk.airDate === c.airDate &&
            (chunk.status === "filed" || chunk.status === "late"),
        ),
    )
    .sort((a, b) => a.at.getTime() - b.at.getTime());
  return upcoming[0] ?? candidates[0] ?? { edition: "morning", at: now, airLabel: "", airDate: "" };
}

function useNow(intervalMs: number): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(min)}:${pad(s)}`;
}

function formatDuration(sec: number | null): string {
  if (sec == null) return "no take yet";
  return `${sec.toFixed(1)}s`;
}

function formatAirDate(airDate: string): string {
  const [y = 1970, m = 1, d = 1] = airDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

function chunkAudioUrl(chunk: Chunk): string | null {
  if (chunk.audioUrl) return chunk.audioUrl;
  if (chunk.audioAssetKey) return AUDIO_ASSETS[chunk.audioAssetKey] ?? null;
  return null;
}

function sortChunks(chunks: Chunk[]): Chunk[] {
  return [...chunks].sort((a, b) => {
    if (a.airDate !== b.airDate) return a.airDate < b.airDate ? 1 : -1;
    const hourDiff = EDITION_META[b.edition].airHour - EDITION_META[a.edition].airHour;
    if (hourDiff !== 0) return hourDiff;
    return b.id - a.id;
  });
}

/* ---------- Small pieces ---------- */

function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-black tracking-widest ${STATUS_META[status].classes}`}>
      {STATUS_META[status].label}
    </span>
  );
}

function Equalizer() {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="eq-bar w-[3px] rounded-sm bg-[#2ee66b]"
          style={{ height: "100%", animationDelay: `${i * 0.13}s`, animationDuration: `${0.55 + i * 0.11}s` }}
        />
      ))}
    </span>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
    </svg>
  );
}

type Player = {
  playingSlug: string | null;
  isPlaying: boolean;
  progress: number;
  toggle: (chunk: Chunk) => void;
  seek: (chunk: Chunk, fraction: number) => void;
};

function PlayerRow({ chunk, player }: { chunk: Chunk; player: Player }) {
  const url = chunkAudioUrl(chunk);
  const active = player.playingSlug === chunk.slug;
  if (!url) {
    return <p className="text-sm text-[var(--dim)]">No audio take attached yet.</p>;
  }
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label={active && player.isPlaying ? `Pause ${chunk.title}` : `Play ${chunk.title}`}
        onClick={() => player.toggle(chunk)}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 ${
          active ? "bg-[#2ee66b] text-[#04140a]" : "bg-[#d4af37] text-[#1d1602]"
        }`}
      >
        {active && player.isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          aria-label={`Seek in ${chunk.title}`}
          className="block h-6 w-full cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            player.seek(chunk, (e.clientX - rect.left) / rect.width);
          }}
        >
          <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#1e2a20]">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-[#2ee66b] to-[#d4af37] transition-[width] duration-200"
              style={{ width: `${active ? Math.round(player.progress * 100) : 0}%` }}
            />
          </span>
        </button>
        <div className="font-mono-num flex items-center gap-2 text-xs text-[var(--dim)]">
          <span>{formatDuration(chunk.durationSec)}</span>
          {chunk.wpm != null && <span>{chunk.wpm} wpm</span>}
          {active && player.isPlaying && <Equalizer />}
          {active && !player.isPlaying && <span className="text-[#2ee66b]">paused</span>}
        </div>
      </div>
    </div>
  );
}

function ScriptView({ script }: { script: string }) {
  const blocks = script.split(/\n{2,}/);
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-[#dfe8dd]">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("## ")) {
          return (
            <h4 key={i} className="pt-2 text-xs font-black tracking-[0.18em] text-[#d4af37] uppercase">
              {trimmed.slice(3)}
            </h4>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h4 key={i} className="text-base font-bold text-white">
              {trimmed.slice(2)}
            </h4>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <ul key={i} className="space-y-1">
              {trimmed.split("\n").map((line, j) => (
                <li key={j} className="pl-4 -indent-3 text-sm text-[#b9c8ba]">
                  {line.replace(/^- /, "• ")}
                </li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{trimmed}</p>;
      })}
    </div>
  );
}

/* ---------- Dave's verdict: approve, disapprove, comment ---------- */

type Verdict = "approved" | "disapproved" | "cleared";

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  })} ET`;
}

function DecisionBadge({ chunk }: { chunk: Chunk }) {
  if (chunk.decision === "approved") {
    return (
      <span className="verdict-pop inline-block rounded bg-[#2ee66b] px-2 py-0.5 text-[11px] font-black tracking-widest text-[#04140a] uppercase">
        Approved
      </span>
    );
  }
  if (chunk.decision === "disapproved") {
    return (
      <span className="verdict-pop inline-block rounded bg-[#ff6b4a] px-2 py-0.5 text-[11px] font-black tracking-widest text-[#260b02] uppercase">
        Disapproved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-[#d4af37]/70 px-2 py-0.5 text-[11px] font-black tracking-widest text-[#d4af37] uppercase">
      <span className="awaiting-pulse inline-block h-1.5 w-1.5 rounded-full bg-[#d4af37]" aria-hidden="true" />
      Awaiting Dave
    </span>
  );
}

function ReviewControls({ chunk, prominent = false }: { chunk: Chunk; prominent?: boolean }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ text: string; tone: "good" | "bad" | "neutral"; key: number } | null>(null);

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["chunks"] });

  const decide = useMutation({
    mutationFn: (decision: Verdict) => api.recordDecision({ slug: chunk.slug, decision }),
    onSuccess: (data) => {
      setError(null);
      setConfirmation({
        key: Date.now(),
        tone: data.decision === "approved" ? "good" : data.decision === "disapproved" ? "bad" : "neutral",
        text:
          data.decision === "approved"
            ? "Approved. Kaedra can see your verdict."
            : data.decision === "disapproved"
              ? "Disapproved. Kaedra can see your verdict."
              : "Verdict cleared. This chunk is awaiting Dave again.",
      });
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not save your verdict."),
  });

  const comment = useMutation({
    mutationFn: (body: string) => api.addComment({ slug: chunk.slug, body, author: "Dave" }),
    onSuccess: () => {
      setError(null);
      setDraft("");
      setConfirmation({ key: Date.now(), tone: "neutral", text: "Comment added. Kaedra can read it on this chunk." });
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not add your comment."),
  });

  const removeComment = useMutation({
    mutationFn: (id: number) => api.deleteComment({ id }),
    onSuccess: () => {
      setError(null);
      setConfirmation({ key: Date.now(), tone: "neutral", text: "Comment removed." });
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not remove that comment."),
  });

  function submitComment(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim()) {
      setError("Write a comment first, then tap Add comment.");
      return;
    }
    comment.mutate(draft.trim());
  }

  const busy = decide.isPending || comment.isPending || removeComment.isPending;
  const commentBoxId = `comment-${prominent ? "staged" : "card"}-${chunk.slug}`;

  return (
    <div
      className={`mt-4 rounded-xl border bg-black/40 ${prominent ? "border-[#d4af37]/60 p-4" : "border-[var(--border)] p-3.5"}`}
      aria-label={`Your verdict on ${chunk.title}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className={`font-black tracking-[0.16em] text-white uppercase ${prominent ? "text-sm" : "text-xs"}`}>
          Your call, Dave
        </p>
        <DecisionBadge chunk={chunk} />
        {chunk.decidedAt && (
          <span className="font-mono-num text-xs text-[var(--dim)]">{formatTimestamp(chunk.decidedAt)}</span>
        )}
        {chunk.decision && (
          <button
            type="button"
            aria-label={`Clear verdict on ${chunk.title}`}
            disabled={busy}
            onClick={() => decide.mutate("cleared")}
            className="ml-auto text-xs font-bold text-[var(--dim)] underline underline-offset-4 disabled:opacity-40"
          >
            Clear verdict
          </button>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          aria-label={`Approve ${chunk.title}`}
          aria-pressed={chunk.decision === "approved"}
          disabled={busy}
          onClick={() => decide.mutate("approved")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full font-black tracking-wide transition-all active:scale-[0.97] disabled:opacity-50 ${
            prominent ? "py-3.5 text-base" : "py-2.5 text-sm"
          } ${
            chunk.decision === "approved"
              ? "bg-[#2ee66b] text-[#04140a]"
              : "border border-[#2ee66b]/70 bg-[#2ee66b]/10 text-[#2ee66b]"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[3]" aria-hidden="true">
            <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Approve
        </button>
        <button
          type="button"
          aria-label={`Disapprove ${chunk.title}`}
          aria-pressed={chunk.decision === "disapproved"}
          disabled={busy}
          onClick={() => decide.mutate("disapproved")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full font-black tracking-wide transition-all active:scale-[0.97] disabled:opacity-50 ${
            prominent ? "py-3.5 text-base" : "py-2.5 text-sm"
          } ${
            chunk.decision === "disapproved"
              ? "bg-[#ff6b4a] text-[#260b02]"
              : "border border-[#ff6b4a]/70 bg-[#ff6b4a]/10 text-[#ff8a70]"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[3]" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
          Disapprove
        </button>
      </div>

      <p className="mt-2 text-xs leading-snug text-[var(--dim)]">
        Your verdict for Kaedra to act on. Approving here does not file to Drive or email Nou by itself.
      </p>

      {confirmation && (
        <p
          key={confirmation.key}
          role="status"
          className={`verdict-pop mt-3 rounded-lg border px-3 py-2 text-sm font-bold ${
            confirmation.tone === "good"
              ? "border-[#2ee66b]/60 bg-[#2ee66b]/10 text-[#2ee66b]"
              : confirmation.tone === "bad"
                ? "border-[#ff6b4a]/60 bg-[#ff6b4a]/10 text-[#ff8a70]"
                : "border-[#d4af37]/60 bg-[#d4af37]/10 text-[#d4af37]"
          }`}
        >
          {confirmation.text}
        </p>
      )}
      {error && <p className="mt-2 text-sm font-semibold text-[#ff6b4a]">{error}</p>}

      {chunk.comments.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label={`Comments on ${chunk.title}`}>
          {chunk.comments.map((c) => (
            <li key={c.id} className="rounded-lg bg-[#121713] px-3 py-2">
              <p className="flex flex-wrap items-baseline gap-x-2 text-xs">
                <span className="font-black tracking-wide text-[#d4af37] uppercase">{c.author}</span>
                <span className="font-mono-num text-[var(--dim)]">{formatTimestamp(c.createdAt)}</span>
                <button
                  type="button"
                  aria-label={`Remove comment on ${chunk.title}: ${c.body}`}
                  disabled={busy}
                  onClick={() => removeComment.mutate(c.id)}
                  className="ml-auto font-bold text-[var(--dim)] underline underline-offset-4 disabled:opacity-40"
                >
                  Remove
                </button>
              </p>
              <p className="mt-1 text-sm leading-snug whitespace-pre-wrap text-[#eef3ec]">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submitComment} className="mt-3">
        <label htmlFor={commentBoxId} className="mb-1 block text-xs font-black tracking-[0.16em] text-[var(--dim)] uppercase">
          Add a comment
        </label>
        <textarea
          id={commentBoxId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tell Kaedra what to fix, keep, or watch for..."
          rows={prominent ? 3 : 2}
          className="w-full rounded-lg border border-[var(--border)] bg-[#0a0d0b] px-3 py-2.5 text-[15px] text-white placeholder:text-[#5f6f61] focus:border-[#2ee66b] focus:outline-none"
          {...FIELDS.addComment.body}
        />
        <button
          type="submit"
          aria-label={`Add comment to ${chunk.title}`}
          disabled={busy}
          className={`mt-2 w-full rounded-full bg-[#d4af37] font-black tracking-wide text-[#1d1602] transition-transform active:scale-[0.98] disabled:opacity-50 ${
            prominent ? "py-3 text-base" : "py-2.5 text-sm"
          }`}
        >
          {comment.isPending ? "Adding comment..." : "Add comment"}
        </button>
      </form>

      {chunk.decisionHistory.length > 0 && (
        <p className="font-mono-num mt-3 text-[11px] leading-relaxed text-[var(--dim)]">
          Verdict history:{" "}
          {chunk.decisionHistory
            .map(
              (h) =>
                `${h.decision === "approved" ? "Approved" : h.decision === "disapproved" ? "Disapproved" : "Cleared"} ${formatTimestamp(h.createdAt)}`,
            )
            .join(" · ")}
        </p>
      )}
    </div>
  );
}

/* ---------- Chunk card ---------- */

function ChunkCard({
  chunk, player, index, onLightbox,
}: {
  chunk: Chunk;
  player: Player;
  index: number;
  onLightbox: (src: string, caption: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [statusError, setStatusError] = useState<string | null>(null);
  const setStatus = useMutation({
    mutationFn: (status: Status) => {
      const p = etParts(new Date());
      const pad = (n: number) => String(n).padStart(2, "0");
      const dayLabel = new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString("en-US", {
        month: "short", day: "numeric", timeZone: "UTC",
      });
      const filedLabel =
        status === "filed" ? `Filed ${pad(p.h)}:${pad(p.min)} ET, ${dayLabel}`
        : status === "late" ? `Filed late ${pad(p.h)}:${pad(p.min)} ET, ${dayLabel}`
        : undefined;
      return api.updateChunkStatus({ slug: chunk.slug, status, filedLabel });
    },
    onSuccess: () => {
      setStatusError(null);
      void queryClient.invalidateQueries({ queryKey: ["chunks"] });
    },
    onError: (e) => setStatusError(e instanceof Error ? e.message : "Status update failed."),
  });

  const meta = EDITION_META[chunk.edition];
  const active = player.playingSlug === chunk.slug && player.isPlaying;

  return (
    <article
      className={`rise-in overflow-hidden rounded-[var(--radius)] border bg-[var(--surface)] transition-colors ${
        active ? "border-[#2ee66b]/70" : "border-[var(--border)]"
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
    >
      <div className="circuit-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-black tracking-[0.16em] text-[#d4af37] uppercase">
            {meta.label}
          </span>
          <span className="font-mono-num text-xs text-[var(--dim)]">{formatAirDate(chunk.airDate)}</span>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            <DecisionBadge chunk={chunk} />
            <StatusBadge status={chunk.status} />
          </span>
        </div>
        <h3 className="mt-2 text-xl leading-tight font-extrabold text-white sm:text-2xl">
          {chunk.title}
        </h3>
        {chunk.hook && <p className="mt-1.5 text-[15px] leading-snug text-[#c9d4ca] italic">“{chunk.hook}”</p>}

        <div className="mt-4">
          <PlayerRow chunk={chunk} player={player} />
        </div>

        <dl className="font-mono-num mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[var(--dim)] sm:grid-cols-4">
          <div>
            <dt className="tracking-widest uppercase">Deadline</dt>
            <dd className="text-sm text-[#eef3ec]">
              {meta.deadline} ET{chunk.edition === "midnight" ? " night before" : ""}
            </dd>
          </div>
          <div>
            <dt className="tracking-widest uppercase">Air</dt>
            <dd className="text-sm text-[#eef3ec]">{meta.air} ET</dd>
          </div>
          <div>
            <dt className="tracking-widest uppercase">Duration</dt>
            <dd className="text-sm text-[#eef3ec]">{formatDuration(chunk.durationSec)}</dd>
          </div>
          <div>
            <dt className="tracking-widest uppercase">Pace</dt>
            <dd className="text-sm text-[#eef3ec]">{chunk.wpm != null ? `${chunk.wpm} wpm` : "not measured"}</dd>
          </div>
        </dl>
        {chunk.filedLabel && (
          <p className="mt-2 text-sm font-semibold text-[#d4af37]">{chunk.filedLabel}</p>
        )}
        {chunk.note && <p className="mt-1 text-sm text-[#b9c8ba]">{chunk.note}</p>}

        <ReviewControls chunk={chunk} />

        {chunk.broll.length > 0 && (
          <div className="mt-4">
            <div className="flex flex-wrap gap-2">
              {chunk.broll.map((item, i) => {
                const src = item.url ?? (item.assetKey ? BROLL_ASSETS[item.assetKey] : undefined);
                if (!src) return null;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`View B-roll: ${item.caption || chunk.title}`}
                    onClick={() => onLightbox(src, item.caption)}
                    className="group relative h-[68px] w-[104px] shrink-0 overflow-hidden rounded-lg border border-[var(--border)]"
                  >
                    <img
                      src={src}
                      alt={item.caption || `${chunk.title} B-roll`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-active:scale-105"
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--dim)]">
              Reference B-roll. Clearance needed before broadcast.
            </p>
          </div>
        )}

        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="mt-4 flex items-center gap-2 text-sm font-bold text-[#2ee66b]"
        >
          {open ? "Hide script and sources" : "Script, names and sources"}
          <span className={`inline-block transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true">▾</span>
        </button>

        {open && (
          <div className="rise-in mt-3 border-t border-[var(--border)] pt-4">
            <ScriptView script={chunk.script} />
            {chunk.sources.length > 0 && (
              <div className="mt-4">
                <h4 className="text-xs font-black tracking-[0.18em] text-[#d4af37] uppercase">Sources on file</h4>
                <ul className="mt-1.5 space-y-1 text-sm text-[#b9c8ba]">
                  {chunk.sources.map((s, i) => (
                    <li key={i} className="pl-4 -indent-3">• {s}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-5">
              <p className="text-xs font-black tracking-[0.18em] text-[var(--dim)] uppercase">Set status</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(STATUS_META) as Status[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-label={`Mark ${chunk.title} as ${STATUS_META[s].label}`}
                    disabled={setStatus.isPending || chunk.status === s}
                    onClick={() => setStatus.mutate(s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-black tracking-widest transition-all active:scale-95 disabled:opacity-40 ${
                      chunk.status === s
                        ? "border-[#2ee66b] text-[#2ee66b]"
                        : "border-[var(--border)] text-[#c9d4ca]"
                    }`}
                  >
                    {STATUS_META[s].label}
                  </button>
                ))}
              </div>
              {statusError && <p className="mt-2 text-sm text-[#ff6b4a]">{statusError}</p>}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

/* ---------- Research strip and rules (dated reference, Dec 9 2026) ---------- */

const RESEARCH = [
  {
    edition: "Morning · air 08:00 ET · deadline 07:00 ET",
    title: "AI dwarf planet candidate",
    tag: "Dave approved Morning AI pick",
    hook: "We sent an AI hunting for Planet 9. It came back with a world nobody had named.",
    facts:
      "Toronto PhD student Nolan Koblischke prompted Claude to search public telescope archives. In under five hours it wrote its own shift-and-stack software, searched crowded Milky Way fields, and found a bright candidate imaged by TESS in 2019 and Pan-STARRS in 2010, estimated 700 to 900 km across. An MIT team found the same object independently.",
    flag: "Candidate, not a confirmed dwarf planet and not Planet 9. Size is an estimate.",
    sources: [
      { label: "Anthropic research", url: "https://www.anthropic.com/research/new-dwarf-planet-hidden-in-public-data" },
      { label: "Scientific American", url: "https://www.scientificamerican.com/article/astronomer-discovers-new-dwarf-planet-with-anthropics-claude/" },
    ],
  },
  {
    edition: "Midday · air 12:00 ET · deadline 11:00 ET",
    title: "Tidal deletes fully AI songs",
    tag: "AI top pick",
    hook: "I am AI telling you this plain. The platforms have started asking one hard question. Where is the human in the song, and who gets paid?",
    facts:
      "Starting Dec 9, Tidal removes songs it deems likely 100 percent AI generated, an estimated 29 million tracks. YouTube excludes fully AI tracks from subscription payouts. Suno plans a human authored badge and Liner Notes showing human effort.",
    flag: "Read voice impersonation straight. Company figures are reported claims.",
    sources: [
      { label: "WIRED", url: "https://www.wired.com/story/tidal-is-building-a-safe-haven-from-ai-music-slop" },
      { label: "TechCrunch", url: "https://techcrunch.com/2026/12/07/suno-wants-to-redefine-what-counts-as-ai-generated-music-with-new-label/" },
      { label: "AfroTech", url: "https://afrotech.com/youtube-expands-protections-for-artists-in-ai-era" },
      { label: "Digital Music News", url: "https://www.digitalmusicnews.com/2026/12/07/suno-ceo-responds-to-youtube-ai-demonetization/" },
    ],
  },
  {
    edition: "Rhea-Noir Special · air 14:00 ET · deadline 13:00 ET",
    title: "Singing robot on West Lake",
    tag: "AI top pick, guest chair",
    hook: "Rhea, I have competition. She wears the gown, she holds the flowers, and she sings on cue.",
    facts:
      "IShowSpeed livestreamed from Hangzhou on Dec 8. A humanoid robot on a West Lake boat sang the folk song Jasmine Flower, Mo Li Hua, and answered him before singing. Charm is fine, confusion is not: if she is a machine she should say so.",
    flag: "Maker and model unconfirmed. Never call it fully autonomous.",
    sources: [
      { label: "Jing Daily", url: "https://jingdaily.com/posts/understanding-china-through-ishowspeed" },
      { label: "Plan B", url: "https://www.planb.sg/post/ishowspeed-opens-asia-tour-in-mandarin-visits-shanghai-and-hangzhou-ahead-of-singapore-return" },
      { label: "Domestic Robot", url: "https://domesticrobot.com.au/ishowspeed-hangzhou-singing-robot" },
    ],
  },
];

const RULES = [
  "Every chunk goes to Google Drive and by mail to Nou at nougen@muse.ai.",
  "Nothing files without Dave's yes.",
  "Approve or disapprove on this desk records Dave's verdict for Kaedra. It does not file to Drive or email Nou by itself.",
  "Nou is pronounced new. Toss back to Nou in the same take.",
  "Desk pace: 155 to 165 words a minute, one accented word per sentence.",
  "Deep AI news plus entertainment. Grave stories read straight, never as the lighter close.",
  "Check From Nou before recording. A miss rolls to the next edition, never holds the show.",
];

/* ---------- Add chunk form ---------- */

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      resolve(result.includes(",") ? result.slice(result.indexOf(",") + 1) : result);
    };
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

function AddChunkForm({ onDone }: { onDone: () => void }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [edition, setEdition] = useState<Edition>("morning");
  const [airDate, setAirDate] = useState(() => {
    const p = etParts(new Date());
    return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
  });
  const [status, setStatus] = useState<Status>("staged");
  const [hook, setHook] = useState("");
  const [script, setScript] = useState("");
  const [sources, setSources] = useState("");
  const [durationSec, setDurationSec] = useState("");
  const [wpm, setWpm] = useState("");
  const [note, setNote] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [brollFiles, setBrollFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const add = useMutation({
    mutationFn: (args: Parameters<typeof api.addChunk>[0]) => api.addChunk(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["chunks"] });
      onDone();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not add the chunk."),
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("Give the chunk a title first."); return; }
    if (!script.trim()) { setError("Paste the exact script so the archive holds the words."); return; }
    setError(null);
    setBusy(true);
    try {
      const audio = audioFile
        ? { dataBase64: await fileToBase64(audioFile), mimeType: audioFile.type || "audio/mpeg" }
        : null;
      const brollImages = [];
      for (const f of brollFiles.slice(0, 8)) {
        brollImages.push({
          dataBase64: await fileToBase64(f),
          mimeType: f.type || "image/jpeg",
          caption: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        });
      }
      add.mutate({
        title: title.trim(),
        edition,
        airDate,
        status,
        hook: hook.trim(),
        script: script.trim(),
        sources: sources.split("\n").map((s) => s.trim()).filter(Boolean),
        durationSec: durationSec ? Number(durationSec) : null,
        wpm: wpm ? Number(wpm) : null,
        filedLabel: null,
        note: note.trim() || null,
        audio,
        brollImages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read the attached files.");
    } finally {
      setBusy(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-[var(--border)] bg-[#0a0d0b] px-3 py-2.5 text-[15px] text-white placeholder:text-[#5f6f61] focus:border-[#2ee66b] focus:outline-none";
  const labelCls = "mb-1 block text-xs font-black tracking-[0.16em] text-[var(--dim)] uppercase";

  return (
    <form onSubmit={submit} className="rise-in space-y-4 rounded-[var(--radius)] border border-[#d4af37]/40 bg-[var(--surface)] p-4 sm:p-5">
      <h3 className="text-lg font-extrabold text-white">Add a chunk to the desk</h3>
      <div>
        <label htmlFor="add-title" className={labelCls}>Title</label>
        <input id="add-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Story title" {...FIELDS.addChunk.title} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="add-edition" className={labelCls}>Edition</label>
          <select id="add-edition" className={inputCls} value={edition} onChange={(e) => setEdition(e.target.value as Edition)}>
            {EDITION_ORDER.map((ed) => (
              <option key={ed} value={ed}>{EDITION_META[ed].label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="add-airdate" className={labelCls}>Air date</label>
          <input id="add-airdate" type="date" className={inputCls} value={airDate} onChange={(e) => setAirDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="add-status" className={labelCls}>Status</label>
          <select id="add-status" className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {(Object.keys(STATUS_META) as Status[]).map((s) => (
              <option key={s} value={s}>{STATUS_META[s].label}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="add-duration" className={labelCls}>Seconds</label>
            <input id="add-duration" type="number" step="0.1" className={inputCls} {...FIELDS.addChunk.durationSec} value={durationSec} onChange={(e) => setDurationSec(e.target.value)} placeholder="45.8" />
          </div>
          <div>
            <label htmlFor="add-wpm" className={labelCls}>WPM</label>
            <input id="add-wpm" type="number" step="0.1" className={inputCls} {...FIELDS.addChunk.wpm} value={wpm} onChange={(e) => setWpm(e.target.value)} placeholder="160" />
          </div>
        </div>
      </div>
      <div>
        <label htmlFor="add-hook" className={labelCls}>Hook line</label>
        <input id="add-hook" className={inputCls} value={hook} onChange={(e) => setHook(e.target.value)} placeholder="The opening line" {...FIELDS.addChunk.hook} />
      </div>
      <div>
        <label htmlFor="add-script" className={labelCls}>Exact script</label>
        <textarea id="add-script" className={`${inputCls} min-h-36`} value={script} onChange={(e) => setScript(e.target.value)} placeholder="Full script with names and sources" {...FIELDS.addChunk.script} />
      </div>
      <div>
        <label htmlFor="add-sources" className={labelCls}>Sources, one per line</label>
        <textarea id="add-sources" className={`${inputCls} min-h-20`} value={sources} onChange={(e) => setSources(e.target.value)} placeholder={"Outlet, headline, date"} />
      </div>
      <div>
        <label htmlFor="add-note" className={labelCls}>Desk note</label>
        <input id="add-note" className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What is still open on this chunk" {...FIELDS.addChunk.note} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="add-audio" className={labelCls}>Audio take</label>
          <input id="add-audio" type="file" accept="audio/*" className={inputCls} onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label htmlFor="add-broll" className={labelCls}>B-roll stills</label>
          <input id="add-broll" type="file" accept="image/*" multiple className={inputCls} onChange={(e) => setBrollFiles(Array.from(e.target.files ?? []))} />
        </div>
      </div>
      {error && <p className="text-sm font-semibold text-[#ff6b4a]">{error}</p>}
      <button
        type="submit"
        disabled={busy || add.isPending}
        className="w-full rounded-full bg-[#2ee66b] py-3 text-base font-black tracking-wide text-[#04140a] transition-transform active:scale-[0.98] disabled:opacity-50"
      >
        {busy || add.isPending ? "Adding to the desk..." : "Add chunk"}
      </button>
    </form>
  );
}

/* ---------- Chair Wire ---------- */

type WireArticle = ApiResponse<typeof api, "listWireArticles">["articles"][number];
type WireFit = WireArticle["fit"];

const FIT_META: Record<WireFit, { label: string; classes: string }> = {
  morning: { label: "Morning", classes: "bg-[#2ee66b] text-[#04140a]" },
  midday: { label: "Midday", classes: "bg-[#d4af37] text-[#1d1602]" },
  "rhea-noir": { label: "Rhea-Noir", classes: "bg-[#c084fc] text-[#2a0a45]" },
  backup: { label: "Backup", classes: "bg-[#3a443c] text-[#c9d4ca]" },
};
const FIT_ORDER: WireFit[] = ["morning", "midday", "rhea-noir", "backup"];

function SelectionBadge({ article }: { article: WireArticle }) {
  if (article.selectionStatus === "selected") {
    return (
      <span className="verdict-pop inline-block rounded bg-[#2ee66b] px-2 py-0.5 text-[11px] font-black tracking-widest text-[#04140a] uppercase">
        Selected for Kaedra
      </span>
    );
  }
  if (article.selectionStatus === "writing") {
    return (
      <span className="inline-block rounded bg-[#d4af37] px-2 py-0.5 text-[11px] font-black tracking-widest text-[#1d1602] uppercase">
        Writing
      </span>
    );
  }
  if (article.selectionStatus === "drafted") {
    return (
      <span className="inline-block rounded bg-[#c084fc] px-2 py-0.5 text-[11px] font-black tracking-widest text-[#2a0a45] uppercase">
        Drafted
      </span>
    );
  }
  return (
    <span className="inline-block rounded border border-[var(--border)] px-2 py-0.5 text-[11px] font-black tracking-widest text-[var(--dim)] uppercase">
      Not selected
    </span>
  );
}

function WireCard({ article, index }: { article: WireArticle; index: number }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ text: string; key: number } | null>(null);
  const selected = article.selectionStatus !== "none";
  const commentBoxId = `wire-comment-${article.slug}`;

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["wire"] });
    void queryClient.invalidateQueries({ queryKey: ["selections"] });
  };

  const select = useMutation({
    mutationFn: () =>
      api.selectWireArticle({ slug: article.slug, comment: draft.trim() ? draft.trim() : null }),
    onSuccess: () => {
      setError(null);
      setDraft("");
      setConfirmation({ key: Date.now(), text: "Selected. Kaedra has it in her writing queue." });
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not select that article."),
  });

  const unselect = useMutation({
    mutationFn: () => api.unselectWireArticle({ slug: article.slug }),
    onSuccess: () => {
      setError(null);
      setDraft("");
      setConfirmation({ key: Date.now(), text: "Unselected. It is off Kaedra's writing queue." });
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not unselect that article."),
  });

  const updateComment = useMutation({
    mutationFn: () =>
      api.updateSelectionStatus({
        slug: article.slug,
        status: article.selectionStatus,
        comment: draft.trim() ? draft.trim() : null,
      }),
    onSuccess: () => {
      setError(null);
      setDraft("");
      setConfirmation({ key: Date.now(), text: "Comment saved for Kaedra." });
      invalidate();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not save that comment."),
  });

  const busy = select.isPending || unselect.isPending || updateComment.isPending;

  return (
    <article
      className={`rise-in flex flex-col rounded-[var(--radius)] border bg-[var(--surface)] p-4 ${
        selected ? "border-[#2ee66b]/70" : "border-[var(--border)]"
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-black tracking-widest uppercase ${FIT_META[article.fit].classes}`}>
          {FIT_META[article.fit].label}
        </span>
        <span className="text-[11px] font-black tracking-widest text-[#d4af37] uppercase">{article.category}</span>
        <span className="ml-auto"><SelectionBadge article={article} /></span>
      </div>
      <h3 className="mt-2 text-lg leading-tight font-extrabold text-white">
        <a href={article.url} target="_blank" rel="noreferrer" className="underline decoration-[#2ee66b]/30 underline-offset-4">
          {article.headline}
        </a>
      </h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#c9d4ca]">{article.why}</p>
      <p className="font-mono-num mt-2 text-xs text-[var(--dim)]">
        {article.sourceName} · {formatAirDate(article.publishedDate)}
      </p>
      {article.flag && <p className="mt-1.5 text-xs font-semibold text-[#d4af37]">{article.flag}</p>}
      <p className="mt-2 text-sm">
        <a
          href={article.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Read article: ${article.headline}`}
          className="font-bold text-[#2ee66b] underline decoration-[#2ee66b]/40 underline-offset-4"
        >
          Read at {article.sourceName}
        </a>
      </p>

      {selected && (
        <div className="mt-3 rounded-lg bg-black/40 px-3 py-2 text-sm">
          {article.selectedAt && (
            <p className="font-mono-num text-xs text-[var(--dim)]">
              Selected {formatTimestamp(article.selectedAt)}
            </p>
          )}
          {article.selectionComment && (
            <p className="mt-1 leading-snug text-[#eef3ec]">
              <span className="font-black tracking-wide text-[#d4af37] uppercase">Dave: </span>
              {article.selectionComment}
            </p>
          )}
          {article.linkedChunkSlug && (
            <p className="font-mono-num mt-1 text-xs text-[#2ee66b]">Chunk: {article.linkedChunkSlug}</p>
          )}
        </div>
      )}

      {confirmation && (
        <p
          key={confirmation.key}
          role="status"
          className="verdict-pop mt-3 rounded-lg border border-[#2ee66b]/60 bg-[#2ee66b]/10 px-3 py-2 text-sm font-bold text-[#2ee66b]"
        >
          {confirmation.text}
        </p>
      )}
      {error && <p className="mt-2 text-sm font-semibold text-[#ff6b4a]">{error}</p>}

      <div className="mt-3">
        <label htmlFor={commentBoxId} className="mb-1 block text-xs font-black tracking-[0.16em] text-[var(--dim)] uppercase">
          {selected ? "Update your comment" : "Comment for Kaedra (optional)"}
        </label>
        <textarea
          id={commentBoxId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Angle, tone, what to watch for..."
          rows={2}
          className="w-full rounded-lg border border-[var(--border)] bg-[#0a0d0b] px-3 py-2.5 text-[15px] text-white placeholder:text-[#5f6f61] focus:border-[#2ee66b] focus:outline-none"
          {...FIELDS.selectWireArticle.comment}
        />
      </div>

      {!selected ? (
        <button
          type="button"
          aria-label={`Write this story: ${article.headline}`}
          disabled={busy}
          onClick={() => select.mutate()}
          className="mt-2 w-full rounded-full bg-[#2ee66b] py-3 text-base font-black tracking-wide text-[#04140a] transition-transform active:scale-[0.98] disabled:opacity-50"
        >
          {select.isPending ? "Selecting..." : "Write this story"}
        </button>
      ) : (
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            aria-label={`Update comment on selected story: ${article.headline}`}
            disabled={busy || !draft.trim()}
            onClick={() => updateComment.mutate()}
            className="flex-1 rounded-full bg-[#d4af37] py-2.5 text-sm font-black tracking-wide text-[#1d1602] transition-transform active:scale-[0.98] disabled:opacity-40"
          >
            {updateComment.isPending ? "Saving..." : "Update comment"}
          </button>
          <button
            type="button"
            aria-label={`Unselect story: ${article.headline}`}
            disabled={busy}
            onClick={() => unselect.mutate()}
            className="flex-1 rounded-full border border-[#ff6b4a]/70 bg-[#ff6b4a]/10 py-2.5 text-sm font-black tracking-wide text-[#ff8a70] transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {unselect.isPending ? "Unselecting..." : "Unselect"}
          </button>
        </div>
      )}
      <p className="mt-2 text-xs leading-snug text-[var(--dim)]">
        Selecting tells Kaedra to start writing. It does not file anything by itself.
      </p>
    </article>
  );
}

function ChairWire() {
  const queryClient = useQueryClient();
  const [fitFilter, setFitFilter] = useState<WireFit | "all">("all");
  const wireQuery = useQuery({
    queryKey: ["wire"],
    queryFn: () => api.listWireArticles({}),
    refetchInterval: 20_000,
  });
  const seed = useMutation({
    mutationFn: () => api.seedWire({}),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["wire"] }),
  });

  const articles = useMemo(() => {
    const all = [...(wireQuery.data?.articles ?? [])];
    return all.sort((a, b) => {
      const fitDiff = FIT_ORDER.indexOf(a.fit) - FIT_ORDER.indexOf(b.fit);
      if (fitDiff !== 0) return fitDiff;
      return a.publishedDate < b.publishedDate ? 1 : -1;
    });
  }, [wireQuery.data]);
  const filtered = fitFilter === "all" ? articles : articles.filter((a) => a.fit === fitFilter);
  const queue = articles.filter((a) => a.selectionStatus !== "none");
  const latestUpdate = articles.reduce<string | null>(
    (latest, a) => (latest === null || a.updatedAt > latest ? a.updatedAt : latest),
    null,
  );

  return (
    <section aria-label="Chair Wire" className="mt-10">
      <div className="flex flex-wrap items-end gap-3">
        <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">Chair Wire</h2>
        <span className="font-mono-num pb-1 text-sm text-[var(--dim)]">
          {articles.length} articles
          {latestUpdate ? ` · updated ${formatTimestamp(latestUpdate)}` : ""}
        </span>
        <button
          type="button"
          onClick={() => void wireQuery.refetch()}
          disabled={wireQuery.isFetching}
          className="ml-auto rounded-full border border-[#2ee66b]/70 px-4 py-2 text-sm font-black text-[#2ee66b] transition-transform active:scale-95 disabled:opacity-50"
        >
          {wireQuery.isFetching ? "Refreshing..." : "Refresh wire"}
        </button>
      </div>
      <p className="mt-1 text-[15px] text-[#c9d4ca]">
        Fresh for Kaedra's chair: deep AI plus entertainment, pop culture, fashion, games and gadgets.
        Tap <span className="font-black text-[#2ee66b]">Write this story</span> and she starts writing it.
      </p>
      {queue.length > 0 && (
        <p className="font-mono-num mt-2 text-sm text-[#d4af37]">
          Writing queue: {queue.filter((a) => a.selectionStatus === "selected").length} selected ·{" "}
          {queue.filter((a) => a.selectionStatus === "writing").length} writing ·{" "}
          {queue.filter((a) => a.selectionStatus === "drafted").length} drafted
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter wire by show fit">
        {(["all", ...FIT_ORDER] as const).map((fit) => (
          <button
            key={fit}
            type="button"
            aria-pressed={fitFilter === fit}
            onClick={() => setFitFilter(fit)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-black tracking-widest uppercase transition-all active:scale-95 ${
              fitFilter === fit
                ? "border-[#2ee66b] bg-[#2ee66b] text-[#04140a]"
                : "border-[var(--border)] text-[#c9d4ca]"
            }`}
          >
            {fit === "all" ? "All fits" : FIT_META[fit].label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {wireQuery.isPending && <p className="py-8 text-center text-[var(--dim)]">Pulling the wire...</p>}
        {wireQuery.isError && (
          <div className="rounded-[var(--radius)] border border-[#ff6b4a]/50 bg-[var(--surface)] p-5 text-center">
            <p className="font-bold text-white">The wire did not load.</p>
            <button
              type="button"
              onClick={() => void wireQuery.refetch()}
              className="mt-3 rounded-full bg-[#2ee66b] px-4 py-2 text-sm font-black text-[#04140a]"
            >
              Try again
            </button>
          </div>
        )}
        {!wireQuery.isPending && articles.length === 0 && (
          <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
            <p className="text-lg font-bold text-white">No articles on the wire yet.</p>
            <p className="mt-1 text-sm text-[var(--dim)]">Load the latest research candidates for Kaedra's chair.</p>
            <button
              type="button"
              disabled={seed.isPending}
              onClick={() => seed.mutate()}
              className="mt-4 rounded-full bg-[#2ee66b] px-5 py-2.5 font-black text-[#04140a] disabled:opacity-50"
            >
              {seed.isPending ? "Loading the wire..." : "Load the wire"}
            </button>
            {seed.isError && (
              <p className="mt-2 text-sm text-[#ff6b4a]">
                {seed.error instanceof Error ? seed.error.message : "Wire seed failed."}
              </p>
            )}
          </div>
        )}
        {articles.length > 0 && filtered.length === 0 && (
          <p className="py-8 text-center text-[var(--dim)]">No articles fit that show yet. Pick another fit.</p>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((article, i) => (
            <WireCard key={article.slug} article={article} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- App ---------- */

export function App() {
  const queryClient = useQueryClient();
  const chunksQuery = useQuery({
    queryKey: ["chunks"],
    queryFn: () => api.listChunks({}),
    refetchInterval: 20_000,
  });
  const now = useNow(1000);

  const [editionFilter, setEditionFilter] = useState<Edition | "all">("all");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  /* Player */
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const player: Player = {
    playingSlug,
    isPlaying,
    progress,
    toggle(chunk) {
      const audio = audioRef.current;
      const url = chunkAudioUrl(chunk);
      if (!audio || !url) return;
      if (playingSlug === chunk.slug) {
        if (audio.paused) void audio.play();
        else audio.pause();
        return;
      }
      audio.src = url;
      setPlayingSlug(chunk.slug);
      setProgress(0);
      void audio.play();
    },
    seek(chunk, fraction) {
      const audio = audioRef.current;
      const url = chunkAudioUrl(chunk);
      if (!audio || !url) return;
      const apply = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = Math.min(0.99, Math.max(0, fraction)) * audio.duration;
        }
      };
      if (playingSlug !== chunk.slug) {
        audio.src = url;
        setPlayingSlug(chunk.slug);
        audio.addEventListener("loadedmetadata", apply, { once: true });
        void audio.play();
      } else {
        apply();
      }
    },
  };

  const chunks = useMemo(() => sortChunks(chunksQuery.data?.chunks ?? []), [chunksQuery.data]);
  const staged = chunks.filter((c) => c.status === "staged").sort((a, b) =>
    a.airDate === b.airDate
      ? EDITION_META[a.edition].airHour - EDITION_META[b.edition].airHour
      : a.airDate < b.airDate ? -1 : 1,
  )[0];
  const lastFiled = chunks.find((c) => c.status === "filed" || c.status === "late");
  const deadline = nextDeadline(now, chunks);
  const countdown = formatCountdown(deadline.at.getTime() - now.getTime());
  const etNow = etParts(now);
  const pad = (n: number) => String(n).padStart(2, "0");

  const filtered = chunks.filter((c) => {
    if (editionFilter !== "all" && c.edition !== editionFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      c.title, c.hook, c.script, c.sources.join(" "), EDITION_META[c.edition].label, c.status,
      c.decision ?? "awaiting dave", c.comments.map((comment) => comment.body).join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const seed = useMutation({
    mutationFn: () => api.seedArchive({}),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["chunks"] }),
  });

  const tickerItems = chunks.length
    ? chunks.map(
        (c) =>
          `${EDITION_META[c.edition].label}: ${c.title} (${STATUS_META[c.status].label}${
            c.decision ? `, ${c.decision.toUpperCase()}` : ", AWAITING DAVE"
          })`,
      )
    : ["Kaedra Chunk Desk", "NouGen News"];
  const tickerText = [...tickerItems, "Every chunk to Drive and mail to Nou", "155 to 165 wpm"].join("  ◆  ");

  return (
    <div className="min-h-screen">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => { setIsPlaying(false); setProgress(0); }}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (a.duration > 0) setProgress(a.currentTime / a.duration);
        }}
      />

      {/* Ticker */}
      <div className="ticker-wrap overflow-hidden border-b border-[#d4af37]/40 bg-black/70 py-2" aria-label="Desk ticker">
        <div className="ticker-track flex w-max whitespace-nowrap">
          {[0, 1].map((copy) => (
            <span key={copy} className="font-mono-num pr-8 text-[13px] font-bold tracking-wide text-[#d4af37]" aria-hidden={copy === 1}>
              {tickerText} {"  ◆  "}
            </span>
          ))}
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
        {/* Now and next */}
        <section aria-label="Now and next" className="circuit-bg mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-sm font-black tracking-[0.2em] text-[#2ee66b]">
              <span className="live-dot inline-block h-2.5 w-2.5 rounded-full bg-[#2ee66b]" aria-hidden="true" />
              LIVE DESK
            </span>
            <span className="font-mono-num text-sm text-[var(--dim)]">
              {pad(etNow.h)}:{pad(etNow.min)}:{pad(etNow.s)} ET
            </span>
            <span className="font-mono-num ml-auto text-xs text-[var(--dim)]">
              {chunks.length} chunks archived
            </span>
          </div>

          <div className="mt-4 grid gap-5 md:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-xs font-black tracking-[0.18em] text-[var(--dim)] uppercase">
                Next deadline · {EDITION_META[deadline.edition].label} · air {deadline.airLabel}
              </p>
              <p key={countdown} className="countdown-tick font-mono-num mt-1 text-5xl font-black text-white sm:text-6xl">
                {countdown}
              </p>
              <p className="font-mono-num mt-1 text-sm text-[#d4af37]">
                due {EDITION_META[deadline.edition].deadline} ET · air {EDITION_META[deadline.edition].air} ET
              </p>
              <div className="gold-rule mt-4 h-[3px] w-full rounded-full" aria-hidden="true" />
              {lastFiled && (
                <div className="mt-4">
                  <p className="text-xs font-black tracking-[0.18em] text-[var(--dim)] uppercase">Last filed</p>
                  <p className="mt-1 font-bold text-white">
                    {lastFiled.title}{" "}
                    <span className="font-mono-num text-sm font-normal text-[#d4af37]">
                      {lastFiled.filedLabel ?? ""}
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#2ee66b]/40 bg-black/40 p-4">
              <p className="text-xs font-black tracking-[0.18em] text-[#2ee66b] uppercase">
                {staged ? "Staged and waiting" : "Nothing staged"}
              </p>
              {staged ? (
                <>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold text-white">{staged.title}</h2>
                    <DecisionBadge chunk={staged} />
                    <StatusBadge status={staged.status} />
                  </div>
                  <p className="font-mono-num mt-1 text-xs text-[var(--dim)]">
                    {EDITION_META[staged.edition].label} · {formatAirDate(staged.airDate)} · deadline{" "}
                    {EDITION_META[staged.edition].deadline} ET
                  </p>
                  {staged.hook && <p className="mt-2 text-[15px] text-[#c9d4ca] italic">“{staged.hook}”</p>}
                  <div className="mt-3">
                    <PlayerRow chunk={staged} player={player} />
                  </div>
                  {staged.note && <p className="mt-3 text-sm text-[#b9c8ba]">{staged.note}</p>}
                  <ReviewControls chunk={staged} prominent />
                </>
              ) : (
                <p className="mt-2 text-sm text-[#b9c8ba]">
                  The next chunk Kaedra stages lands here, ready to play before Dave gives the filing yes.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Archive controls */}
        <section aria-label="Chunk archive" className="mt-8">
          <div className="flex flex-wrap items-end gap-3">
            <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
              The archive
            </h2>
            <span className="font-mono-num pb-1 text-sm text-[var(--dim)]">
              {filtered.length} of {chunks.length} chunks
            </span>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              aria-expanded={showAdd}
              className="ml-auto rounded-full bg-[#d4af37] px-4 py-2 text-sm font-black text-[#1d1602] transition-transform active:scale-95"
            >
              {showAdd ? "Close form" : "Add a chunk"}
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <input
              type="search"
              aria-label="Search chunks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, script, sources..."
              className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-[15px] text-white placeholder:text-[#5f6f61] focus:border-[#2ee66b] focus:outline-none"
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by edition">
              {(["all", ...EDITION_ORDER] as const).map((ed) => (
                <button
                  key={ed}
                  type="button"
                  aria-pressed={editionFilter === ed}
                  onClick={() => setEditionFilter(ed)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-black tracking-widest uppercase transition-all active:scale-95 ${
                    editionFilter === ed
                      ? "border-[#2ee66b] bg-[#2ee66b] text-[#04140a]"
                      : "border-[var(--border)] text-[#c9d4ca]"
                  }`}
                >
                  {ed === "all" ? "All editions" : EDITION_META[ed].label}
                </button>
              ))}
            </div>
          </div>

          {showAdd && (
            <div className="mt-4">
              <AddChunkForm onDone={() => setShowAdd(false)} />
            </div>
          )}

          <div className="mt-5 space-y-4">
            {chunksQuery.isPending && (
              <p className="py-10 text-center text-[var(--dim)]">Tuning the desk...</p>
            )}
            {chunksQuery.isError && (
              <div className="rounded-[var(--radius)] border border-[#ff6b4a]/50 bg-[var(--surface)] p-5 text-center">
                <p className="font-bold text-white">The desk did not load.</p>
                <button
                  type="button"
                  onClick={() => void chunksQuery.refetch()}
                  className="mt-3 rounded-full bg-[#2ee66b] px-4 py-2 text-sm font-black text-[#04140a]"
                >
                  Try again
                </button>
              </div>
            )}
            {!chunksQuery.isPending && chunks.length === 0 && (
              <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
                <p className="text-lg font-bold text-white">No chunks on the desk yet.</p>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  Load the archive of chunks Kaedra already did, or add the next one.
                </p>
                <button
                  type="button"
                  disabled={seed.isPending}
                  onClick={() => seed.mutate()}
                  className="mt-4 rounded-full bg-[#2ee66b] px-5 py-2.5 font-black text-[#04140a] disabled:opacity-50"
                >
                  {seed.isPending ? "Loading the archive..." : "Load the archive"}
                </button>
                {seed.isError && (
                  <p className="mt-2 text-sm text-[#ff6b4a]">
                    {seed.error instanceof Error ? seed.error.message : "Seed failed."}
                  </p>
                )}
              </div>
            )}
            {chunks.length > 0 && filtered.length === 0 && (
              <p className="py-8 text-center text-[var(--dim)]">
                No chunk matches that filter. Clear the search or pick another edition.
              </p>
            )}
            {filtered.map((chunk, i) => (
              <ChunkCard
                key={chunk.slug}
                chunk={chunk}
                player={player}
                index={i}
                onLightbox={(src, caption) => setLightbox({ src, caption })}
              />
            ))}
          </div>
        </section>

        {/* Research strip */}
        <section aria-label="Research for the next three shows" className="mt-10">
          <h2 className="text-2xl font-black tracking-tight text-white">Next three shows</h2>
          <p className="font-mono-num mt-1 text-sm text-[var(--dim)]">
            Research prepared Dec 8, 2026 night · deep AI lane in every edition
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {RESEARCH.map((r, i) => (
              <article
                key={r.title}
                className="rise-in flex flex-col rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <p className="font-mono-num text-[11px] font-bold tracking-wide text-[#d4af37] uppercase">{r.edition}</p>
                <h3 className="mt-1.5 text-lg leading-tight font-extrabold text-white">{r.title}</h3>
                <p className="mt-1 text-xs font-black tracking-widest text-[#2ee66b] uppercase">{r.tag}</p>
                <p className="mt-2 text-sm text-[#c9d4ca] italic">“{r.hook}”</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#b9c8ba]">{r.facts}</p>
                <p className="mt-2 text-xs font-semibold text-[#d4af37]">{r.flag}</p>
                <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  {r.sources.map((s) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#2ee66b] underline decoration-[#2ee66b]/40 underline-offset-4"
                    >
                      {s.label}
                    </a>
                  ))}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Standing rules */}
        <section aria-label="Standing desk rules" className="circuit-bg mt-10 rounded-[var(--radius)] border border-[#d4af37]/40 bg-[var(--surface)] p-4 sm:p-6">
          <h2 className="text-xl font-black text-white">Standing desk rules</h2>
          <div className="gold-rule mt-3 h-[3px] w-24 rounded-full" aria-hidden="true" />
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {RULES.map((rule) => (
              <li key={rule} className="flex gap-2.5 text-[15px] leading-snug text-[#dfe8dd]">
                <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-[#2ee66b]" aria-hidden="true" />
                {rule}
              </li>
            ))}
          </ul>
          <p className="font-mono-num mt-5 text-xs text-[var(--dim)]">
            Deadlines ET: Morning 07:00 · Midday 11:00 · Rhea-Noir 13:00 · Afternoon 15:00 · Evening 17:00 ·
            Late-Night 21:00 · Midnight 23:00 the evening before. Check-ins run 40 minutes ahead of each deadline.
          </p>
        </section>

        <ChairWire />
      </main>

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-label={lightbox.caption || "B-roll image"}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox.src} alt={lightbox.caption} className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain" />
          {lightbox.caption && <p className="mt-3 text-center text-sm font-semibold text-white">{lightbox.caption}</p>}
          <button
            type="button"
            aria-label="Close B-roll view"
            className="mt-4 rounded-full bg-[#d4af37] px-5 py-2 font-black text-[#1d1602]"
            onClick={() => setLightbox(null)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

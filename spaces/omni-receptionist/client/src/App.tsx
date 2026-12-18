import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api, type ApiResponse } from "./api";
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

type Discover = ApiResponse<typeof api, "discover">;
type RoleView = Discover["roles"][number];
type ConversationRow = ApiResponse<typeof api, "listConversations">["conversations"][number];
type BookingRow = ApiResponse<typeof api, "listBookings">["bookings"][number];

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

const STATUS_STYLES: Record<string, string> = {
  open: "bg-emerald-700/15 text-emerald-800 dark:text-emerald-300",
  handed_off: "bg-[var(--danger)]/15 text-[var(--danger)]",
  closed: "bg-black/10 text-[var(--dim)] dark:bg-white/10",
  opted_out: "bg-black/10 text-[var(--dim)] dark:bg-white/10",
};

function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] ?? ""}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Discovery board — rendered entirely from the discover action's live data.
// ---------------------------------------------------------------------------

function DiscoveryBoard({
  data,
  onOpenRole,
  onRediscover,
  discovering,
}: {
  data: Discover;
  onOpenRole: (slug: string) => void;
  onRediscover: () => void;
  discovering: boolean;
}) {
  return (
    <section aria-label="Runtime discovery" className="bg-[var(--desk)] text-[var(--desk-text)]">
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-semibold">The front desk</h1>
            <p className="mt-1 text-sm text-[var(--desk-dim)]">
              Discovered live at{" "}
              {new Date(data.generatedAt).toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              — {data.totals.openConversations} open conversations,{" "}
              {data.totals.upcomingBookings} upcoming bookings,{" "}
              {data.totals.pendingHandoffs} waiting on a human,{" "}
              {data.totals.newLeads} new leads.
            </p>
          </div>
          <button
            type="button"
            onClick={onRediscover}
            disabled={discovering}
            className="rounded-md border border-[var(--desk-dim)]/50 px-3 py-1.5 text-sm font-medium text-[var(--desk-text)] disabled:opacity-50"
          >
            {discovering ? "Discovering…" : "Re-discover"}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {data.roles.map((role) => (
            <article
              key={role.slug}
              className="flex flex-col rounded-lg border border-white/10 bg-white/[0.04] p-4"
            >
              <h2 className="font-display text-xl font-semibold">{role.name}</h2>
              <p className="mt-0.5 text-sm text-[var(--desk-dim)]">{role.tagline}</p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--desk-dim)]">
                {role.hoursSummary} · {role.timezone.replace("_", " ")}
              </p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${role.name} services`}>
                {role.services.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-white/15 px-2 py-0.5 text-xs"
                  >
                    {s}
                  </li>
                ))}
              </ul>
              <dl className="tabular mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-[var(--desk-dim)]">Open</dt>
                  <dd className="text-lg font-semibold">{role.openConversations}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-[var(--desk-dim)]">Today</dt>
                  <dd className="text-lg font-semibold">{role.bookingsToday}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-[var(--desk-dim)]">Human</dt>
                  <dd className={`text-lg font-semibold ${role.pendingHandoffs > 0 ? "text-[#e8a09a]" : ""}`}>
                    {role.pendingHandoffs}
                  </dd>
                </div>
              </dl>
              <div className="mt-3 border-t border-white/10 pt-3">
                <p className="text-[11px] uppercase tracking-wide text-[var(--desk-dim)]">
                  Next open slots
                </p>
                {role.nextOpenSlots.length > 0 ? (
                  <ul className="mt-1 space-y-0.5 text-sm">
                    {role.nextOpenSlots.map((s) => (
                      <li key={`${s.date}-${s.time}`} className="tabular">
                        {s.label}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-[var(--desk-dim)]">Fully booked this week</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenRole(role.slug)}
                className="mt-4 rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white"
              >
                Open the {role.name} desk
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Google Voice phone channel
// ---------------------------------------------------------------------------

function PhoneChannel({ data }: { data: Discover }) {
  const queryClient = useQueryClient();
  const [showIntake, setShowIntake] = useState(false);
  const [number, setNumber] = useState("");
  const [callerName, setCallerName] = useState("");
  const [callerPhone, setCallerPhone] = useState("");
  const [transcript, setTranscript] = useState("");
  const [intakeNote, setIntakeNote] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [numberError, setNumberError] = useState<string | null>(null);

  const refresh = useMutation({
    mutationFn: async () => await api.refreshVoiceIntake({}),
  });
  const saveNumber = useMutation({
    mutationFn: async (n: string) => await api.updateVoiceNumber({ number: n }),
    onSuccess: () => {
      setNumber("");
      void queryClient.invalidateQueries({ queryKey: ["discover"] });
    },
  });
  const saveIntake = useMutation({
    mutationFn: async () =>
      await api.saveVoiceIntake({
        callerName,
        callerPhone,
        transcript,
        source: "manual",
      }),
    onSuccess: (r) => {
      setCallerName("");
      setCallerPhone("");
      setTranscript("");
      setFormError(null);
      setIntakeNote(
        r.bookingReference
          ? `Booked on the spot — reference ${r.bookingReference}. The conversation is on that desk below.`
          : `Routed to the ${r.roleSlug ?? "manager"} desk (outcome: ${r.outcome ?? "logged"}). The conversation is on that desk below.`,
      );
      void queryClient.invalidateQueries();
    },
  });

  const submitIntake = (e: FormEvent) => {
    e.preventDefault();
    if (!callerName.trim() || !callerPhone.trim() || !transcript.trim()) {
      setFormError("Caller name, callback number, and the transcript are all needed.");
      return;
    }
    saveIntake.mutate();
  };

  return (
    <section aria-label="Phone channel" className="border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold">
              Phone — {data.phone.provider}
            </h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Voice channel on <span className="font-medium text-[var(--text)]">{data.phone.account}</span>
              {data.phone.number ? (
                <>
                  {" "}· number <span className="tabular font-medium text-[var(--text)]">{data.phone.number}</span>
                </>
              ) : (
                <> · no number recorded yet</>
              )}
              . {data.phone.intakes} voicemail intake{data.phone.intakes === 1 ? "" : "s"} so far,{" "}
              {data.phone.openPhoneConversations} phone conversation
              {data.phone.openPhoneConversations === 1 ? "" : "s"} open. Transcripts feed the
              same booking brain as typed chat — a caller who leaves a service, a day, and a
              time gets booked on the spot; everyone else becomes a callback lead.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{data.phone.note}</p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => refresh.mutate()}
              disabled={refresh.isPending}
              className="rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {refresh.isPending ? "Starting check…" : "Check Gmail for voicemails"}
            </button>
            <button
              type="button"
              onClick={() => setShowIntake((v) => !v)}
              aria-expanded={showIntake}
              className="rounded-md border border-[var(--border)] px-3 py-2 text-sm font-medium"
            >
              Paste a voicemail transcript
            </button>
          </div>
        </div>

        {refresh.isSuccess && (
          <p className="mt-3 text-sm text-[var(--accent-ink)]">{refresh.data.note}</p>
        )}

        {!data.phone.number && (
          <form
            className="mt-3 flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!number.trim()) {
                setNumberError("Enter the Google Voice number first.");
                return;
              }
              setNumberError(null);
              saveNumber.mutate(number.trim());
            }}
          >
            <label htmlFor="voice-number" className="text-sm text-[var(--dim)]">
              Google Voice number
            </label>
            <input
              id="voice-number"
              {...FIELDS.updateVoiceNumber.number}
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="+1-___-___-____"
              className="rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
            />
            <button
              type="submit"
              disabled={saveNumber.isPending}
              className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            >
              Save number
            </button>
            {numberError && <span className="text-sm text-[var(--danger)]">{numberError}</span>}
          </form>
        )}

        {showIntake && (
          <form onSubmit={submitIntake} className="mt-4 grid gap-3 rounded-lg border border-[var(--border)] p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="caller-name" className="text-sm font-medium">Caller name</label>
              <input
                id="caller-name"
                {...FIELDS.saveVoiceIntake.callerName}
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="caller-phone" className="text-sm font-medium">Callback number</label>
              <input
                id="caller-phone"
                {...FIELDS.saveVoiceIntake.callerPhone}
                value={callerPhone}
                onChange={(e) => setCallerPhone(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="caller-transcript" className="text-sm font-medium">
                Voicemail transcript
              </label>
              <textarea
                id="caller-transcript"
                {...FIELDS.saveVoiceIntake.transcript}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={3}
                placeholder="Hi, this is … I'd like to book …"
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
              />
            </div>
            {formError && <p className="text-sm text-[var(--danger)] sm:col-span-2">{formError}</p>}
            {intakeNote && <p className="text-sm text-[var(--accent-ink)] sm:col-span-2">{intakeNote}</p>}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={saveIntake.isPending}
                className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saveIntake.isPending ? "Working the phones…" : "Run it through the desk"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Due reminders
// ---------------------------------------------------------------------------

function DueReminders({ data }: { data: Discover }) {
  const queryClient = useQueryClient();
  const mark = useMutation({
    mutationFn: async (bookingId: number) => await api.markReminderSent({ bookingId }),
    onSuccess: () => void queryClient.invalidateQueries(),
  });
  if (data.dueReminders.length === 0) return null;
  return (
    <section aria-label="Due reminders" className="border-b border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <h2 className="font-display text-xl font-semibold">Reminders due</h2>
        <ul className="mt-2 divide-y divide-[var(--border)]">
          {data.dueReminders.map((r) => (
            <li key={r.bookingId} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <p className="text-sm">
                <span className="font-medium">{r.contactName}</span> — {r.serviceName} with the{" "}
                {r.roleName}, <span className="tabular">{r.label}</span>{" "}
                <span className="text-[var(--dim)]">({r.reference})</span>
              </p>
              <button
                type="button"
                onClick={() => mark.mutate(r.bookingId)}
                disabled={mark.isPending}
                className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
              >
                Mark reminder sent
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Desk workspace — one role channel at a time: inbox + thread.
// ---------------------------------------------------------------------------

function Thread({
  conversationId,
  onSelectConversation,
}: {
  conversationId: number;
  onSelectConversation: (id: number | null) => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState<string | null>(null);
  const [humanDraft, setHumanDraft] = useState("");
  const [humanError, setHumanError] = useState<string | null>(null);
  const detail = useQuery({
    queryKey: ["conversation", conversationId],
    queryFn: () => api.getConversation({ id: conversationId }),
  });
  const handoffs = useQuery({
    queryKey: ["handoffs"],
    queryFn: () => api.listHandoffs({}),
  });
  const send = useMutation({
    mutationFn: async (body: string) =>
      await api.sendMessage({ conversationId, body }),
    onSuccess: () => {
      setDraft("");
      void queryClient.invalidateQueries();
    },
  });
  const sendHuman = useMutation({
    mutationFn: async (body: string) =>
      await api.sendHumanReply({ conversationId, body }),
    onSuccess: () => {
      setHumanDraft("");
      void queryClient.invalidateQueries();
    },
  });
  const resolve = useMutation({
    mutationFn: async (handoffId: number) => await api.resolveHandoff({ handoffId }),
    onSuccess: () => void queryClient.invalidateQueries(),
  });
  const cancel = useMutation({
    mutationFn: async (reference: string) => await api.cancelBooking({ reference }),
    onSuccess: () => void queryClient.invalidateQueries(),
  });

  if (detail.isPending) return <p className="p-4 text-sm text-[var(--dim)]">Opening the thread…</p>;
  if (detail.error || !detail.data)
    return <p className="p-4 text-sm text-[var(--danger)]">That conversation could not be loaded.</p>;
  const { conversation, messages, bookings } = detail.data;
  const myHandoff = handoffs.data?.handoffs.find((h) => h.conversationId === conversationId);
  const silent = conversation.status === "handed_off" || conversation.status === "opted_out";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
        <div>
          <p className="font-medium">
            {conversation.contactName}{" "}
            <span className="text-sm font-normal text-[var(--dim)]">
              · {conversation.contactHandle} · via {conversation.channel === "phone" ? "phone (Google Voice)" : "this Space"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusChip status={conversation.status} />
          <button
            type="button"
            onClick={() => onSelectConversation(null)}
            className="rounded-md border border-[var(--border)] px-2 py-1 text-sm"
          >
            Close
          </button>
        </div>
      </div>

      {myHandoff && (
        <div className="border-b border-[var(--border)] bg-[var(--danger)]/10 px-4 py-2.5">
          <p className="text-sm">
            <span className="font-medium text-[var(--danger)]">With a human:</span> {myHandoff.reason}.
            The receptionist is silent on this thread until it's resolved.
          </p>
          <button
            type="button"
            onClick={() => resolve.mutate(myHandoff.id)}
            disabled={resolve.isPending}
            className="mt-1.5 rounded-md bg-[var(--danger)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Resolve &amp; return to the receptionist
          </button>
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-label="Message thread">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
              m.sender === "visitor"
                ? "mr-auto bg-black/[0.05] dark:bg-white/[0.07]"
                : m.sender === "human"
                  ? "ml-auto border border-[var(--danger)]/40 bg-[var(--danger)]/[0.06]"
                  : "ml-auto bg-[var(--accent)]/10"
            }`}
          >
            <p className="mb-0.5 text-[11px] font-medium uppercase tracking-wide text-[var(--dim)]">
              {m.sender === "visitor"
                ? conversation.contactName
                : m.sender === "human"
                  ? "WhoVisions team (human)"
                  : "Receptionist"}{" "}
              · {timeAgo(m.createdAt)}
            </p>
            <p className="whitespace-pre-wrap">{m.body}</p>
          </div>
        ))}
      </div>

      {bookings.length > 0 && (
        <div className="border-t border-[var(--border)] px-4 py-2.5">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--dim)]">
            Bookings from this conversation
          </p>
          <ul className="mt-1 space-y-1">
            {bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="tabular">
                  {b.serviceName} — {b.label} · {b.reference} · {b.status}
                </span>
                {b.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => cancel.mutate(b.reference)}
                    disabled={cancel.isPending}
                    className="rounded-md border border-[var(--border)] px-2 py-1 text-xs font-medium disabled:opacity-50"
                  >
                    Cancel booking
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        className="border-t border-[var(--border)] px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) {
            setDraftError("Type the visitor's message first.");
            return;
          }
          setDraftError(null);
          send.mutate(draft.trim());
        }}
      >
        <label htmlFor="visitor-draft" className="text-xs font-medium text-[var(--dim)]">
          Speak as the visitor — try a service, a day and a time; or 0 for a human
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="visitor-draft"
            {...FIELDS.sendMessage.body}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              silent
                ? "The receptionist is silent here — a human owns this thread"
                : "e.g. I'd like a property shoot tomorrow at 3pm"
            }
            className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={send.isPending}
            className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            Send
          </button>
        </div>
        {draftError && <p className="mt-1.5 text-xs text-[var(--danger)]">{draftError}</p>}
        {send.isSuccess && send.data.reply === null && (
          <p className="mt-1.5 text-xs text-[var(--dim)]">
            No reply — the receptionist stays silent on {conversation.status.replace("_", " ")} conversations.
          </p>
        )}
      </form>

      <form
        className="border-t border-[var(--border)] px-4 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!humanDraft.trim()) {
            setHumanError("Type the human reply first.");
            return;
          }
          setHumanError(null);
          sendHuman.mutate(humanDraft.trim());
        }}
      >
        <label htmlFor="human-draft" className="text-xs font-medium text-[var(--dim)]">
          Reply as the human on the team
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="human-draft"
            {...FIELDS.sendHumanReply.body}
            value={humanDraft}
            onChange={(e) => setHumanDraft(e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sendHuman.isPending}
            className="rounded-md border border-[var(--danger)] px-4 py-2 text-sm font-semibold text-[var(--danger)] disabled:opacity-50"
          >
            Send as human
          </button>
        </div>
        {humanError && <p className="mt-1.5 text-xs text-[var(--danger)]">{humanError}</p>}
      </form>
    </div>
  );
}

function DeskWorkspace({
  roles,
  roleSlug,
  onRoleChange,
  selectedConversation,
  onSelectConversation,
}: {
  roles: RoleView[];
  roleSlug: string;
  onRoleChange: (slug: string) => void;
  selectedConversation: number | null;
  onSelectConversation: (id: number | null) => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const conversations = useQuery({
    queryKey: ["conversations", roleSlug],
    queryFn: () => api.listConversations({ roleSlug }),
  });
  const start = useMutation({
    mutationFn: async () =>
      await api.startConversation({
        roleSlug,
        contactName: name.trim(),
        contactHandle: handle.trim(),
      }),
    onSuccess: (r) => {
      setName("");
      setHandle("");
      setFormError(null);
      onSelectConversation(r.id);
      void queryClient.invalidateQueries();
    },
  });
  const role = roles.find((r) => r.slug === roleSlug);

  return (
    <section aria-label="Desk workspace" className="mx-auto max-w-6xl px-4 py-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Role channels">
        {roles.map((r) => (
          <button
            key={r.slug}
            type="button"
            role="tab"
            aria-selected={r.slug === roleSlug}
            onClick={() => {
              onRoleChange(r.slug);
              onSelectConversation(null);
            }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              r.slug === roleSlug
                ? "bg-[var(--desk)] text-[var(--desk-text)]"
                : "border border-[var(--border)] text-[var(--dim)]"
            }`}
          >
            {r.name}
            {r.pendingHandoffs > 0 && (
              <span className="ml-1.5 rounded-full bg-[var(--danger)] px-1.5 text-xs text-white">
                {r.pendingHandoffs}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <div className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <form
            className="border-b border-[var(--border)] p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || !handle.trim()) {
                setFormError("A name and a contact (email or number) are needed to open a conversation.");
                return;
              }
              start.mutate();
            }}
          >
            <p className="text-sm font-medium">New conversation on the {role?.name} desk</p>
            <label htmlFor="nc-name" className="mt-2 block text-xs text-[var(--dim)]">Visitor name</label>
            <input
              id="nc-name"
              {...FIELDS.startConversation.contactName}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-0.5 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
            />
            <label htmlFor="nc-handle" className="mt-2 block text-xs text-[var(--dim)]">Email or phone</label>
            <input
              id="nc-handle"
              {...FIELDS.startConversation.contactHandle}
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="mt-0.5 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
            />
            {formError && <p className="mt-2 text-sm text-[var(--danger)]">{formError}</p>}
            <button
              type="submit"
              disabled={start.isPending}
              className="mt-3 w-full rounded-md bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {start.isPending ? "Opening…" : "Open conversation"}
            </button>
          </form>
          <ul className="max-h-[480px] divide-y divide-[var(--border)] overflow-y-auto" aria-label="Conversations">
            {conversations.isPending && <li className="p-3 text-sm text-[var(--dim)]">Loading the inbox…</li>}
            {conversations.data?.conversations.length === 0 && (
              <li className="p-3 text-sm text-[var(--dim)]">
                Nothing here yet — open the first conversation above.
              </li>
            )}
            {conversations.data?.conversations.map((c: ConversationRow) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onSelectConversation(c.id)}
                  className={`block w-full px-3 py-2.5 text-left ${
                    selectedConversation === c.id ? "bg-[var(--accent)]/10" : ""
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">{c.contactName}</span>
                    <StatusChip status={c.status} />
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-[var(--dim)]">
                    {c.channel === "phone" ? "Phone · " : ""}{c.lastMessage || "—"}
                  </span>
                  <span className="text-[11px] text-[var(--dim)]">{timeAgo(c.updatedAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex min-h-[420px] min-w-0 flex-col rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          {selectedConversation ? (
            <Thread conversationId={selectedConversation} onSelectConversation={onSelectConversation} />
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center">
              <p className="max-w-sm text-sm text-[var(--dim)]">
                Pick a conversation from the {role?.name} inbox, or open a new one. Ask for a
                service with a day and a time and watch the desk check the calendar, offer
                alternatives, and confirm with a reference.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Bookings ledger
// ---------------------------------------------------------------------------

function BookingRowView({ booking }: { booking: BookingRow }) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(booking.date);
  const [time, setTime] = useState(booking.startTime);
  const [alts, setAlts] = useState<Array<{ date: string; time: string; label: string }>>([]);
  const [note, setNote] = useState<string | null>(null);
  const cancel = useMutation({
    mutationFn: async () => await api.cancelBooking({ reference: booking.reference }),
    onSuccess: () => void queryClient.invalidateQueries(),
  });
  const reschedule = useMutation({
    mutationFn: async (slot: { date: string; time: string }) =>
      await api.rescheduleBooking({ reference: booking.reference, date: slot.date, time: slot.time }),
    onSuccess: (r) => {
      if (r.ok) {
        setNote(`Moved to ${r.label}.`);
        setAlts([]);
      } else {
        setNote("That slot is taken — the closest alternatives:");
        setAlts(r.alternatives);
      }
      void queryClient.invalidateQueries();
    },
  });

  return (
    <li className="py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm">
          <span className="font-medium">{booking.contactName}</span> — {booking.serviceName},{" "}
          {booking.roleName}
        </p>
        <p className="tabular text-sm text-[var(--dim)]">
          {booking.label} · {booking.reference} · {booking.status}
        </p>
      </div>
      {booking.status === "confirmed" && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="text-xs text-[var(--dim)]" htmlFor={`resched-date-${booking.id}`}>
            Move to
          </label>
          <input
            id={`resched-date-${booking.id}`}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-[var(--border)] bg-transparent px-2 py-1 text-sm"
          />
          <input
            type="time"
            aria-label={`New time for booking ${booking.reference}`}
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-md border border-[var(--border)] bg-transparent px-2 py-1 text-sm"
          />
          <button
            type="button"
            onClick={() => reschedule.mutate({ date, time })}
            disabled={reschedule.isPending}
            className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
          >
            Reschedule
          </button>
          <button
            type="button"
            onClick={() => cancel.mutate()}
            disabled={cancel.isPending}
            className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium text-[var(--danger)] disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
      {note && <p className="mt-1.5 text-sm text-[var(--accent-ink)]">{note}</p>}
      {alts.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-2">
          {alts.map((a) => (
            <button
              key={`${a.date}-${a.time}`}
              type="button"
              onClick={() => reschedule.mutate({ date: a.date, time: a.time })}
              className="tabular rounded-full border border-[var(--accent)] px-3 py-1 text-sm text-[var(--accent-ink)]"
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}

function BookingsLedger() {
  const bookings = useQuery({
    queryKey: ["bookings"],
    queryFn: () => api.listBookings({}),
  });
  return (
    <section aria-label="Bookings" className="border-t border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <h2 className="font-display text-2xl font-semibold">Bookings ledger</h2>
        {bookings.isPending && <p className="mt-2 text-sm text-[var(--dim)]">Loading the ledger…</p>}
        {bookings.data?.bookings.length === 0 && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            No bookings yet — they land here the moment the desk confirms one, reference and all.
          </p>
        )}
        <ul className="divide-y divide-[var(--border)]">
          {bookings.data?.bookings.map((b) => (
            <BookingRowView key={b.id} booking={b} />
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Handoffs & leads queues
// ---------------------------------------------------------------------------

function Queues({ onOpenConversation }: { onOpenConversation: (roleSlug: string, id: number) => void }) {
  const queryClient = useQueryClient();
  const handoffs = useQuery({ queryKey: ["handoffs"], queryFn: () => api.listHandoffs({}) });
  const leads = useQuery({ queryKey: ["leads"], queryFn: () => api.listLeads({}) });
  const resolve = useMutation({
    mutationFn: async (handoffId: number) => await api.resolveHandoff({ handoffId }),
    onSuccess: () => void queryClient.invalidateQueries(),
  });
  const leadStatus = useMutation({
    mutationFn: async (args: { id: number; status: "new" | "contacted" | "closed" }) =>
      await api.updateLeadStatus(args),
    onSuccess: () => void queryClient.invalidateQueries(),
  });
  const roleName = (slug: string) =>
    ({ photographer: "Photographer", videographer: "Videographer", model: "Model", manager: "WhoVisions Manager" })[slug] ?? slug;

  return (
    <section aria-label="Handoffs and leads" className="border-t border-[var(--border)]">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">Waiting on a human</h2>
          {handoffs.data?.handoffs.length === 0 && (
            <p className="mt-2 text-sm text-[var(--dim)]">No handoffs pending. The desk is coping.</p>
          )}
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {handoffs.data?.handoffs.map((h) => (
              <li key={h.id} className="py-2.5">
                <p className="text-sm">
                  <span className="font-medium">{h.contactName}</span>{" "}
                  <span className="text-[var(--dim)]">· {roleName(h.roleSlug)} · {timeAgo(h.createdAt)}</span>
                </p>
                <p className="text-sm text-[var(--dim)]">{h.reason}</p>
                <div className="mt-1.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenConversation(h.roleSlug, h.conversationId)}
                    className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                  >
                    Open thread
                  </button>
                  <button
                    type="button"
                    onClick={() => resolve.mutate(h.id)}
                    disabled={resolve.isPending}
                    className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
                  >
                    Resolve
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold">Leads &amp; callbacks</h2>
          {leads.data?.leads.length === 0 && (
            <p className="mt-2 text-sm text-[var(--dim)]">
              No leads yet — callback requests and voicemails that didn't book land here.
            </p>
          )}
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {leads.data?.leads.map((l) => (
              <li key={l.id} className="py-2.5">
                <p className="text-sm">
                  <span className="font-medium">{l.contactName}</span>{" "}
                  <span className="text-[var(--dim)]">
                    · {l.contactHandle} · {roleName(l.roleSlug)} · {l.status} · {timeAgo(l.createdAt)}
                  </span>
                </p>
                <p className="text-sm text-[var(--dim)]">{l.summary}</p>
                <div className="mt-1.5 flex gap-2">
                  {l.status === "new" && (
                    <button
                      type="button"
                      onClick={() => leadStatus.mutate({ id: l.id, status: "contacted" })}
                      className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                    >
                      Mark contacted
                    </button>
                  )}
                  {l.status !== "closed" && (
                    <button
                      type="button"
                      onClick={() => leadStatus.mutate({ id: l.id, status: "closed" })}
                      className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                    >
                      Close lead
                    </button>
                  )}
                  {l.conversationId && (
                    <button
                      type="button"
                      onClick={() => onOpenConversation(l.roleSlug, l.conversationId as number)}
                      className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium"
                    >
                      Open thread
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Role settings & FAQ manager
// ---------------------------------------------------------------------------

function RoleSettings({ role }: { role: RoleView }) {
  const queryClient = useQueryClient();
  const [tagline, setTagline] = useState(role.tagline);
  const [slotMinutes, setSlotMinutes] = useState(String(role.slotMinutes));
  const [reminder, setReminder] = useState(String(role.reminderHoursBefore));
  const [newService, setNewService] = useState("");
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");
  const [faqK, setFaqK] = useState("");
  const [faqError, setFaqError] = useState<string | null>(null);
  const faqs = useQuery({
    queryKey: ["faqs", role.slug],
    queryFn: () => api.listFaqs({ roleSlug: role.slug }),
  });
  const invalidate = () => void queryClient.invalidateQueries();
  const updateRole = useMutation({
    mutationFn: async () =>
      await api.updateRole({
        slug: role.slug,
        tagline: tagline.trim(),
        slotMinutes: Number(slotMinutes),
        reminderHoursBefore: Number(reminder),
      }),
    onSuccess: invalidate,
  });
  const addService = useMutation({
    mutationFn: async () => await api.addService({ roleSlug: role.slug, name: newService.trim() }),
    onSuccess: () => {
      setNewService("");
      invalidate();
    },
  });
  const removeService = useMutation({
    mutationFn: async (name: string) => await api.removeService({ roleSlug: role.slug, name }),
    onSuccess: invalidate,
  });
  const addFaq = useMutation({
    mutationFn: async () =>
      await api.addFaq({
        roleSlug: role.slug,
        question: faqQ.trim(),
        answer: faqA.trim(),
        keywords: faqK.split(",").map((k) => k.trim()).filter(Boolean),
      }),
    onSuccess: () => {
      setFaqQ("");
      setFaqA("");
      setFaqK("");
      setFaqError(null);
      invalidate();
    },
  });
  const removeFaq = useMutation({
    mutationFn: async (id: number) => await api.removeFaq({ id }),
    onSuccess: invalidate,
  });

  return (
    <section aria-label="Role settings" className="border-t border-[var(--border)]">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <details>
          <summary className="cursor-pointer font-display text-2xl font-semibold">
            {role.name} — desk settings &amp; FAQ
          </summary>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateRole.mutate();
              }}
              className="space-y-3"
            >
              <div>
                <label htmlFor="set-tagline" className="text-sm font-medium">Tagline</label>
                <input
                  id="set-tagline"
                  {...FIELDS.updateRole.tagline}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label htmlFor="set-slot" className="text-sm font-medium">Slot minutes</label>
                  <input
                    id="set-slot"
                    type="number"
                    {...FIELDS.updateRole.slotMinutes}
                    value={slotMinutes}
                    onChange={(e) => setSlotMinutes(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor="set-reminder" className="text-sm font-medium">Reminder hours before</label>
                  <input
                    id="set-reminder"
                    type="number"
                    {...FIELDS.updateRole.reminderHoursBefore}
                    value={reminder}
                    onChange={(e) => setReminder(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={updateRole.isPending}
                className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Save settings
              </button>
              <div>
                <p className="text-sm font-medium">Services</p>
                <ul className="mt-1 space-y-1">
                  {role.services.map((s) => (
                    <li key={s} className="flex items-center justify-between gap-2 text-sm">
                      <span>{s}</span>
                      <button
                        type="button"
                        onClick={() => removeService.mutate(s)}
                        className="rounded-md border border-[var(--border)] px-2 py-0.5 text-xs"
                        aria-label={`Remove service ${s}`}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex gap-2">
                  <input
                    aria-label="New service name"
                    {...FIELDS.addService.name}
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    placeholder="New service"
                    className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newService.trim()) {
                        setServiceError("Name the service first.");
                        return;
                      }
                      setServiceError(null);
                      addService.mutate();
                    }}
                    disabled={addService.isPending}
                    className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
                  >
                    Add service
                  </button>
                </div>
                {serviceError && <p className="mt-1 text-sm text-[var(--danger)]">{serviceError}</p>}
              </div>
            </form>

            <div>
              <p className="text-sm font-medium">What the {role.name} desk can answer</p>
              <ul className="mt-1 divide-y divide-[var(--border)]">
                {faqs.data?.faqs.map((f) => (
                  <li key={f.id} className="py-2">
                    <p className="text-sm font-medium">
                      {f.question}{" "}
                      <span className="font-normal text-[var(--dim)]">
                        {f.roleSlug ? `· ${role.name}` : "· general"}
                      </span>
                    </p>
                    <p className="text-sm text-[var(--dim)]">{f.answer}</p>
                    <button
                      type="button"
                      onClick={() => removeFaq.mutate(f.id)}
                      className="mt-1 rounded-md border border-[var(--border)] px-2 py-0.5 text-xs"
                      aria-label={`Remove FAQ ${f.question}`}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <form
                className="mt-3 space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!faqQ.trim() || !faqA.trim() || !faqK.trim()) {
                    setFaqError("Question, answer, and at least one keyword are needed.");
                    return;
                  }
                  addFaq.mutate();
                }}
              >
                <input
                  aria-label="New FAQ question"
                  {...FIELDS.addFaq.question}
                  value={faqQ}
                  onChange={(e) => setFaqQ(e.target.value)}
                  placeholder="Question"
                  className="w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                />
                <textarea
                  aria-label="New FAQ answer"
                  {...FIELDS.addFaq.answer}
                  value={faqA}
                  onChange={(e) => setFaqA(e.target.value)}
                  placeholder="Answer the receptionist gives"
                  rows={2}
                  className="w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                />
                <input
                  aria-label="New FAQ keywords, comma separated"
                  value={faqK}
                  onChange={(e) => setFaqK(e.target.value)}
                  placeholder="Keywords, comma separated (a match needs a score of 2+)"
                  className="w-full rounded-md border border-[var(--border)] bg-transparent px-2 py-1.5 text-sm"
                />
                {faqError && <p className="text-sm text-[var(--danger)]">{faqError}</p>}
                <button
                  type="submit"
                  disabled={addFaq.isPending}
                  className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium disabled:opacity-50"
                >
                  Add FAQ to the {role.name} desk
                </button>
              </form>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

export function App() {
  const discover = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.discover({}),
  });
  const [roleSlug, setRoleSlug] = useState<string>("photographer");
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);

  const openRole = (slug: string) => {
    setRoleSlug(slug);
    setSelectedConversation(null);
    document
      .querySelector('[aria-label="Desk workspace"]')
      ?.scrollIntoView({ behavior: "smooth" });
  };
  const openConversation = (slug: string, id: number) => {
    setRoleSlug(slug);
    setSelectedConversation(id);
    document
      .querySelector('[aria-label="Desk workspace"]')
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const selectedRole = useMemo(
    () => discover.data?.roles.find((r) => r.slug === roleSlug) ?? discover.data?.roles[0],
    [discover.data, roleSlug],
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--desk)" />
      {discover.isPending && (
        <main className="mx-auto max-w-6xl px-4 py-16">
          <p className="font-display text-2xl">Discovering the front desk…</p>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Reading the role channels, calendars, and queues.
          </p>
        </main>
      )}
      {discover.error && (
        <main className="mx-auto max-w-6xl px-4 py-16">
          <p className="font-display text-2xl">The desk didn't answer.</p>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Discovery failed — the role registry or the desk's records couldn't be read.
          </p>
          <button
            type="button"
            onClick={() => void discover.refetch()}
            className="mt-4 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          >
            Try discovery again
          </button>
        </main>
      )}
      {discover.data && (
        <main>
          <DiscoveryBoard
            data={discover.data}
            onOpenRole={openRole}
            onRediscover={() => void discover.refetch()}
            discovering={discover.isFetching}
          />
          <PhoneChannel data={discover.data} />
          <DueReminders data={discover.data} />
          {selectedRole && (
            <DeskWorkspace
              roles={discover.data.roles}
              roleSlug={selectedRole.slug}
              onRoleChange={setRoleSlug}
              selectedConversation={selectedConversation}
              onSelectConversation={setSelectedConversation}
            />
          )}
          <BookingsLedger />
          <Queues onOpenConversation={openConversation} />
          {selectedRole && <RoleSettings key={selectedRole.slug} role={selectedRole} />}
          <footer className="mx-auto max-w-6xl px-4 py-6 text-xs text-[var(--dim)]">
            One brain, every channel: the model only words the replies — intake, availability,
            the three alternatives, race re-checks, and confirmations are decided by the desk's
            own rules. Type 0 in any conversation for a human.
          </footer>
        </main>
      )}
    </div>
  );
}

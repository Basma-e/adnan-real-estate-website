"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

// The two site-wide pop-ups: "Book a call" and "What's my home worth?".
// Any button can open them with useSiteModals(), and any plain link can too:
// href="#book-a-call" or href="#home-value" (works from server components and other pages).

type ModalName = "call" | "value" | "invite";
type Topic = "buying" | "selling" | "moving-up" | "other";

const ModalContext = createContext<{
  openCall: (topic?: Topic) => void;
  openValue: () => void;
  openInvite: () => void;
} | null>(null);

export function useSiteModals() {
  const value = useContext(ModalContext);
  if (!value) throw new Error("useSiteModals must be used inside SiteModals");
  return value;
}

const HASHES: Record<string, ModalName> = { "#book-a-call": "call", "#home-value": "value" };

export function SiteModals({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<ModalName | null>(null);
  const [topic, setTopic] = useState<Topic>("other");

  const openCall = useCallback((next: Topic = "other") => {
    setTopic(next);
    setOpen("call");
  }, []);
  const openValue = useCallback(() => setOpen("value"), []);
  const openInvite = useCallback(() => setOpen((current) => current ?? "invite"), []);

  useEffect(() => {
    function fromHash() {
      const name = HASHES[window.location.hash];
      if (!name) return;
      setOpen(name);
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const value = useMemo(
    () => ({ openCall, openValue, openInvite }),
    [openCall, openValue, openInvite],
  );

  return (
    <ModalContext.Provider value={value}>
      {children}
      <Modal open={open === "call"} onClose={() => setOpen(null)} label="Book a call with Adnan">
        {open === "call" ? <BookCall topic={topic} onDone={() => setOpen(null)} /> : null}
      </Modal>
      <Modal open={open === "value"} onClose={() => setOpen(null)} label="What's my home worth?">
        {open === "value" ? <HomeValue onDone={() => setOpen(null)} /> : null}
      </Modal>
      <Modal
        open={open === "invite"}
        onClose={() => {
          rememberInvite("dismissed");
          setOpen(null);
        }}
        label="Thinking about a move?"
      >
        {open === "invite" ? (
          <Invite
            onBook={() => {
              rememberInvite("booked");
              openCall("other");
            }}
            onDone={() => setOpen(null)}
            onSkip={() => {
              rememberInvite("dismissed");
              setOpen(null);
            }}
          />
        ) : null}
      </Modal>
    </ModalContext.Provider>
  );
}

/* ---------- Buttons that open the pop-ups ---------- */

export function BookCallButton({
  children,
  className,
  topic,
}: {
  children: ReactNode;
  className?: string;
  topic?: Topic;
}) {
  const { openCall } = useSiteModals();
  return (
    <button type="button" className={className} onClick={() => openCall(topic)}>
      {children}
    </button>
  );
}

export function HomeValueButton({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { openValue } = useSiteModals();
  return (
    <button type="button" className={className} onClick={openValue}>
      {children}
    </button>
  );
}

/* ---------- The pop-up shell (native <dialog>: works on every phone and browser) ---------- */

function Modal({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // When one pop-up hands over to another, closing the first must not close the second.
  const isOpen = useRef(open);

  useEffect(() => {
    isOpen.current = open;
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && dialog.open) {
      dialog.close();
      if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => {
        if (isOpen.current) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="site-modal m-auto border-0 w-[calc(100%_-_1.5rem)] max-w-xl overflow-visible bg-transparent p-0 backdrop:bg-navy/55 backdrop:backdrop-blur-sm"
    >
      <div className="relative max-h-[calc(100dvh_-_1.5rem)] overflow-y-auto rounded-[1.75rem] border-t-4 border-gold bg-ivory p-6 text-ink shadow-2xl sm:p-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy transition hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M1 1 13 13M13 1 1 13" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
        <Keyhole className="h-7 w-5" />
        {children}
      </div>
    </dialog>
  );
}

export function Keyhole({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 30" aria-hidden="true" className={className}>
      <circle cx="11" cy="9" r="7" fill="none" stroke="#c9a55c" strokeWidth="2.2" />
      <path
        d="M8 15 6 28h10l-2-13"
        fill="none"
        stroke="#c9a55c"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- Shared bits ---------- */

const chip =
  "min-h-11 rounded-full border-[1.5px] border-navy px-4 text-sm font-bold font-heading transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
const chipOn = "bg-navy text-white";
const chipOff = "bg-transparent text-navy hover:bg-mist";
const input =
  "mt-1.5 w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy";
const label = "font-heading text-xs font-bold tracking-[0.14em] text-muted uppercase";
const primary =
  "btn-lift mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-navy px-6 font-heading text-base font-bold text-white disabled:opacity-60";

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h2 className="mt-4 pr-10 font-heading text-[1.75rem] leading-tight font-extrabold tracking-tight text-navy sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-7 text-ink/80">{text}</p>
    </>
  );
}

function Honeypot() {
  return (
    <div className="hidden" aria-hidden="true">
      <label>
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

async function sendLead(body: Record<string, unknown>) {
  const response = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Something went wrong. Please call or text instead.");
  }
}

function isoDay(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function nextDays(count: number) {
  const days: { iso: string; dow: string; num: number; long: string }[] = [];
  const today = new Date();
  for (let i = 1; days.length < count && i < 21; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (d.getDay() === 0) continue; // no Sunday calls
    days.push({
      iso: isoDay(d),
      dow: d.toLocaleDateString("en-CA", { weekday: "short" }),
      num: d.getDate(),
      long: d.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" }),
    });
  }
  return days;
}

/* ---------- Book a call ---------- */

const TIMES = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "evening", label: "Evening" },
] as const;

const TOPICS: { id: Topic; label: string }[] = [
  { id: "buying", label: "Buying" },
  { id: "selling", label: "Selling" },
  { id: "moving-up", label: "Moving up" },
  { id: "other", label: "Something else" },
];

function BookCall({ topic: initialTopic, onDone }: { topic: Topic; onDone: () => void }) {
  const days = useMemo(() => nextDays(6), []);
  const [day, setDay] = useState(days[0]?.iso ?? "");
  const [time, setTime] = useState<(typeof TIMES)[number]["id"]>("afternoon");
  const [topic, setTopic] = useState<Topic>(initialTopic);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");
    try {
      await sendLead({
        type: "call",
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        message: form.get("message") ?? "",
        company: form.get("company") ?? "",
        call: { date: day, time, topic },
      });
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    const picked = days.find((d) => d.iso === day);
    return (
      <div className="modal-step">
        <Heading
          title="You're booked in."
          text={`Thanks! I'll call you ${picked ? picked.long : "soon"}, in the ${time}. If anything changes, call or text me at ${site.phoneDisplay}.`}
        />
        <button type="button" className={primary} onClick={onDone}>
          Done
        </button>
      </div>
    );
  }

  return (
    <form className="modal-step" onSubmit={submit}>
      <Heading
        title="Book a call with Adnan"
        text="Pick a day and time that suits you. 15 minutes, no pressure, just straight answers."
      />
      <fieldset className="mt-6 min-w-0">
        <legend className={label}>Day</legend>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {days.map((d) => (
            <button
              key={d.iso}
              type="button"
              aria-pressed={day === d.iso}
              onClick={() => setDay(d.iso)}
              className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-[1.5px] border-navy font-heading font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy ${day === d.iso ? chipOn : chipOff}`}
            >
              <span className="text-xs uppercase">{d.dow}</span>
              <span className="text-lg">{d.num}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5 min-w-0">
        <legend className={label}>Time</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {TIMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={time === t.id}
              onClick={() => setTime(t.id)}
              className={`${chip} ${time === t.id ? chipOn : chipOff}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5 min-w-0">
        <legend className={label}>What’s it about?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={topic === t.id}
              onClick={() => setTopic(t.id)}
              className={`${chip} ${topic === t.id ? chipOn : chipOff}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={label}>Your name</span>
          <input name="name" required minLength={2} autoComplete="name" className={input} />
        </label>
        <label className="block">
          <span className={label}>Phone</span>
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            className={input}
          />
        </label>
        <label className="block">
          <span className={label}>Email</span>
          <input name="email" type="email" required autoComplete="email" className={input} />
        </label>
      </div>
      <Honeypot />
      {error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-800">
          {error}
        </p>
      ) : null}
      <button type="submit" className={primary} disabled={status === "sending"}>
        {status === "sending" ? "Booking…" : "Confirm my call"}
      </button>
    </form>
  );
}

/* ---------- What's my home worth? ---------- */

const HOME_TYPE_OPTIONS = [
  { id: "house", label: "House" },
  { id: "townhouse", label: "Townhouse" },
  { id: "condo", label: "Condo" },
  { id: "duplex", label: "Duplex" },
] as const;

type Estimate = { low: number; high: number; count: number; area: string } | null;

function HomeValue({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<"home" | "range" | "done">("home");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState<(typeof HOME_TYPE_OPTIONS)[number]["id"]>("house");
  const [beds, setBeds] = useState(3);
  const [estimate, setEstimate] = useState<Estimate>(null);
  const [areas, setAreas] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/home-value")
      .then((r) => r.json())
      .then((d: { neighbourhoods?: string[] }) => setAreas(d.neighbourhoods ?? []))
      .catch(() => setAreas([]));
  }, []);

  async function getRange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/home-value", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ neighbourhood: area, type, beds }),
      });
      const data = (await response.json()) as { estimate?: Estimate; error?: string };
      if (!response.ok) throw new Error(data.error || "Please check your details.");
      setEstimate(data.estimate ?? null);
      setStep("range");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function getReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const typeLabel = HOME_TYPE_OPTIONS.find((t) => t.id === type)?.label ?? type;
    try {
      await sendLead({
        type: "valuation",
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone") ?? "",
        address: `${address}${area ? `, ${area}` : ""}`,
        company: form.get("company") ?? "",
        message: [
          `${typeLabel}, ${beds} bedrooms.`,
          estimate
            ? `Instant range shown: ${formatPrice(estimate.low)} to ${formatPrice(estimate.high)} (from ${estimate.count} similar homes for sale).`
            : "No instant range shown (not enough similar homes for sale).",
        ].join(" "),
      });
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "done") {
    return (
      <div className="modal-step">
        <Heading
          title="Your report is on its way."
          text={`Thanks! I'll look at your home's details and recent sales nearby, then send your full report. Questions before then? Call or text ${site.phoneDisplay}.`}
        />
        <button type="button" className={primary} onClick={onDone}>
          Done
        </button>
      </div>
    );
  }

  if (step === "range") {
    return (
      <form key="range" className="modal-step" onSubmit={getReport}>
        {estimate ? (
          <>
            <Heading
              title="Here's your number."
              text={`A first look from ${estimate.count} similar homes for sale right now in ${estimate.area}. For your exact number, I'll look at your home and recent sales, then send a full report.`}
            />
            <div className="mt-6 rounded-3xl bg-navy p-6 text-white">
              <p className="font-heading text-xs font-bold tracking-[0.2em] text-white/80 uppercase">
                Your instant range
              </p>
              <p className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
                {formatPrice(estimate.low)} – {formatPrice(estimate.high)}
              </p>
            </div>
          </>
        ) : (
          <Heading
            title="Let me run your number."
            text={`There aren't enough similar homes for sale in ${area || "your area"} right now for an instant range. I'll prepare your number personally from recent sales.`}
          />
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={label}>Your name</span>
            <input name="name" required minLength={2} autoComplete="name" className={input} />
          </label>
          <label className="block">
            <span className={label}>Email</span>
            <input name="email" type="email" required autoComplete="email" className={input} />
          </label>
          <label className="block">
            <span className={label}>Phone</span>
            <input name="phone" type="tel" autoComplete="tel" inputMode="tel" className={input} />
          </label>
        </div>
        <Honeypot />
        {error ? (
          <p role="alert" className="mt-4 text-sm font-semibold text-red-800">
            {error}
          </p>
        ) : null}
        <button type="submit" className={primary} disabled={busy}>
          {busy ? "Sending…" : "Send me the full report"}
        </button>
        <p className="mt-3 text-center text-xs leading-5 text-muted">
          An estimate from list prices, not an appraisal.
        </p>
      </form>
    );
  }

  return (
    <form key="home" className="modal-step" onSubmit={getRange}>
      <Heading
        title="What's my home worth?"
        text="Tell me a little about your home for an instant range. Then I'll prepare a full report."
      />
      <div className="mt-6 grid gap-4">
        <label className="block">
          <span className={label}>Street address</span>
          <input
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            autoComplete="street-address"
            placeholder="e.g. 123 Main St NW"
            className={input}
          />
        </label>
        <label className="block">
          <span className={label}>Neighbourhood or town</span>
          <input
            required
            minLength={2}
            value={area}
            onChange={(e) => setArea(e.target.value)}
            list="home-value-areas"
            placeholder="e.g. Chambery, St. Albert"
            className={input}
          />
          <datalist id="home-value-areas">
            {areas.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </label>
      </div>
      <fieldset className="mt-5 min-w-0">
        <legend className={label}>Type of home</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {HOME_TYPE_OPTIONS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={type === t.id}
              onClick={() => setType(t.id)}
              className={`${chip} ${type === t.id ? chipOn : chipOff}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5 min-w-0">
        <legend className={label}>Bedrooms</legend>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={beds === n}
              onClick={() => setBeds(n)}
              className={`${chip} ${beds === n ? chipOn : chipOff}`}
            >
              {n === 5 ? "5+" : n}
            </button>
          ))}
        </div>
      </fieldset>
      {error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-800">
          {error}
        </p>
      ) : null}
      <button type="submit" className={primary} disabled={busy}>
        {busy ? "Checking…" : "Get my instant range"}
      </button>
    </form>
  );
}

/* ---------- Scroll invite: shown once, after a visitor scrolls well down the page ---------- */

const INVITE_KEY = "adnan-invite";
const INVITE_QUIET_DAYS = 14;

function rememberInvite(outcome: "dismissed" | "sent" | "booked") {
  try {
    localStorage.setItem(INVITE_KEY, JSON.stringify({ outcome, at: Date.now() }));
  } catch {
    // Private browsing: it may show again next visit, which is fine.
  }
}

function inviteRecentlySeen() {
  try {
    const saved = JSON.parse(localStorage.getItem(INVITE_KEY) ?? "null") as { at?: number } | null;
    return !!saved?.at && Date.now() - saved.at < INVITE_QUIET_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

/** Put this on a page to offer the invite once the visitor has scrolled past `depth` of it. */
export function ScrollInvite({
  depth = 0.45,
  minSeconds = 8,
}: {
  depth?: number;
  minSeconds?: number;
}) {
  const { openInvite } = useSiteModals();
  useEffect(() => {
    if (inviteRecentlySeen()) return;
    const start = Date.now();
    let fired = false;
    function check() {
      if (fired) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const ready = window.scrollY / scrollable >= depth && Date.now() - start >= minSeconds * 1000;
      if (!ready || document.querySelector("dialog[open]")) return;
      fired = true;
      window.removeEventListener("scroll", check);
      openInvite();
    }
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [depth, minSeconds, openInvite]);
  return null;
}

const INTERESTS = ["Buying", "Selling", "Buying & selling", "Just exploring"] as const;

function Invite({
  onBook,
  onDone,
  onSkip,
}: {
  onBook: () => void;
  onDone: () => void;
  onSkip: () => void;
}) {
  const [interest, setInterest] = useState<(typeof INTERESTS)[number] | "">("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");
    try {
      await sendLead({
        type: "contact",
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone") ?? "",
        company: form.get("company") ?? "",
        message: `Left details from the website pop-up.${interest ? ` Interested in: ${interest}.` : ""}`,
      });
      rememberInvite("sent");
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("idle");
    }
  }

  if (status === "done") {
    return (
      <div className="modal-step">
        <Heading
          title="Thank you, talk soon."
          text="I'll reach out personally. No pressure and no spam, just a friendly hello when it suits you."
        />
        <button type="button" className={primary} onClick={onDone}>
          Back to the site
        </button>
      </div>
    );
  }

  return (
    <form className="modal-step" onSubmit={submit}>
      <Heading
        title="Thinking about a move?"
        text="Leave your details and I'll reach out when it suits you, or book a quick call now. Either way, there's no pressure."
      />
      <div className="mt-6 grid grid-cols-2 gap-1 rounded-full border border-line bg-white p-1">
        <span className="flex min-h-11 items-center justify-center rounded-full bg-navy px-3 text-center font-heading text-sm font-bold text-white">
          Leave my details
        </span>
        <button
          type="button"
          onClick={onBook}
          className="min-h-11 rounded-full px-3 font-heading text-sm font-bold text-navy hover:bg-mist"
        >
          Book a call
        </button>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={label}>Your name</span>
          <input name="name" required minLength={2} autoComplete="name" className={input} />
        </label>
        <label className="block">
          <span className={label}>Email</span>
          <input name="email" type="email" required autoComplete="email" className={input} />
        </label>
        <label className="block">
          <span className={label}>
            Phone <span className="font-normal tracking-normal normal-case">(optional)</span>
          </span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" className={input} />
        </label>
      </div>
      <fieldset className="mt-5 min-w-0">
        <legend className={label}>
          I&apos;m interested in{" "}
          <span className="font-normal tracking-normal normal-case">(optional)</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {INTERESTS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={interest === item}
              onClick={() => setInterest(interest === item ? "" : item)}
              className={`${chip} ${interest === item ? chipOn : chipOff}`}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>
      <Honeypot />
      {error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-800">
          {error}
        </p>
      ) : null}
      <button type="submit" className={primary} disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Reach out to me"}
      </button>
      <button
        type="button"
        onClick={onSkip}
        className="mt-3 min-h-11 w-full font-heading text-sm font-semibold text-muted underline-offset-4 hover:underline"
      >
        No thanks, just browsing
      </button>
      <p className="mt-2 text-center text-xs leading-5 text-muted">
        I&apos;ll only use your details to get back to you about your move.
      </p>
    </form>
  );
}

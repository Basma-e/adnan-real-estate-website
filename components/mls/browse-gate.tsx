"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { buttonCyan, fieldClass, labelClass } from "@/lib/site";

// After a visitor has opened 3 homes, ask for their name and contact info before more.
// They become a buyer lead in the CRM. Remembered on their device so they are asked only once.

const VIEWED_KEY = "shaben.viewedHomes";
const JOINED_KEY = "shaben.joined";
const FREE_VIEWS = 3;

function readViewed(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(VIEWED_KEY) ?? "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function BrowseGate({
  listingKey,
  listingLabel,
}: {
  listingKey: string;
  listingLabel: string;
}) {
  const formId = useId();
  const [locked, setLocked] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      if (localStorage.getItem(JOINED_KEY)) return;
      const viewed = readViewed();
      if (!viewed.includes(listingKey)) viewed.push(listingKey);
      localStorage.setItem(VIEWED_KEY, JSON.stringify(viewed.slice(-50)));
      if (viewed.length > FREE_VIEWS) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the browser's saved count once on load
        setLocked(true);
      }
    } catch {
      // Private browsing or storage turned off: never block the visitor.
    }
  }, [listingKey]);

  useEffect(() => {
    if (!locked) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [locked]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const name = get("name");
    const email = get("email");
    const phone = get("phone");
    if (!name || !email.includes("@") || !phone) {
      setStatus("error");
      setError("Please add your name, email and phone.");
      return;
    }
    setStatus("pending");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "buyer",
          name,
          email,
          phone,
          message: `Signed up to keep browsing homes on the website (was viewing ${listingLabel}).`,
          listingSlug: `mls-${listingKey}`,
          company: get("company"),
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Request failed");
      }
      localStorage.setItem(JOINED_KEY, new Date().toISOString());
      setLocked(false);
    } catch (e) {
      setStatus("error");
      setError(
        e instanceof Error && e.message !== "Request failed"
          ? e.message
          : "Something went wrong. Please try again, or call or text me.",
      );
    }
  }

  if (!locked) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/70 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <form
        onSubmit={onSubmit}
        noValidate
        aria-labelledby={`${formId}-title`}
        className="relative grid w-full max-w-md gap-4 border-t-4 border-gold bg-white p-6 shadow-2xl"
      >
        <div>
          <h2 id={`${formId}-title`} className="text-2xl font-medium text-navy">
            Keep exploring homes
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Create your free account to see every listing, full photos and new homes as they hit the
            market. I&rsquo;ll also send you homes that match what you&rsquo;re looking for.
          </p>
        </div>
        <div>
          <label htmlFor={`${formId}-name`} className={labelClass}>
            Name
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            autoComplete="name"
            required
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${formId}-email`} className={labelClass}>
            Email
          </label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor={`${formId}-phone`} className={labelClass}>
            Phone
          </label>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            className={fieldClass}
          />
        </div>
        <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <label htmlFor={`${formId}-company`}>Company</label>
          <input
            id={`${formId}-company`}
            name="company"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>
        {status === "error" ? (
          <p role="alert" className="text-sm text-ink">
            {error}
          </p>
        ) : null}
        <button type="submit" className={`${buttonCyan} w-full`} disabled={status === "pending"}>
          {status === "pending" ? "Saving" : "Continue browsing"}
        </button>
        <p className="text-center text-xs text-muted">Free. No spam. Unsubscribe anytime.</p>
      </form>
    </div>
  );
}

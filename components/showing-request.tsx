"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { buttonCyan, fieldClass, labelClass } from "@/lib/site";

type Status = "idle" | "pending" | "success" | "error";

const TIMES = [
  { value: "morning", label: "Morning", hint: "9 to 12" },
  { value: "afternoon", label: "Afternoon", hint: "12 to 5" },
  { value: "evening", label: "Evening", hint: "5 to 8" },
] as const;

const PREAPPROVAL = [
  { value: "yes", label: "Yes, pre-approved" },
  { value: "not-yet", label: "Not yet" },
  { value: "cash", label: "Paying cash" },
] as const;

function nextDays(count: number) {
  const days: { value: string; weekday: string; day: string }[] = [];
  const now = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const value = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
    days.push({
      value,
      weekday:
        i === 0 ? "Today" : i === 1 ? "Tmrw" : d.toLocaleDateString("en-CA", { weekday: "short" }),
      day: d.toLocaleDateString("en-CA", { month: "short", day: "numeric" }),
    });
  }
  return days;
}

const chip =
  "flex min-h-12 cursor-pointer flex-col items-center justify-center border px-2 py-2 text-center text-sm transition-colors peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy";

export function ShowingRequest({
  listingSlug,
  listingLabel,
}: {
  listingSlug: string;
  listingLabel: string;
}) {
  const formId = useId();
  const days = useMemo(() => nextDays(14), []);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (key: string) => String(data.get(key) ?? "").trim();

    const name = get("name");
    const email = get("email");
    const phone = get("phone");
    const date = get("date");
    const time = get("time");

    if (!name || !email || !phone) {
      setStatus("error");
      setErrorMessage("Please add your name, email and phone so I can confirm the time.");
      return;
    }
    if (!email.includes("@")) {
      setStatus("error");
      setErrorMessage("Enter a valid email address.");
      return;
    }
    if (!date || !time) {
      setStatus("error");
      setErrorMessage("Pick a day and a time that works for you.");
      return;
    }

    setStatus("pending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "showing",
          name,
          email,
          phone,
          message: get("message"),
          listingSlug,
          company: get("company"),
          showing: {
            listing: listingLabel,
            date,
            time,
            altDate: get("altDate"),
            altTime: get("altTime"),
            preapproval: get("preapproval"),
            hasAgent: get("hasAgent") === "yes",
          },
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error || "Request failed");
      }
      setStatus("success");
      form.reset();
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error && error.message !== "Request failed"
          ? error.message
          : "The request could not be sent. Please call or text me instead.",
      );
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="grid gap-3">
        <h2 className="text-lg font-medium text-navy">Showing requested</h2>
        <p className="text-base leading-7 text-ink">
          Thanks! I&rsquo;ll confirm your time by text or call, usually within the hour.
        </p>
        <button
          type="button"
          className="justify-self-start text-sm text-navy underline"
          onClick={() => setStatus("idle")}
        >
          Request another time
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative grid gap-5"
      aria-labelledby={`${formId}-legend`}
    >
      <div>
        <h2 id={`${formId}-legend`} className="text-lg font-medium text-navy">
          Book a showing
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          Pick a time and I&rsquo;ll confirm it with you. No cost, no pressure.
        </p>
      </div>

      <fieldset className="min-w-0">
        <legend className={labelClass}>Day</legend>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="radiogroup">
          {days.map((d, index) => (
            <label key={d.value} className="shrink-0">
              <input
                type="radio"
                name="date"
                value={d.value}
                defaultChecked={index === 1}
                className="peer sr-only"
              />
              <span className={`${chip} w-16 border-line bg-white text-ink`}>
                <span className="text-xs tracking-wide uppercase">{d.weekday}</span>
                <span className="font-medium">{d.day}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className={labelClass}>Time</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {TIMES.map((t) => (
            <label key={t.value}>
              <input type="radio" name="time" value={t.value} className="peer sr-only" />
              <span className={`${chip} border-line bg-white text-ink`}>
                <span className="font-medium">{t.label}</span>
                <span className="text-xs opacity-80">{t.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <details className="text-sm">
        <summary className="cursor-pointer text-navy underline">Add a backup time</summary>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${formId}-altDate`} className={labelClass}>
              Day
            </label>
            <select id={`${formId}-altDate`} name="altDate" className={fieldClass} defaultValue="">
              <option value="">Any day</option>
              {days.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.weekday} {d.day}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${formId}-altTime`} className={labelClass}>
              Time
            </label>
            <select id={`${formId}-altTime`} name="altTime" className={fieldClass} defaultValue="">
              <option value="">Any time</option>
              {TIMES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </details>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-name`} className={labelClass}>
            Name
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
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
        <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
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
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-pre`} className={labelClass}>
            Mortgage pre-approval
          </label>
          <select id={`${formId}-pre`} name="preapproval" className={fieldClass} defaultValue="">
            <option value="">Prefer not to say</option>
            {PREAPPROVAL.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${formId}-agent`} className={labelClass}>
            Working with an agent?
          </label>
          <select id={`${formId}-agent`} name="hasAgent" className={fieldClass} defaultValue="no">
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-message`} className={labelClass}>
          Anything I should know? (optional)
        </label>
        <textarea id={`${formId}-message`} name="message" rows={3} className={fieldClass} />
      </div>

      <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-company`}>Company</label>
        <input
          id={`${formId}-company`}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div aria-live="polite" className="text-sm text-ink">
        {status === "error" ? <p role="alert">{errorMessage}</p> : null}
      </div>

      <button
        type="submit"
        className={`${buttonCyan} w-full disabled:cursor-not-allowed disabled:opacity-70`}
        disabled={status === "pending"}
      >
        {status === "pending" ? "Sending" : "Request this showing"}
      </button>
    </form>
  );
}

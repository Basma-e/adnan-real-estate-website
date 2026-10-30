"use client";

import { useId, useState, type FormEvent } from "react";
import { buttonCyan, fieldClass, labelClass } from "@/lib/site";

type LeadType = "contact" | "valuation" | "listing" | "buyer";
type Status = "idle" | "pending" | "success" | "error";

export function LeadForm({
  type,
  listingSlug = "",
  submitLabel = "Send",
  showAddress = false,
  showMessage = true,
  legend,
}: {
  type: LeadType;
  listingSlug?: string;
  submitLabel?: string;
  showAddress?: boolean;
  showMessage?: boolean;
  legend: string;
}) {
  const formId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const address = String(data.get("address") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();

    if (!name || !email) {
      setStatus("error");
      setErrorMessage("Name and email are required.");
      return;
    }

    if (!email.includes("@")) {
      setStatus("error");
      setErrorMessage("Enter an email address.");
      return;
    }

    if (type === "valuation" && !address) {
      setStatus("error");
      setErrorMessage("Address is required for a valuation request.");
      return;
    }

    setStatus("pending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name,
          email,
          phone,
          message,
          address,
          listingSlug,
          company,
        }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMessage(
        "The message could not be sent. Call or email using the sample contact details.",
      );
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5" aria-labelledby={`${formId}-legend`}>
      <h2 id={`${formId}-legend`} className="text-lg font-medium text-navy">
        {legend}
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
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
            className={fieldClass}
          />
        </div>
        {showAddress ? (
          <div className="sm:col-span-2">
            <label htmlFor={`${formId}-address`} className={labelClass}>
              Address
            </label>
            <input
              id={`${formId}-address`}
              name="address"
              type="text"
              autoComplete="street-address"
              required={type === "valuation"}
              className={fieldClass}
            />
          </div>
        ) : null}
        {showMessage ? (
          <div className="sm:col-span-2">
            <label htmlFor={`${formId}-message`} className={labelClass}>
              Message
            </label>
            <textarea
              id={`${formId}-message`}
              name="message"
              rows={5}
              className={fieldClass}
            />
          </div>
        ) : null}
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
        {status === "pending" ? <p>Sending your request.</p> : null}
        {status === "success" ? (
          <p role="status">Thank you. Your request was sent.</p>
        ) : null}
        {status === "error" ? <p role="alert">{errorMessage}</p> : null}
      </div>
      <div>
        <button
          type="submit"
          className={`${buttonCyan} disabled:cursor-not-allowed disabled:opacity-70`}
          disabled={status === "pending"}
        >
          {status === "pending" ? "Sending" : submitLabel}
        </button>
      </div>
    </form>
  );
}

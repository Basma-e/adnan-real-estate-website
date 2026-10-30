"use client";

import { useState } from "react";

export type TestimonialItem = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  published: boolean;
};

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none ring-cyan-400 focus:ring-2";

export function TestimonialManager({ initial }: { initial: TestimonialItem[] }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState({ quote: "", name: "", detail: "", published: true });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function createTestimonial(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(draft),
    });
    const payload = (await response.json()) as { id?: string; error?: string };
    setPending(false);
    if (!response.ok || !payload.id) {
      setError(payload.error ?? "Could not add the testimonial");
      return;
    }
    setItems((current) => [{ id: payload.id!, ...draft }, ...current]);
    setDraft({ quote: "", name: "", detail: "", published: true });
  }

  async function save(item: TestimonialItem) {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        quote: item.quote,
        name: item.name,
        detail: item.detail,
        published: item.published,
      }),
    });
    const payload = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) setError(payload.error ?? "Could not save the testimonial");
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this testimonial?")) return;
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    setPending(false);
    if (!response.ok) {
      setError("Could not delete the testimonial");
      return;
    }
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function edit(id: string, patch: Partial<TestimonialItem>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={createTestimonial} className="grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold text-[#0c2340]">Add a testimonial</h2>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Quote
          <textarea className={`${fieldClass} min-h-24`} value={draft.quote} onChange={(event) => setDraft({ ...draft, quote: event.target.value })} required />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Name
            <input className={fieldClass} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Detail
            <input className={fieldClass} value={draft.detail} onChange={(event) => setDraft({ ...draft, detail: event.target.value })} required />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(event) => setDraft({ ...draft, published: event.target.checked })}
            className="size-4 accent-cyan-600"
          />
          Published
        </label>
        <button type="submit" disabled={pending} className="rounded-full bg-[#0c2340] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
          Add testimonial
        </button>
      </form>

      {error ? <p className="rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-700">{error}</p> : null}

      <ul className="grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <label className="grid gap-1 text-sm font-medium text-slate-700">
              Quote
              <textarea className={`${fieldClass} min-h-24`} value={item.quote} onChange={(event) => edit(item.id, { quote: event.target.value })} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Name
                <input className={fieldClass} value={item.name} onChange={(event) => edit(item.id, { name: event.target.value })} />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Detail
                <input className={fieldClass} value={item.detail} onChange={(event) => edit(item.id, { detail: event.target.value })} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={item.published}
                onChange={(event) => edit(item.id, { published: event.target.checked })}
                className="size-4 accent-cyan-600"
              />
              Published
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => save(item)} disabled={pending} className="rounded-full bg-[#0c2340] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                Save
              </button>
              <button type="button" onClick={() => remove(item.id)} disabled={pending} className="rounded-full border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700 disabled:opacity-60">
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useState } from "react";

type ListingStatus = "active" | "pending" | "sold";

export type ListingFormInitial = {
  id?: string;
  title: string;
  slug: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  status: ListingStatus;
  description: string;
  imageUrl: string;
  gallery: string;
  realtorUrl: string;
  published: boolean;
};

const emptyListing: ListingFormInitial = {
  title: "",
  slug: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  price: 0,
  beds: 0,
  baths: 0,
  sqft: 0,
  status: "active",
  description: "",
  imageUrl: "",
  gallery: "",
  realtorUrl: "",
  published: true,
};

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none ring-cyan-400 focus:ring-2";

export function ListingForm({ initial = emptyListing }: { initial?: ListingFormInitial }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);

  function update<K extends keyof ListingFormInitial>(key: K, value: ListingFormInitial[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onUpload(file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        setError(payload.error ?? "Upload failed");
        return;
      }
      update("imageUrl", payload.url);
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setSaved("");
    const editing = Boolean(values.id);
    const response = await fetch(editing ? `/api/admin/listings/${values.id}` : "/api/admin/listings", {
      method: editing ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: values.title,
        slug: values.slug,
        address: values.address,
        city: values.city,
        state: values.state,
        zip: values.zip,
        price: Number(values.price),
        beds: Number(values.beds),
        baths: Number(values.baths),
        sqft: Number(values.sqft),
        status: values.status,
        description: values.description,
        imageUrl: values.imageUrl,
        gallery: values.gallery
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
        realtorUrl: values.realtorUrl,
        published: values.published,
      }),
    });
    const payload = (await response.json()) as { id?: string; error?: string };
    setPending(false);
    if (!response.ok || !payload.id) {
      setError(payload.error ?? "Could not save the listing");
      return;
    }
    if (!editing) {
      window.location.href = `/admin/listings/${payload.id}`;
      return;
    }
    setSaved("Saved");
  }

  async function onDelete() {
    if (!values.id) return;
    if (!window.confirm("Delete this listing?")) return;
    setPending(true);
    const response = await fetch(`/api/admin/listings/${values.id}`, { method: "DELETE" });
    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error ?? "Could not delete the listing");
      setPending(false);
      return;
    }
    window.location.href = "/admin/listings";
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Title
          <input className={fieldClass} value={values.title} onChange={(event) => update("title", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Slug
          <input
            className={fieldClass}
            value={values.slug}
            onChange={(event) => update("slug", event.target.value)}
            placeholder="Leave blank to generate one from the title"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Address
          <input className={fieldClass} value={values.address} onChange={(event) => update("address", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          City
          <input className={fieldClass} value={values.city} onChange={(event) => update("city", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          State
          <input className={fieldClass} value={values.state} onChange={(event) => update("state", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          ZIP
          <input className={fieldClass} value={values.zip} onChange={(event) => update("zip", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Price
          <input className={fieldClass} type="number" min={0} step={1} value={values.price} onChange={(event) => update("price", Number(event.target.value))} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Beds
          <input className={fieldClass} type="number" min={0} step={1} value={values.beds} onChange={(event) => update("beds", Number(event.target.value))} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Baths
          <input className={fieldClass} type="number" min={0} step={0.5} value={values.baths} onChange={(event) => update("baths", Number(event.target.value))} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Square feet
          <input className={fieldClass} type="number" min={0} step={1} value={values.sqft} onChange={(event) => update("sqft", Number(event.target.value))} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Status
          <select className={fieldClass} value={values.status} onChange={(event) => update("status", event.target.value as ListingStatus)}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="sold">Sold</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:mt-7">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(event) => update("published", event.target.checked)}
            className="size-4 accent-cyan-600"
          />
          Published
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Description
          <textarea className={`${fieldClass} min-h-32`} value={values.description} onChange={(event) => update("description", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Main photo URL
          <input className={fieldClass} value={values.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Upload a main photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => onUpload(event.target.files?.[0])}
            className="text-sm"
          />
          {uploading ? <span className="text-xs text-slate-500">Uploading…</span> : null}
        </label>
        {values.imageUrl ? (
          // Admin previews can point at any saved URL, including a file just written to /uploads.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={values.imageUrl} alt="" className="h-40 w-full rounded-2xl object-cover sm:col-span-2" />
        ) : null}
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          REALTOR.ca link
          <input
            className={fieldClass}
            type="url"
            inputMode="url"
            value={values.realtorUrl}
            onChange={(event) => update("realtorUrl", event.target.value)}
            placeholder="https://www.realtor.ca/..."
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
          Gallery
          <textarea
            className={`${fieldClass} min-h-28`}
            value={values.gallery}
            onChange={(event) => update("gallery", event.target.value)}
            placeholder="One image URL per line"
          />
        </label>
      </div>

      {error ? <p className="rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-700">{error}</p> : null}
      {saved ? <p className="text-sm font-medium text-cyan-700">{saved}</p> : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={pending || uploading}
          className="rounded-full bg-[#0c2340] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save listing"}
        </button>
        {values.id ? (
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="rounded-full border border-rose-300 px-5 py-3 text-sm font-semibold text-rose-700 disabled:opacity-60"
          >
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}

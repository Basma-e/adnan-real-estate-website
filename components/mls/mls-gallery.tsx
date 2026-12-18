"use client";
/* eslint-disable @next/next/no-img-element -- DDF® photos are hot-linked from CREA's CDN as CREA recommends */

import { useCallback, useEffect, useState } from "react";

export function MlsGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const count = photos.length;
  const go = useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, go]);

  if (count === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center bg-mist text-sm text-muted">
        Photos coming soon
      </div>
    );
  }

  const arrow =
    "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-white/90 text-2xl text-navy shadow hover:bg-white";

  return (
    <div className="grid gap-3">
      <div className="relative aspect-[16/10] overflow-hidden bg-mist">
        <button
          type="button"
          className="block h-full w-full"
          onClick={() => setOpen(true)}
          aria-label="Open full-screen photos"
        >
          <img
            src={photos[index]}
            alt={`${alt}, photo ${index + 1}`}
            className="h-full w-full object-cover"
          />
        </button>
        {count > 1 ? (
          <>
            <button
              type="button"
              className={`${arrow} left-3`}
              onClick={() => go(-1)}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              className={`${arrow} right-3`}
              onClick={() => go(1)}
              aria-label="Next photo"
            >
              ›
            </button>
            <span className="absolute right-3 bottom-3 bg-navy/80 px-2 py-1 text-xs text-white">
              {index + 1} / {count}
            </span>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={`block h-16 w-24 overflow-hidden border-2 ${i === index ? "border-gold" : "border-transparent opacity-80 hover:opacity-100"}`}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photos"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={() => setOpen(false)}
        >
          <img
            src={photos[index]}
            alt={`${alt}, photo ${index + 1}`}
            className="max-h-[88vh] max-w-[94vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="absolute top-4 right-4 h-11 w-11 bg-white/90 text-xl text-navy"
            onClick={() => setOpen(false)}
            aria-label="Close photos"
          >
            ✕
          </button>
          {count > 1 ? (
            <>
              <button
                type="button"
                className={`${arrow} left-4`}
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                aria-label="Previous photo"
              >
                ‹
              </button>
              <button
                type="button"
                className={`${arrow} right-4`}
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                aria-label="Next photo"
              >
                ›
              </button>
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white">
                {index + 1} / {count}
              </span>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

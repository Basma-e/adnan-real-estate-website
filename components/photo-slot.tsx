import Image from "next/image";

// A spot for a photo. With a photo it shows the image; without one it shows a
// labelled placeholder on previews only, and nothing on the live site.

const isLive = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";

export function PhotoSlot({
  src,
  alt,
  label,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  position,
}: {
  src: string | null;
  alt: string;
  label: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  position?: string;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }
  if (isLive) return null;
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden border-2 border-dashed border-gold/60 bg-[repeating-linear-gradient(135deg,rgb(201_165_92/0.08)_0_12px,transparent_12px_24px)] ${className}`}
    >
      <span className="rounded-full bg-white/90 px-4 py-2 text-center font-heading text-xs font-bold tracking-wide text-navy">
        Photo: {label}
      </span>
    </div>
  );
}

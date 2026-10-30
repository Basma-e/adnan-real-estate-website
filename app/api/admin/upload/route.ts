import { createHash, randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { unauthorizedResponse } from "@/lib/admin-session";

const maxBytes = 5 * 1024 * 1024;

type ImageKind = "image/jpeg" | "image/png" | "image/webp";

function sniff(bytes: Buffer): ImageKind | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

function extension(kind: ImageKind) {
  if (kind === "image/jpeg") return "jpg";
  if (kind === "image/png") return "png";
  return "webp";
}

function safeBase(name: string) {
  const base = name.split(/[/\\]/).pop() ?? "photo";
  const cleaned = base
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return cleaned || "photo";
}

async function uploadToCloudinary(bytes: Buffer, kind: ImageKind, filename: string) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET ?? "";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHash("sha1").update(`timestamp=${timestamp}${apiSecret}`).digest("hex");

  const body = new FormData();
  body.append("file", new Blob([new Uint8Array(bytes)], { type: kind }), filename);
  body.append("api_key", apiKey);
  body.append("timestamp", timestamp);
  body.append("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const payload = (await response.json()) as { secure_url?: string; error?: { message?: string } };
  if (!response.ok || !payload.secure_url) {
    console.error("Cloudinary upload failed:", payload.error?.message ?? response.status);
    return null;
  }
  return payload.secure_url;
}

export async function POST(request: Request) {
  const denied = await unauthorizedResponse();
  if (denied) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid upload" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a photo to upload" }, { status: 400 });
  }
  if (file.size > maxBytes) {
    return Response.json({ error: "Photos must be 5 MB or smaller" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) {
    return Response.json({ error: "Upload a JPEG, PNG, or WebP photo" }, { status: 400 });
  }

  const filename = `${Date.now()}-${randomBytes(3).toString("hex")}-${safeBase(file.name)}.${extension(kind)}`;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const url = await uploadToCloudinary(bytes, kind, filename);
    if (!url) return Response.json({ error: "Photo upload failed" }, { status: 502 });
    return Response.json({ url });
  }

  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), bytes);
  return Response.json({ url: `/uploads/${filename}` });
}

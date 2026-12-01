import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { guardUser } from "@/lib/admin-auth";
import {
  getSupabaseAdmin,
  storageBucket,
  supabaseAdminConfigured,
} from "@/lib/supabase/admin";
import { supabasePublicConfig } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return Boolean(
    value &&
      typeof value === "object" &&
      "type" in value &&
      "size" in value &&
      "arrayBuffer" in value &&
      typeof (value as { arrayBuffer?: unknown }).arrayBuffer === "function",
  );
}

export async function GET(request: NextRequest) {
  const denied = await guardUser(request);
  if (denied) return denied;

  if (!supabaseAdminConfigured()) {
    return NextResponse.json({ ok: false, error: "Image storage is not configured." }, { status: 503 });
  }

  const client = getSupabaseAdmin();
  const publicConfig = supabasePublicConfig();
  if (!client || !publicConfig) {
    return NextResponse.json({ ok: false, error: "Image storage is not configured." }, { status: 503 });
  }

  const { data, error } = await client.storage.from(storageBucket()).list("", {
    limit: 200,
    sortBy: { column: "name", order: "asc" },
  });
  if (error) {
    return NextResponse.json({ ok: false, error: "Could not list uploaded images." }, { status: 502 });
  }

  const bucket = storageBucket();
  const base = `${publicConfig.url.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/`;
  const images = (data ?? [])
    .filter((item) => item.name && !item.name.startsWith("."))
    .map((item) => `${base}${encodeURIComponent(item.name)}`);

  return NextResponse.json(
    { ok: true, images },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  const denied = await guardUser(request);
  if (denied) return denied;

  if (!supabaseAdminConfigured()) {
    return NextResponse.json({ ok: false, error: "Image storage is not configured." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Send an image as multipart form data." }, { status: 400 });
  }

  const file = form.get("file");
  if (!isUploadedFile(file)) {
    return NextResponse.json({ ok: false, error: "Choose an image file." }, { status: 400 });
  }
  if (!allowedTypes.has(file.type)) {
    return NextResponse.json(
      { ok: false, error: "Use a JPG, PNG, WebP or AVIF image." },
      { status: 400 },
    );
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, error: "The image must be under 5 MB." },
      { status: 400 },
    );
  }

  const client = getSupabaseAdmin();
  const publicConfig = supabasePublicConfig();
  if (!client || !publicConfig) {
    return NextResponse.json({ ok: false, error: "Image storage is not configured." }, { status: 503 });
  }

  const extension = extensions[file.type];
  const path = `${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await client.storage
    .from(storageBucket())
    .upload(path, buffer, { contentType: file.type, cacheControl: "3600", upsert: false });
  if (error) {
    console.error("Tyre image upload failed:", error.message);
    return NextResponse.json({ ok: false, error: "Could not upload the image." }, { status: 502 });
  }

  const bucket = storageBucket();
  const image = `${publicConfig.url.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${path}`;
  return NextResponse.json({ ok: true, image, path });
}

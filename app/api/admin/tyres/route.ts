import { NextResponse, type NextRequest } from "next/server";
import { guardUser } from "@/lib/admin-auth";
import {
  listLocalImages,
  listUploadedImages,
  readCatalogue,
  readCatalogueWithSource,
  validateTyre,
  writeCatalogue,
} from "@/lib/catalogue";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = await guardUser(request);
  if (denied) return denied;

  const [catalogue, images, uploadedImages] = await Promise.all([
    readCatalogueWithSource(),
    listLocalImages(),
    listUploadedImages(),
  ]);

  return NextResponse.json(
    { ok: true, ...catalogue, images, uploadedImages },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  const denied = await guardUser(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send valid JSON." }, { status: 400 });
  }

  const result = validateTyre(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }

  const [images, uploadedImages] = await Promise.all([
    listLocalImages(),
    listUploadedImages(),
  ]);
  if (!images.includes(result.value.image) && !uploadedImages.includes(result.value.image)) {
    return NextResponse.json(
      { ok: false, error: "Choose a bundled image or upload one before saving." },
      { status: 400 },
    );
  }

  const items = await readCatalogue();
  const index = items.findIndex((item) => item.sku === result.value.sku);
  if (index >= 0) items[index] = result.value;
  else items.push(result.value);

  try {
    await writeCatalogue(items);
  } catch (error) {
    console.error("Tyre catalogue save failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not save the catalogue. Check the Supabase database connection." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, items, saved: result.value.sku });
}

export async function DELETE(request: NextRequest) {
  const denied = await guardUser(request);
  if (denied) return denied;

  const sku = new URL(request.url).searchParams.get("sku")?.trim() ?? "";
  if (!sku) {
    return NextResponse.json({ ok: false, error: "Provide a SKU to delete." }, { status: 400 });
  }

  const current = await readCatalogue();
  const items = current.filter((item) => item.sku !== sku);
  if (items.length === current.length) {
    return NextResponse.json({ ok: false, error: "That SKU is not in the catalogue." }, { status: 404 });
  }

  try {
    await writeCatalogue(items);
  } catch (error) {
    console.error("Tyre catalogue delete failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not update the catalogue. Check the Supabase database connection." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, items, deleted: sku });
}

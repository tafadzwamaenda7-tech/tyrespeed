import { NextResponse } from "next/server";
import { readCatalogue } from "@/lib/catalogue";
import { indicativeNotice } from "@/lib/inventory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { items: await readCatalogue(), notice: indicativeNotice },
    { headers: { "Cache-Control": "no-store" } },
  );
}

import { NextResponse, type NextRequest } from "next/server";
import { guardUser } from "@/lib/admin-auth";
import { readRecords, resolveDataFile } from "@/lib/persistence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = await guardUser(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const type = url.searchParams.get("type") ?? "all";
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const parsedLimit = Number(url.searchParams.get("limit") ?? "50");
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(Math.trunc(parsedLimit), 1), 200)
    : 50;

  const [allBookings, allQuotes] = await Promise.all([
    readRecords<Record<string, unknown>>(resolveDataFile(process.env.BOOKING_DATA_FILE, "bookings.jsonl")),
    readRecords<Record<string, unknown>>(resolveDataFile(process.env.QUOTE_DATA_FILE, "quotes.jsonl")),
  ]);

  const withinRange = (record: Record<string, unknown>): boolean => {
    const created = typeof record.createdAt === "string" ? record.createdAt.slice(0, 10) : "";
    if (from && created < from) return false;
    if (to && created > to) return false;
    return true;
  };

  const bookings = type === "quote"
    ? []
    : allBookings.filter(withinRange).slice(-limit).reverse();
  const quotes = type === "booking"
    ? []
    : allQuotes.filter(withinRange).slice(-limit).reverse();

  return NextResponse.json({
    ok: true,
    filters: { type, from, to, limit },
    total: bookings.length + quotes.length,
    bookings,
    quotes,
  });
}

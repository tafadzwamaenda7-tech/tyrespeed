import { NextResponse, type NextRequest } from "next/server";
import {
  applyPendingCookies,
  createSupabaseRequestClient,
  type PendingCookie,
} from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const pending: PendingCookie[] = [];
  const supabase = createSupabaseRequestClient(request, (items) => pending.push(...items));
  if (supabase) await supabase.auth.signOut();

  const response = NextResponse.redirect(new URL("/admin/login", request.url), { status: 303 });
  applyPendingCookies(response, pending);
  return response;
}

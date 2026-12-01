import { NextResponse, type NextRequest } from "next/server";
import { isRateLimited } from "@/lib/rate-limit";
import { supabaseAuthConfigured } from "@/lib/supabase/config";
import {
  applyPendingCookies,
  createSupabaseRequestClient,
  type PendingCookie,
} from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (isRateLimited(request, { namespace: "login", maxPerWindow: 10 })) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  if (!supabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase login is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send valid JSON." }, { status: 400 });
  }

  const payload = body as { email?: unknown; password?: unknown };
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Enter your email and password." }, { status: 400 });
  }

  const pending: PendingCookie[] = [];
  const supabase = createSupabaseRequestClient(request, (items) => pending.push(...items));
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase login is not configured." },
      { status: 503 },
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    const response = NextResponse.json(
      { ok: false, error: "Email or password is incorrect." },
      { status: 401 },
    );
    applyPendingCookies(response, pending);
    return response;
  }

  const response = NextResponse.json({ ok: true, email: data.user.email?.toLowerCase() });
  applyPendingCookies(response, pending);
  return response;
}

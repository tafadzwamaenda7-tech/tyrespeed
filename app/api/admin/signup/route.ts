import { NextResponse, type NextRequest } from "next/server";
import { isRateLimited } from "@/lib/rate-limit";
import { guardUser } from "@/lib/admin-auth";
import { getSupabaseAdmin, supabaseAdminConfigured } from "@/lib/supabase/admin";
import { supabaseAuthConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (isRateLimited(request, { namespace: "signup", maxPerWindow: 5 })) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  if (!supabaseAuthConfigured() || !supabaseAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Sign-up is not configured on this server." },
      { status: 503 },
    );
  }

  const denied = await guardUser(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Send valid JSON." }, { status: 400 });
  }

  const payload = body as { email?: unknown; password?: unknown };
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";

  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Enter your email and password." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Use a password of at least 8 characters." },
      { status: 400 },
    );
  }

  const client = getSupabaseAdmin();
  if (!client) {
    return NextResponse.json(
      { ok: false, error: "Sign-up is not configured on this server." },
      { status: 503 },
    );
  }

  const { data, error } = await client.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error) {
    const message = /already registered|already exists/i.test(error.message)
      ? "This account already exists. Sign in instead."
      : "Could not create the account. Try again.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, email: data.user?.email ?? email });
}

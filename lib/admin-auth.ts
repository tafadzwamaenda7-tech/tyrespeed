import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { isRateLimited } from "@/lib/rate-limit";
import { supabaseAuthConfigured } from "@/lib/supabase/config";
import { createSupabasePageClient, createSupabaseRequestClient } from "@/lib/supabase/server";

/** API guard: requires any signed-in Supabase user. */
export async function guardUser(request: NextRequest): Promise<NextResponse | null> {
  if (!supabaseAuthConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Supabase login is not configured." },
      { status: 503 },
    );
  }

  if (isRateLimited(request, { namespace: "user", maxPerWindow: 30 })) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  const supabase = createSupabaseRequestClient(request, () => undefined);
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase login is not configured." },
      { status: 503 },
    );
  }

  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
  }

  return null;
}

/** Page guard: redirects signed-out visitors to the login screen. */
export async function guardUserPage(next: string): Promise<string> {
  if (!supabaseAuthConfigured()) redirect("/admin/login?error=unconfigured");

  const supabase = await createSupabasePageClient();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  if (!data.user) {
    redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  }

  return data.user.email?.toLowerCase() ?? "";
}

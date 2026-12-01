import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabasePublicConfig } from "@/lib/supabase/config";

/** Server-only Supabase client. The service-role key bypasses RLS, so never expose it. */
let cachedAdmin: SupabaseClient | null = null;

export function supabaseAdminConfigured(): boolean {
  return Boolean(
    supabasePublicConfig() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const publicConfig = supabasePublicConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!publicConfig || !key) return null;

  if (!cachedAdmin) {
    cachedAdmin = createClient(publicConfig.url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return cachedAdmin;
}

export function storageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "tyre-images";
}

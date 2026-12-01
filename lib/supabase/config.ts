/** Public Supabase values are safe for the browser and for Edge middleware. */
export function supabasePublicConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return url && key ? { url, key } : null;
}

export function supabaseAuthConfigured(): boolean {
  return Boolean(supabasePublicConfig());
}

export function supabaseDbUrl(): string | null {
  const url = process.env.SUPABASE_DB_URL?.trim();
  if (!url || url.includes("[YOUR-DATABASE-PASSWORD]")) return null;
  return url;
}

export function supabaseDbConfigured(): boolean {
  return supabaseDbUrl() !== null;
}

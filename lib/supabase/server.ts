import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { supabasePublicConfig } from "@/lib/supabase/config";

export type PendingCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

/** Server Component client. Token refreshes are handled by middleware. */
export async function createSupabasePageClient() {
  const config = supabasePublicConfig();
  if (!config) return null;

  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) {
            store.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies; middleware owns refreshes.
        }
      },
    },
  });
}

/** Route Handler client. Cookie writes are collected and applied to the response. */
export function createSupabaseRequestClient(
  request: NextRequest,
  collect: (items: PendingCookie[]) => void,
) {
  const config = supabasePublicConfig();
  if (!config) return null;

  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items) => collect(items),
    },
  });
}

export function applyPendingCookies(response: NextResponse, items: PendingCookie[]): void {
  response.headers.set("Cache-Control", "private, no-store");
  for (const { name, value, options } of items) {
    response.cookies.set(name, value, options);
  }
}

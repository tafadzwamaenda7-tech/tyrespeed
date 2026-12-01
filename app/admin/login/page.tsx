import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin/admin-login";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to internal workshop tools.",
  alternates: { canonical: "/admin/login" },
  robots: { index: false, follow: false },
};

function safeNext(value: string | undefined): string {
  if (!value || !/^\/admin(?:\/|$)/.test(value) || value.startsWith("//")) return "/admin/tyres";
  return value;
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <AdminLogin
      next={safeNext(params.next)}
      notice={
        params.error === "unconfigured" ? "Supabase login is not configured on this server." : ""
      }
    />
  );
}

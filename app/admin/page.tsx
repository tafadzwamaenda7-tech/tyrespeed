import type { Metadata } from "next";
import { guardUserPage } from "@/lib/admin-auth";
import { AdminSubmissions } from "@/components/admin/admin-submissions";

export const metadata: Metadata = {
  title: "Submissions",
  description: "Internal submission review.",
  alternates: { canonical: "/admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await guardUserPage("/admin");
  return <AdminSubmissions />;
}

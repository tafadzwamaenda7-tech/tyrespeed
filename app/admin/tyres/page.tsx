import type { Metadata } from "next";
import { guardUserPage } from "@/lib/admin-auth";
import { AdminTyres } from "@/components/admin/admin-tyres";

export const metadata: Metadata = {
  title: "Tyre catalogue",
  description: "Internal tyre catalogue editor.",
  alternates: { canonical: "/admin/tyres" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminTyresPage() {
  await guardUserPage("/admin/tyres");
  return <AdminTyres />;
}

"use client";

import { usePathname } from "next/navigation";

/** Public chrome is hidden inside the dashboard, but kept on the login page. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const insideDashboard = pathname?.startsWith("/admin") && pathname !== "/admin/login";
  if (insideDashboard) return null;
  return <>{children}</>;
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { bookHref } from "@/lib/contact-links";
import { site } from "@/lib/site";

/** Small-screen conversion strip. Hidden on the contact page, where Book lives, and while the menu is open via CSS. */
export function MobileActionBar() {
  const pathname = usePathname();
  if (pathname === "/contact") return null;

  return (
    <nav className="mobile-action-bar" aria-label="Quick actions">
      <a href={site.phoneHref} className="mobile-action" aria-label={`Call ${site.phoneDisplay}`}>
        Call
      </a>
      <Link href={bookHref()} className="mobile-action mobile-action-primary">
        Book
      </Link>
    </nav>
  );
}

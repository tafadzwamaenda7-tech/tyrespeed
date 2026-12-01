import { redirect } from "next/navigation";
import { faqHref } from "@/lib/contact-links";

type Params = { searchParams: Promise<{ q?: string }> };

export default async function FaqPage({ searchParams }: Params) {
  const params = await searchParams;
  redirect(faqHref(params.q));
}

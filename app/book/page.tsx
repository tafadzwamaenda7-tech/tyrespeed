import { redirect } from "next/navigation";
import { bookHref } from "@/lib/contact-links";

export const dynamic = "force-dynamic";

type Params = {
  searchParams: Promise<{ service?: string; vehicle?: string; day?: string; slot?: string }>;
};

export default async function BookPage({ searchParams }: Params) {
  const params = await searchParams;
  redirect(bookHref(params));
}

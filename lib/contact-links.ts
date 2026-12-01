export type BookingQuery = {
  service?: string;
  vehicle?: string;
  day?: string;
  slot?: string;
};

/** Book CTAs land on the booking form that lives inside the contact page. */
export function bookHref(params: BookingQuery = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return `/contact${query ? `?${query}` : ""}#book`;
}

/** FAQ links land on the FAQ section inside the same contact page. */
export function faqHref(query = ""): string {
  const trimmed = query.trim();
  return `/contact${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ""}#faq`;
}

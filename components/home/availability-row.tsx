import Link from "next/link";
import { bookHref } from "@/lib/contact-links";
import { nextSlots, slotLabel } from "@/lib/bookings";
import type { Slot } from "@/lib/types";

export function AvailabilityRow({ slots }: { slots: Slot[] }) {
  const upcoming = nextSlots(slots, 5);

  return (
    <section className="slots-strip" aria-labelledby="next-slots-heading">
      <p id="next-slots-heading" className="slots-label">Upcoming workshop times</p>
      <div className="slots-strip-items">
        {upcoming.map((slot) => (
          <Link
            key={`${slot.date}-${slot.time}`}
            className="chip chip-slot"
            href={bookHref({ slot: `${slot.date}|${slot.time}` })}
          >
            {slotLabel(slot.date, slot.time)} bay {slot.bay}
          </Link>
        ))}
        <Link href={bookHref()} className="text-link slots-link">See the full schedule</Link>
      </div>
    </section>
  );
}

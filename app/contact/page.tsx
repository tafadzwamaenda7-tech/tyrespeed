import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import { FaqList } from "@/components/faq/faq-list";
import { bookedSlots } from "@/lib/booked-slots";
import { generateSlots } from "@/lib/bookings";
import { site, whatsappLink } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact tyrespeed",
  description:
    "Call, message or book at our Eastlea workshop. Find directions, opening hours and answers to common questions.",
  alternates: { canonical: "/contact" },
};

type Params = {
  searchParams: Promise<{
    service?: string;
    vehicle?: string;
    day?: string;
    slot?: string;
    q?: string;
  }>;
};

const whatsappHref = whatsappLink(
  "Hello tyrespeed, I have a question about tyres, fitting or alignment.",
);

export default async function ContactPage({ searchParams }: Params) {
  const params = await searchParams;
  const slots = generateSlots(14, new Date(), await bookedSlots());

  return (
    <div className="wrap page contact-page">
      <header className="page-head page-head--compact">
        <h1>Contact tyrespeed</h1>
        <p className="lede">
          Book a slot, ask a question or find the workshop in Eastlea. Call or message us, or come to the counter.
        </p>
        <div className="contact-actions">
          <a href={site.phoneHref} className="btn btn-accent" data-track="call">
            Call {site.phoneDisplay}
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline"
            data-track="whatsapp"
          >
            WhatsApp
          </a>
          <a href={site.mapsHref} target="_blank" rel="noreferrer" className="btn btn-outline">
            Get directions
          </a>
        </div>
      </header>

      <section className="section contact-info" aria-labelledby="contact-info-heading">
        <h2 id="contact-info-heading">Visit or message us</h2>
        <div className="contact-grid">
          <div className="contact-block">
            <h3>Workshop</h3>
            <p>{site.address}</p>
            <p>{site.hoursCompact}</p>
            <a href={site.mapsHref} target="_blank" rel="noreferrer" className="text-link">
              Get directions
            </a>
          </div>
          <div className="contact-block">
            <h3>Direct contact</h3>
            <p>
              <a href={site.phoneHref} data-track="call">{site.phoneDisplay}</a>
            </p>
            <p>
              <a href={whatsappHref} target="_blank" rel="noreferrer" data-track="whatsapp">
                WhatsApp {site.whatsappDisplay}
              </a>
            </p>
            <p>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
            <p>
              <a href={site.facebookHref} target="_blank" rel="noreferrer">
                Facebook
              </a>
            </p>
          </div>
        </div>
      </section>

      <section id="book" className="section contact-section" aria-label="Book a slot">
        <BookingForm
          slots={slots}
          initialService={params.service ?? ""}
          initialVehicle={params.vehicle ?? ""}
          initialDay={params.day ?? ""}
          initialSlot={params.slot ?? ""}
        />
      </section>

      <section id="faq" className="section contact-section" aria-labelledby="contact-faq-heading">
        <div className="heading-inline">
          <h2 id="contact-faq-heading" className="section-title">Frequently asked questions</h2>
          <span className="count">Answers from the counter</span>
        </div>
        <FaqList initialQuery={params.q ?? ""} />
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FeaturedTyres } from "@/components/home/featured-tyres";
import { FitmentBar } from "@/components/home/fitment-bar";
import { FaqList } from "@/components/faq/faq-list";
import { QuoteReviewButton } from "@/components/utilities/quote-review-button";
import { bookHref, faqHref } from "@/lib/contact-links";
import { readCatalogue } from "@/lib/catalogue";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const categories = [
  {
    title: "Agricultural",
    type: "Agricultural",
    image: "/images/done10-18-4-30-Farmax-FAR313-8PLY-300x300.jpg",
    alt: "Agricultural tyre tread in close-up",
  },
  {
    title: "Commercial",
    type: "Commercial",
    image: "/images/Wholesale Used Tires.jpg",
    alt: "Wholesale used tyres ready for resale",
  },
  {
    title: "Forklift",
    type: "Forklift",
    image: "/images/Good Quality Forklift Click Tire Solid Tire 21_8-9 23_9-10.jpg",
    alt: "Solid forklift tyre in close-up",
  },
  {
    title: "Mining & OTR",
    type: "Mining & OTR",
    image: "/images/ADDO INDIA E-3 L-3 OTR MINING TYRES FROM INDIA.jpg",
    alt: "OTR mining tyre tread in close-up",
  },
  {
    title: "Off Road",
    type: "Off Road",
    image: "/images/Top 11 Best off Road Tire for Daily Driving (FREE SHIPPING) in 2024 - Motoring Essentials Guide.jpg",
    alt: "Off-road tyre fitted to a vehicle wheel",
  },
  {
    title: "Passenger",
    type: "Passenger",
    image: "/images/passenger-tyres.jpg",
    alt: "Passenger car tyre tread in close-up",
  },
  {
    title: "Truck Rims",
    type: "Truck Rims",
    image: "/images/Artboard-–-10.avif",
    alt: "Truck rim in close-up",
  },
  {
    title: "Inner Tubes",
    type: "Inner Tubes",
    image: "/images/Artboard-–-112.avif",
    alt: "Inner tube and valve detail",
  },
];

const brandImages = [
  ["Yokohama.jpg", "Yokohama"],
  ["PIRELLI OFFERS FANS THE CHANCE TO WIN A TRIP TO___.jpg", "Pirelli"],
  ["Neumatico Bf Goodrich All Terrain T_a Ko3 285_65 R18 Lre Rwl S.jpg", "BFGoodrich"],
  ["Michelin Logo and symbol, meaning, history, WebP,___.jpg", "Michelin"],
  ["Hankook Logo PNG Vector (EPS) Free Download.jpg", "Hankook"],
  ["Dunlop Logo.jpg", "Dunlop"],
  ["Bridgestone commits a European record €207m___.jpg", "Bridgestone"],
].map(([file, alt]) => ({ src: `/images/${encodeURIComponent(file)}`, alt }));

export default async function HomePage() {
  const items = await readCatalogue();
  const tyreSizes = Array.from(new Set(items.map((item) => item.size))).sort();
  const categoriesWithCounts = categories.map((category) => ({
    ...category,
    href: `/tyres?type=${encodeURIComponent(category.type)}`,
    count: items.filter((item) => item.vehicleType === category.type).length,
  }));

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-image">
          <Image
            src="/images/hero-tyre-stack.jpg"
            alt="Stack of car tyres with an alloy wheel in a workshop"
            fill
            sizes="100vw"
            priority
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="wrap hero-inner">
          <h1 id="hero-heading" className="hero-title">
            <span>Tyres for</span>
            <span>Harare roads</span>
          </h1>
          <p className="hero-lede">
            Check indicative sizes, then book fitting, balancing and alignment at our Eastlea workshop.
          </p>
          <div className="hero-actions">
            <Link href="/tyres" className="btn btn-accent btn-lg">Find tyres</Link>
            <Link href="/services" className="btn btn-outline btn-lg">See services</Link>
          </div>
        </div>
      </section>

      <div className="wrap">
        <FitmentBar sizes={tyreSizes} />
      </div>

      <section className="wrap trust-band" aria-labelledby="trust-heading">
        <div className="trust-copy">
          <span className="section-eyebrow">Tyres you can trust</span>
          <h2 id="trust-heading">The right tyre, fitted properly.</h2>
          <p>
            From passenger cars to mining and agricultural vehicles, we supply, fit and balance tyres
            for Harare roads. Every fitment is checked before the job card is closed.
          </p>
          <Link href="/tyres" className="btn btn-accent">View catalogue</Link>
        </div>
        <div className="trust-media" data-reveal>
          <Image
            src="/images/tyre-depot.jpg"
            alt="Rows of stacked tyres in the workshop depot"
            fill
            sizes="(max-width: 900px) 100vw, 40vw"
          />
        </div>
      </section>

      <section className="wrap section" aria-labelledby="categories-heading">
        <div className="heading-inline">
          <h2 id="categories-heading" className="section-title" data-reveal>Tyres by vehicle</h2>
          <Link href="/tyres" className="btn btn-outline btn-sm">View all</Link>
        </div>
        <div className="category-rail">
          {categoriesWithCounts.map((category) => (
            <Link href={category.href} key={category.title} className="category-tile" data-reveal>
              <span className="category-media">
                <Image src={category.image} alt={category.alt} fill sizes="(max-width: 720px) 58vw, (max-width: 1020px) 25vw, 300px" />
              </span>
              <span className="category-meta">
                <span className="category-label">{category.title}</span>
                <span className="category-count" aria-label={category.count > 0 ? `${category.count} indicative catalogue listings in this category` : "Ask the workshop about this category"}>
                  {category.count > 0
                    ? `${category.count} indicative ${category.count === 1 ? "listing" : "listings"}`
                    : "Ask about availability"}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section" aria-labelledby="featured-heading">
        <div className="section-head-row">
          <h2 id="featured-heading" className="section-title" data-reveal>Bestsellers</h2>
          <QuoteReviewButton />
        </div>
        <FeaturedTyres items={items} />
      </section>

      <section className="wrap section" aria-labelledby="workshop-heading">
        <span className="section-eyebrow">Workshop</span>
        <h2 id="workshop-heading" className="section-title" data-reveal>Fitting, balancing, alignment</h2>
        <div className="work-copy">
          <p>
            Our Eastlea workshop handles tyre work, balancing and alignment. Each job is measured before it is
            adjusted and the figures go on the job card.
          </p>
        </div>

        <div className="work-media" data-reveal>
          <Image
            src="/images/bead-cleaning-269x230.jpg"
            alt="Cleaning a tyre bead at the Eastlea workshop"
            fill
            sizes="(max-width: 900px) 100vw, 1100px"
          />
        </div>

        <div className="how-cards" data-reveal>
          <article className="how-card">
            <span className="how-card-num" aria-hidden="true">01</span>
            <h3>On arrival</h3>
            <p>{site.arrival[0].detail}</p>
          </article>
          <article className="how-card">
            <span className="how-card-num" aria-hidden="true">02</span>
            <h3>Before we start</h3>
            <p>{site.arrival[1].detail}</p>
            <p>{site.arrival[2].detail}</p>
          </article>
          <article className="how-card">
            <span className="how-card-num" aria-hidden="true">03</span>
            <h3>At collection</h3>
            <p>{site.arrival[3].detail}</p>
          </article>
        </div>

        <div className="service-cards">
          {services.slice(0, 4).map((service) => (
            <div key={service.slug} className="service-card">
              <div className="service-card-top">
                <h3 className="service-card-title">
                  <Link href={`/services/${service.slug}`}>{service.title}</Link>
                </h3>
                <div className="service-card-meta">
                  <span className="service-card-duration">{service.durationMin} min</span>
                </div>
              </div>
              <Link href={bookHref({ service: service.slug })} className="btn btn-accent btn-sm">
                Book
              </Link>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "var(--sp-5)" }}>
          <Link href="/services" className="btn btn-outline">View all services</Link>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="brands-heading">
        <span className="section-eyebrow">Brands we stock</span>
        <h2 id="brands-heading" className="section-title" data-reveal>Brands we fit</h2>
        <div className="brand-marquee">
          <div className="brand-track brand-track--fwd" aria-hidden="true">
            {[...brandImages, ...brandImages].map((brand, i) => (
              <div className="brand-item" key={`brand-fwd-${i}`}>
                <Image src={brand.src} alt="" width={130} height={60} />
              </div>
            ))}
          </div>
          <div className="brand-track brand-track--rev" aria-hidden="true">
            {[...brandImages].reverse().concat([...brandImages].reverse()).map((brand, i) => (
              <div className="brand-item" key={`brand-rev-${i}`}>
                <Image src={brand.src} alt="" width={130} height={60} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="faq-heading">
        <div className="heading-inline">
          <h2 id="faq-heading" className="section-title" data-reveal>Questions at the counter</h2>
          <Link href={faqHref()} className="btn btn-outline btn-sm">All questions</Link>
        </div>
        <FaqList showControls={false} />
      </section>

      <section className="sales-band" aria-labelledby="sales-heading">
        <div className="wrap sales-band-inner">
          <div className="sales-media" data-reveal>
            <Image
              src="/images/pressure-1-269x230.jpg"
              alt="Checking tyre pressure at the workshop"
              fill
              sizes="(max-width: 900px) 100vw, 220px"
            />
          </div>
          <div className="sales-copy">
            <span className="section-eyebrow">Need tyres?</span>
            <h2 id="sales-heading">Talk to our sales team.</h2>
            <p>
              Get professional advice on the right tyres for your vehicle and the work you do.
              We will confirm stock and fitment before anything starts.
            </p>
          </div>
          <div className="sales-actions">
            <a href={site.phoneHref} className="btn btn-accent btn-lg">Call sales</a>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-lg"
            >
              WhatsApp sales
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}

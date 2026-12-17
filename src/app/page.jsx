import Link from "next/link";
import HeroScrollAnimation from "@/components/HeroScrollAnimation";
import PricingToggleGrid from "@/components/PricingToggleGrid";
import WhatsAppForm from "@/components/WhatsAppForm";
import ReviewsMarquee from "@/components/ReviewsMarquee";
import { getLiveCmsData } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export const metadata = {
  alternates: {
    canonical: "/"
  }
};

export default async function HomePage() {
  const cms = await getLiveCmsData();
  const { academy, hero, about, courses, plans, reviews } = cms;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        url: `${academy.siteUrl}/`,
        name: academy.name,
        alternateName: [academy.shortName, academy.academyName]
      },
      {
        "@type": "EducationalOrganization",
        name: `${academy.name} (${academy.academyName})`,
        url: `${academy.siteUrl}/`,
        logo: `${academy.siteUrl}/assets/logo.jpg`,
        founder: {
          "@type": "Person",
          name: about.founderName || academy.founder,
          jobTitle: "Hafiz, Qari, Mufti & Mudarris"
        },
        telephone: `+${academy.whatsapp}`,
        email: academy.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Vill. Nairana, Mohl. Noorpuri, Eidgah Wala Rasta",
          addressLocality: "Muzaffarnagar",
          addressRegion: "Uttar Pradesh",
          postalCode: "251203",
          addressCountry: "IN"
        }
      }
    ]
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <HeroScrollAnimation hero={hero} />

      <div className="stats-strip">
        <div className="container">
          <div className="stats-row">
            <div className="stat-box"><strong>{courses.length}+</strong><span>Structured Courses</span></div>
            <div className="stat-box"><strong>66+</strong><span>India &amp; Global Cities</span></div>
            <div className="stat-box"><strong>1-on-1</strong><span>Zoom &amp; Google Meet</span></div>
            <div className="stat-box"><strong>3 Days</strong><span>100% Free Trial</span></div>
          </div>
        </div>
      </div>

      {/* All Courses Open Directly on Homepage */}
      <section id="courses">
        <div className="container">
          <div className="sec-head">
            <span className="sec-pill">Our Courses</span>
            <h2>{courses.length} Structured Quran &amp; Islamic Courses</h2>
            <p>Tap <strong>View Details</strong> on any course to open its dedicated syllabus, duration, and pricing page.</p>
          </div>

          <div className="courses-grid">
            {courses.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className="card course-card">
                <div>
                  <div className="course-thumb">
                    <img src={c.image || `/assets/courses/${c.slug}.jpg`} alt={c.title} />
                  </div>
                  <div className="course-head">
                    <span className="course-tag">{c.num} • {c.startingPrice}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <div className="course-urdu arabic-text">{c.urdu}</div>
                  <p className="course-brief">{c.tagline}</p>
                </div>
                <span className="course-cta"><span>View Details &amp; Pricing</span><span>→</span></span>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 24 }}>
            <Link href="/courses" className="btn-outline">Explore Dedicated Courses Directory →</Link>
          </div>
        </div>
      </section>

      {/* About Us Snapshot */}
      <section style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="container about-grid">
          <div className="card teacher-box">
            <img src={about.founderPhoto || "/assets/maulana-usman-qasmi.jpg"} alt={about.founderName || academy.founder} />
            <strong>{about.founderName || academy.founder}</strong>
            <span>{about.founderTitle}</span>
          </div>

          <div>
            <span className="sec-pill">About Us</span>
            <h2 style={{ fontSize: "clamp(1.6rem,3vw,2.2rem)", marginBottom: 10 }}>
              {about.heading}
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.95rem" }}>
              {about.summary}
            </p>
            <div className="about-points">
              <div className="about-point"><strong>🧕 Female Aalimahs</strong><span>Private classes for sisters &amp; girls</span></div>
              <div className="about-point"><strong>📊 Student Dashboard</strong><span>Daily attendance &amp; monthly reports</span></div>
              <div className="about-point"><strong>💻 Zoom &amp; Google Meet</strong><span>Flexible timings for all timezones</span></div>
              <div className="about-point"><strong>🏅 Official Certificate</strong><span>Certificate of completion &amp; feedback</span></div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <Link href="/about" className="btn-gold">Read Full About Us →</Link>
              <Link href="/contact" className="btn-outline">Request Free 3-Day Trial</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section>
        <div className="container">
          <div className="sec-head">
            <span className="sec-pill">Monthly Fees</span>
            <h2>Simple, Affordable Plans</h2>
            <p>Click any plan to see every subject taught in it. Start with 3 Free Trial Classes.</p>
          </div>
          <PricingToggleGrid items={plans} mode="plans" />
        </div>
      </section>

      {/* Direct Contact & WhatsApp Form */}
      <section style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="container contact-grid">
          <div className="card">
            <span className="sec-pill">Contact Us</span>
            <h2 style={{ fontSize: "1.55rem", marginBottom: 8 }}>Direct Admission Desk</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginBottom: 16 }}>
              Call or message anytime for timings, female teachers, or sibling discounts.
            </p>
            <a href={`tel:+${academy.whatsapp}`} className="contact-row">
              <span style={{ fontSize: "1.4rem" }}>📞</span>
              <div><strong style={{ display: "block" }}>Call Helpline</strong><span style={{ color: "var(--gold-light)", fontWeight: 700 }}>{academy.phoneDisplay}</span></div>
            </a>
            <a href={`https://wa.me/${academy.whatsapp}`} target="_blank" rel="noopener noreferrer" className="contact-row">
              <span style={{ fontSize: "1.4rem" }}>💬</span>
              <div><strong style={{ display: "block" }}>WhatsApp Chat</strong><span style={{ color: "#4ade80", fontWeight: 700 }}>{academy.phoneDisplay}</span></div>
            </a>
            <a href={`mailto:${academy.email}`} className="contact-row">
              <span style={{ fontSize: "1.4rem" }}>✉️</span>
              <div><strong style={{ display: "block" }}>Email</strong><span style={{ color: "var(--muted)", fontSize: "0.86rem" }}>{academy.email}</span></div>
            </a>
            <div className="contact-row" style={{ marginBottom: 0 }}>
              <span style={{ fontSize: "1.3rem" }}>📍</span>
              <span style={{ fontSize: "0.84rem", color: "var(--muted)" }}>{academy.address}</span>
            </div>
          </div>

          <WhatsAppForm academy={academy} courses={courses} />
        </div>
      </section>

      {/* Right-to-Left Auto-Scrolling Parent & Student Reviews Directly Below Contact Form */}
      <ReviewsMarquee reviews={reviews} />
    </main>
  );
}

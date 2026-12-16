import Link from "next/link";
import HeroScrollAnimation from "@/components/HeroScrollAnimation";
import PricingToggleGrid from "@/components/PricingToggleGrid";
import WhatsAppForm from "@/components/WhatsAppForm";
import ReviewsMarquee from "@/components/ReviewsMarquee";
import { ACADEMY, COURSES, PLANS } from "@/data/academyData";

export const metadata = {
  alternates: {
    canonical: "/"
  }
};

export default function HomePage() {

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        url: `${ACADEMY.siteUrl}/`,
        name: ACADEMY.name,
        alternateName: [ACADEMY.shortName, ACADEMY.academyName]
      },
      {
        "@type": "EducationalOrganization",
        name: `${ACADEMY.name} (${ACADEMY.academyName})`,
        url: `${ACADEMY.siteUrl}/`,
        logo: `${ACADEMY.siteUrl}/assets/logo.jpg`,
        founder: {
          "@type": "Person",
          name: ACADEMY.founder,
          jobTitle: "Hafiz, Qari, Mufti & Mudarris"
        },
        telephone: `+${ACADEMY.whatsapp}`,
        email: ACADEMY.email,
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

      <HeroScrollAnimation />

      {/* Trust Stats Strip */}
      <div className="stats-strip">
        <div className="container">
          <div className="stats-row">
            <div className="stat-box"><strong>10+</strong><span>Structured Courses</span></div>
            <div className="stat-box"><strong>66+</strong><span>India &amp; Global Cities</span></div>
            <div className="stat-box"><strong>1-on-1</strong><span>Zoom &amp; Google Meet</span></div>
            <div className="stat-box"><strong>3 Days</strong><span>100% Free Trial</span></div>
          </div>
        </div>
      </div>

      {/* All 10 Courses Open Directly on Homepage */}
      <section id="courses">
        <div className="container">
          <div className="sec-head">
            <span className="sec-pill">Our Courses</span>
            <h2>10 Structured Quran &amp; Islamic Courses</h2>
            <p>Tap <strong>View Details</strong> on any course to open its dedicated syllabus, duration, and pricing page.</p>
          </div>

          <div className="courses-grid">
            {COURSES.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className="card course-card">
                <div>
                  <div className="course-thumb">
                    <img src={`/assets/courses/${c.slug}.svg`} alt={c.title} />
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
            <img src="/assets/maulana-usman-qasmi.jpg" alt={ACADEMY.founder} />
            <strong>{ACADEMY.founder}</strong>
            <span>Hafiz • Qari • Mufti • Mudarris</span>
          </div>

          <div>
            <span className="sec-pill">About Us</span>
            <h2 style={{ fontSize: "clamp(1.6rem,3vw,2.2rem)", marginBottom: 10 }}>
              Authentic Tajweed &amp; Qualified Female Aalimahs
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.95rem" }}>
              Founded by <strong>{ACADEMY.founder}</strong>, {ACADEMY.name} delivers 1-on-1 Quran education for boys, girls, men, and women worldwide.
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
          <PricingToggleGrid items={PLANS} mode="plans" />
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
            <a href={`tel:+${ACADEMY.whatsapp}`} className="contact-row">
              <span style={{ fontSize: "1.4rem" }}>📞</span>
              <div><strong style={{ display: "block" }}>Call Helpline</strong><span style={{ color: "var(--gold-light)", fontWeight: 700 }}>{ACADEMY.phoneDisplay}</span></div>
            </a>
            <a href={`https://wa.me/${ACADEMY.whatsapp}`} target="_blank" rel="noopener noreferrer" className="contact-row">
              <span style={{ fontSize: "1.4rem" }}>💬</span>
              <div><strong style={{ display: "block" }}>WhatsApp Chat</strong><span style={{ color: "#4ade80", fontWeight: 700 }}>{ACADEMY.phoneDisplay}</span></div>
            </a>
            <a href={`mailto:${ACADEMY.email}`} className="contact-row">
              <span style={{ fontSize: "1.4rem" }}>✉️</span>
              <div><strong style={{ display: "block" }}>Email</strong><span style={{ color: "var(--muted)", fontSize: "0.86rem" }}>{ACADEMY.email}</span></div>
            </a>
            <div className="contact-row" style={{ marginBottom: 0 }}>
              <span style={{ fontSize: "1.3rem" }}>📍</span>
              <span style={{ fontSize: "0.84rem", color: "var(--muted)" }}>{ACADEMY.address}</span>
            </div>
          </div>

          <WhatsAppForm />
        </div>
      </section>

      {/* Right-to-Left Auto-Scrolling Parent & Student Reviews Directly Below Contact Form */}
      <ReviewsMarquee />
    </main>
  );
}

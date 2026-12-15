import Link from "next/link";
import HeroScrollAnimation from "@/components/HeroScrollAnimation";
import CollapsibleSection from "@/components/CollapsibleSection";
import PricingToggleGrid from "@/components/PricingToggleGrid";
import WhatsAppForm from "@/components/WhatsAppForm";
import { ACADEMY, COURSES, PLANS, CITIES } from "@/data/academyData";

export const metadata = {
  alternates: {
    canonical: "/"
  }
};

export default function HomePage() {
  const indiaCities = CITIES.filter((c) => c.code === "IN");
  const globalCities = CITIES.filter((c) => c.code !== "IN");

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

      {/* MINIMIZED BY DEFAULT: Quran Academy Courses */}
      <section style={{ padding: "22px 0" }}>
        <div className="container">
          <CollapsibleSection
            kicker="Quran Academy Courses"
            title="10 Structured Quran & Islamic Courses"
            subtitle="Noorani Qaida, Nazra, Hifz-ul-Quran, Tajweed, Islamic Studies, Masnoon Duas, Namaz, Nahw & Sarf"
            badgeText="View 10 Courses"
            defaultOpen={false}
          >
            <div className="courses-grid">
              {COURSES.map((c) => (
                <Link key={c.slug} href={`/courses/${c.slug}`} className="card course-card">
                  <div>
                    <div className="course-head">
                      <div className="course-icon">{c.icon}</div>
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
            <div style={{ textAlign: "center", marginTop: 20 }}>
              <Link href="/courses" className="btn-outline">Open Full Courses Page →</Link>
            </div>
          </CollapsibleSection>
        </div>
      </section>

      {/* MINIMIZED BY DEFAULT: Across India + Outside India Cities */}
      <section style={{ padding: "14px 0 36px" }}>
        <div className="container" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <CollapsibleSection
            kicker="Across India • Tier 1 & Tier 2"
            title="Indian Locations (Delhi, Mumbai, Lucknow, Deoband, Muzaffarnagar & 25+ More)"
            subtitle="1-on-1 live online Quran classes across all Indian states in IST"
            badgeText="View 30 India Cities"
            defaultOpen={false}
          >
            <div className="hubs-grid">
              {indiaCities.map((h) => (
                <Link key={h.slug} href={`/cities/${h.slug}`} className="city-pill">
                  <span aria-hidden="true">📍</span>
                  <span>{h.city}</span>
                  <span className="code">({h.code} • {h.tier})</span>
                </Link>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            kicker="Outside India • International Hubs (Tier 1 & Tier 2)"
            title="UAE, Saudi Arabia, UK, USA, Canada, Europe & APAC"
            subtitle="Local timezone 1-on-1 classes in Dubai, Riyadh, London, New York, Toronto, Sydney & more"
            badgeText="View 36 Global Cities"
            defaultOpen={false}
          >
            <div className="hubs-grid">
              {globalCities.map((h) => (
                <Link key={h.slug} href={`/cities/${h.slug}`} className="city-pill">
                  <span aria-hidden="true">📍</span>
                  <span>{h.city}</span>
                  <span className="code">({h.code} • {h.tier})</span>
                </Link>
              ))}
            </div>
          </CollapsibleSection>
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
    </main>
  );
}

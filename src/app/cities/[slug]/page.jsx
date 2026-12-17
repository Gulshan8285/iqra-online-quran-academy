import Link from "next/link";
import { notFound } from "next/navigation";
import { CITIES } from "@/data/academyData";
import { getLiveCmsData } from "@/lib/cmsStore";
import WhatsAppForm from "@/components/WhatsAppForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const hub = CITIES.find((h) => h.slug === slug);
  if (!hub) return { title: "City Classes" };
  return {
    title: `Online Quran Classes in ${hub.city}, ${hub.country}`,
    description: `1-on-1 Live Online Quran Classes with Tajweed, Hifz, Noorani Qaida & Female Aalimahs in ${hub.city}, ${hub.country} (${hub.tz}). Tuition from ${hub.localFee}. Free 3-Day Trial!`,
    alternates: { canonical: `/cities/${hub.slug}` }
  };
}

export default async function CityDetailPage({ params }) {
  const { slug } = await params;
  const hub = CITIES.find((h) => h.slug === slug);
  if (!hub) notFound();

  const { academy, courses } = await getLiveCmsData();

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/cities" className="back-pill">← All 66 India &amp; Global Cities</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>{hub.region} • {hub.tier} Hub • {hub.tz}</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.6vw,2.85rem)", margin: "10px 0 8px" }}>
            Online Quran Classes in {hub.city}, {hub.country}
          </h1>
          <p style={{ color: "var(--muted)", maxWidth: 740 }}>
            Learn Noorani Qaida, Nazra Quran with Tajweed, Hifz-ul-Quran, and Islamic Studies 1-on-1 from home in {hub.city} ({hub.tz}) with {academy.founder} &amp; certified Female Aalimahs.
          </p>
        </div>
      </section>

      <div className="container detail-grid">
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.3rem", marginBottom: 10 }}>Why Families in {hub.city} Choose Us</h2>
            <div className="about-points">
              <div className="about-point"><strong>⏰ Local Timezone</strong><span>{hub.tz} • Morning &amp; Evening Slots</span></div>
              <div className="about-point"><strong>💎 Local Tuition Fee</strong><span>{hub.localFee} • 3 Days Free Trial</span></div>
              <div className="about-point"><strong>🧕 Female Aalimahs</strong><span>Private classes for sisters &amp; girls</span></div>
              <div className="about-point"><strong>💻 Zoom &amp; Google Meet</strong><span>1-on-1 live interactive screen-sharing</span></div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: "1.25rem", marginBottom: 12 }}>Available Courses in {hub.city}</h2>
            <div className="syllabus-list">
              {courses.slice(0, 6).map((c) => (
                <Link key={c.slug} href={`/courses/${c.slug}`} className="syllabus-item" style={{ display: "block" }}>
                  <strong>{c.icon} {c.title} — {c.duration} ({c.startingPrice})</strong>
                  <span>{c.tagline} (View full syllabus &amp; pricing →)</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <aside style={{ position: "sticky", top: 108 }}>
          <WhatsAppForm
            defaultCity={`${hub.city}, ${hub.country}`}
            title={`Book Free 3-Day Trial in ${hub.city}`}
            academy={academy}
            courses={courses}
          />
        </aside>
      </div>
    </main>
  );
}

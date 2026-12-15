import Link from "next/link";
import CitiesDirectory from "@/components/CitiesDirectory";

export const metadata = {
  title: "India & Global Cities (66 Tier 1 & Tier 2 Hubs)",
  description: "Online Quran classes across 30 Indian Tier 1 & Tier 2 cities (Delhi, Mumbai, Lucknow, Deoband, Muzaffarnagar) and 36 international hubs (UAE, Saudi Arabia, UK, USA, Canada, Europe & APAC).",
  alternates: { canonical: "/cities" }
};

export default function CitiesPage() {
  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/" className="back-pill">← Back to Home</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>66 India &amp; Global Hubs</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.6vw,2.9rem)", margin: "10px 0 8px" }}>
            Online Quran Classes in 66 India &amp; Global Cities
          </h1>
          <p style={{ color: "var(--muted)", maxWidth: 740 }}>
            Serving Muslim families across Tier 1 &amp; Tier 2 cities in India and worldwide. Filter by region or Tier and tap any city for its dedicated local timezone &amp; tuition page.
          </p>
        </div>
      </section>

      <section>
        <div className="container">
          <CitiesDirectory />
        </div>
      </section>
    </main>
  );
}

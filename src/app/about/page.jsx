import Link from "next/link";
import { ACADEMY } from "@/data/academyData";

export const metadata = {
  title: "About Us & Teachers",
  description: "Meet Maulana Muhammad Usman Qasmi (Hafiz, Qari, Mufti & Mudarris) and our qualified Female Aalimah faculty at Jamia Islamia Arabia Tajweed-ul-Quran.",
  alternates: { canonical: "/about" }
};

export default function AboutPage() {
  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/" className="back-pill">← Back to Home</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>About Us &amp; Faculty</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.6vw,2.9rem)", margin: "10px 0 8px" }}>{ACADEMY.name}</h1>
          <p style={{ color: "var(--muted)", maxWidth: 720 }}>
            Dedicated to spreading authentic Quranic recitation with Tajweed, Makharij, Hifz, and Islamic values to Muslim families across India and 36+ international cities.
          </p>
        </div>
      </section>

      <section>
        <div className="container about-grid">
          <div className="card teacher-box">
            <img src="/assets/maulana-usman-qasmi.jpg" alt={ACADEMY.founder} />
            <strong>{ACADEMY.founder}</strong>
            <span>Hafiz • Qari • Mufti • Mudarris (Darul Uloom Graduate)</span>
          </div>

          <div>
            <span className="sec-pill">Founder &amp; Principal</span>
            <h2 style={{ fontSize: "clamp(1.5rem,2.8vw,2.2rem)", marginBottom: 10 }}>
              Qualified Scholars &amp; Modern Online System
            </h2>
            <p className="arabic-text" style={{ fontSize: "1.35rem", color: "var(--gold-light)", marginBottom: 12 }}>
              مولانا محمد عثمان قاسمی — حافظ، قاری، مفتی و مدرس
            </p>
            <p style={{ color: "var(--muted)", marginBottom: 16 }}>
              At {ACADEMY.name} ({ACADEMY.academyName}), every student is taught 1-on-1 by experienced Qaris, Huffaz, and certified Female Aalimahs. We combine classical Madarsa discipline with modern digital tracking so parents stay informed every week.
            </p>

            <div className="about-points">
              <div className="about-point"><strong>💻 Zoom &amp; Google Meet</strong><span>Live screen-shared Mushaf &amp; audio</span></div>
              <div className="about-point"><strong>📊 Student Dashboard</strong><span>Daily attendance and Sabaq log</span></div>
              <div className="about-point"><strong>📈 Monthly Progress Report</strong><span>Parent feedback &amp; monthly review</span></div>
              <div className="about-point"><strong>🏅 Certificate of Completion</strong><span>Official Jamia certificate</span></div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="container">
          <div className="sec-head">
            <span className="sec-pill">Classes For Everyone</span>
            <h2>Dedicated Batches &amp; Special Facility for Women</h2>
            <p>Comfortable, private 1-on-1 Islamic learning environment tailored for every age group.</p>
          </div>

          <div className="audience-grid">
            <div className="card audience-card">
              <div className="audience-icon">👦</div>
              <h3>Boys</h3>
              <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginTop: 6 }}>Patient male Qaris for Qaida, Nazra, Hifz &amp; Namaz.</p>
            </div>
            <div className="card audience-card">
              <div className="audience-icon">👧</div>
              <h3>Girls</h3>
              <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginTop: 6 }}>Nurturing female Aalimahs with gentle encouragement.</p>
            </div>
            <div className="card audience-card">
              <div className="audience-icon">🧔</div>
              <h3>Men</h3>
              <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginTop: 6 }}>Flexible morning/evening Tajweed &amp; Fiqh classes.</p>
            </div>
            <div className="card audience-card">
              <div className="audience-icon">🧕</div>
              <h3>Women</h3>
              <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginTop: 6 }}>100% private classes conducted by qualified Aalimahs.</p>
            </div>
          </div>

          <div className="aalimah-banner">
            <div>
              <h3 style={{ color: "var(--gold-light)", marginBottom: 6 }}>🌸 Special Facility for Women (Female Aalimahs)</h3>
              <p style={{ color: "var(--muted)", fontSize: "0.92rem", maxWidth: 650 }}>
                Qualified &amp; experienced female teachers (Aalimahs) provide a modest, comfortable 1-on-1 learning environment for sisters, mothers, and girls worldwide.
              </p>
            </div>
            <Link href="/contact" className="btn-gold">Request Female Teacher Trial</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

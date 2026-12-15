import Link from "next/link";
import { ACADEMY } from "@/data/academyData";
import WhatsAppForm from "@/components/WhatsAppForm";

export const metadata = {
  title: "Contact Us & Free 3-Day Trial",
  description: "Contact Jamia Islamia Arabia Tajweed-ul-Quran (+91 99176 35757) for 1-on-1 Online Quran Classes and Free 3-Day Trial on Zoom or Google Meet.",
  alternates: { canonical: "/contact" }
};

export default function ContactPage() {
  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/" className="back-pill">← Back to Home</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>Admission Helpline</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.6vw,2.9rem)", margin: "10px 0 8px" }}>
            Contact Us &amp; Book Free 3-Day Trial
          </h1>
          <p style={{ color: "var(--muted)", maxWidth: 720 }}>
            Connect directly with <strong>{ACADEMY.founder}</strong> via Call or WhatsApp (<strong>{ACADEMY.phoneDisplay}</strong>) for timings, female Aalimahs, or admission.
          </p>
        </div>
      </section>

      <section>
        <div className="container contact-grid">
          <div className="card">
            <h2 style={{ fontSize: "1.5rem", marginBottom: 12 }}>Direct Contact Details</h2>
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
              <span style={{ fontSize: "0.86rem", color: "var(--muted)" }}>{ACADEMY.name}, {ACADEMY.address}</span>
            </div>
          </div>

          <WhatsAppForm />
        </div>
      </section>
    </main>
  );
}

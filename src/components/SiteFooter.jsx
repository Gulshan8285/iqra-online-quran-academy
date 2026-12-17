"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ACADEMY, COURSES, CITIES } from "@/data/academyData";

export default function SiteFooter({ academy = ACADEMY, courses = COURSES }) {
  const [openKey, setOpenKey] = useState(null);
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  const toggle = (key) => setOpenKey((prev) => (prev === key ? null : key));

  const featuredCities = [
    "delhi-ncr", "mumbai", "lucknow", "hyderabad", "muzaffarnagar", "deoband",
    "dubai", "riyadh", "london", "new-york", "toronto", "sydney"
  ];
  const cityList = featuredCities
    .map((slug) => CITIES.find((c) => c.slug === slug))
    .filter(Boolean);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cta-banner">
          <div>
            <span className="sec-pill" style={{ marginBottom: 8 }}>Free 3-Day Trial Classes</span>
            <h3>{academy.footerCtaTitle || "Start Your Child's Quran Journey Today"}</h3>
            <p style={{ fontSize: "0.88rem", color: "var(--muted)" }}>
              {academy.footerCtaSubtitle || "1-on-1 live classes on Zoom & Google Meet • Male Qaris & Female Aalimahs"}
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link href="/contact" className="btn-gold">Book Free Trial</Link>
            <a
              href={`https://wa.me/${academy.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa"
            >
              WhatsApp {academy.phoneDisplay}
            </a>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div className="brand-pill">
            <div className="brand-logo"><img src={academy.logoUrl || "/assets/logo.jpg"} alt="Academy Logo" /></div>
            <div className="brand-titles">
              <span className="brand-name">{academy.name}</span>
              <span className="brand-sub">{academy.academyName} • {academy.founder}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: "0.84rem", color: "var(--muted)" }}>
            <a href={`tel:+${academy.whatsapp}`}>📞 {academy.phoneDisplay}</a>
            <a href={`mailto:${academy.email}`}>✉️ {academy.email}</a>
          </div>
        </div>

        <div className="footer-accordions">
          <div className="footer-acc-card">
            <button type="button" className="footer-acc-btn" onClick={() => toggle("pages")}>
              <span>📄 Pages (6)</span>
              <span>{openKey === "pages" ? "−" : "+"}</span>
            </button>
            {openKey === "pages" && (
              <div className="footer-acc-body">
                <Link href="/" className="footer-link">Home</Link>
                <Link href="/about" className="footer-link">About Us &amp; Teachers</Link>
                <Link href="/courses" className="footer-link">All {courses.length} Courses</Link>
                <Link href="/pricing" className="footer-link">Monthly Fee Plans</Link>
                <Link href="/cities" className="footer-link">India &amp; Global Cities (66 Hubs)</Link>
                <Link href="/contact" className="footer-link">Contact Us &amp; Free Trial</Link>
              </div>
            )}
          </div>

          <div className="footer-acc-card">
            <button type="button" className="footer-acc-btn" onClick={() => toggle("courses")}>
              <span>📖 Quran Academy Courses ({courses.length})</span>
              <span>{openKey === "courses" ? "−" : "+"}</span>
            </button>
            {openKey === "courses" && (
              <div className="footer-acc-body">
                {courses.map((c) => (
                  <Link key={c.slug} href={`/courses/${c.slug}`} className="footer-link">
                    {c.icon} {c.title} ({c.startingPrice})
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="footer-acc-card">
            <button type="button" className="footer-acc-btn" onClick={() => toggle("cities")}>
              <span>🌍 India &amp; Global Cities (66)</span>
              <span>{openKey === "cities" ? "−" : "+"}</span>
            </button>
            {openKey === "cities" && (
              <div className="footer-acc-body">
                <div className="hubs-grid">
                  {cityList.map((h) => (
                    <Link key={h.slug} href={`/cities/${h.slug}`} className="city-pill" style={{ padding: "5px 10px", fontSize: "0.76rem" }}>
                      {h.city} ({h.code})
                    </Link>
                  ))}
                </div>
                <Link href="/cities" className="footer-link" style={{ color: "var(--gold-light)", fontWeight: 700, marginTop: 6 }}>
                  View All 66 India &amp; Global Cities →
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {academy.name} ({academy.academyName}). All rights reserved.</span>
          <a
            href={academy.creditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="codewith-pill"
          >
            ⚡ Created by <strong>{academy.creditName}</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}

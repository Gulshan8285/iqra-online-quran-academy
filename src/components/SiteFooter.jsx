"use client";

import { useState } from "react";
import Link from "next/link";
import { ACADEMY, COURSES, CITIES } from "@/data/academyData";

export default function SiteFooter() {
  const [openKey, setOpenKey] = useState(null); // Minimized by default; opens on click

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
            <h3>Start Your Child&apos;s Quran Journey Today</h3>
            <p style={{ fontSize: "0.88rem", color: "var(--muted)" }}>
              1-on-1 live classes on Zoom &amp; Google Meet • Male Qaris &amp; Female Aalimahs
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link href="/contact" className="btn-gold">Book Free Trial</Link>
            <a
              href={`https://wa.me/${ACADEMY.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa"
            >
              WhatsApp {ACADEMY.phoneDisplay}
            </a>
          </div>
        </div>

        {/* Brand & Direct Contact Row */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div className="brand-pill">
            <div className="brand-logo"><img src="/assets/logo.jpg" alt="Academy Logo" /></div>
            <div className="brand-titles">
              <span className="brand-name">{ACADEMY.name}</span>
              <span className="brand-sub">{ACADEMY.academyName} • {ACADEMY.founder}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: "0.84rem", color: "var(--muted)" }}>
            <a href={`tel:+${ACADEMY.whatsapp}`}>📞 {ACADEMY.phoneDisplay}</a>
            <a href={`mailto:${ACADEMY.email}`}>✉️ {ACADEMY.email}</a>
          </div>
        </div>

        {/* Minimized / Collapsible Footer Sections (Click to Expand) */}
        <div className="footer-accordions">
          {/* 1. Pages (Minimized by default) */}
          <div className="footer-acc-card">
            <button type="button" className="footer-acc-btn" onClick={() => toggle("pages")}>
              <span>📄 Pages (6)</span>
              <span>{openKey === "pages" ? "−" : "+"}</span>
            </button>
            {openKey === "pages" && (
              <div className="footer-acc-body">
                <Link href="/" className="footer-link">Home</Link>
                <Link href="/about" className="footer-link">About Us &amp; Teachers</Link>
                <Link href="/courses" className="footer-link">All 10 Courses</Link>
                <Link href="/pricing" className="footer-link">Monthly Fee Plans (₹1,499 / ₹1,800)</Link>
                <Link href="/cities" className="footer-link">India &amp; Global Cities (66 Hubs)</Link>
                <Link href="/contact" className="footer-link">Contact Us &amp; Free Trial</Link>
              </div>
            )}
          </div>

          {/* 2. Quran Academy Courses (Minimized by default) */}
          <div className="footer-acc-card">
            <button type="button" className="footer-acc-btn" onClick={() => toggle("courses")}>
              <span>📖 Quran Academy Courses (10)</span>
              <span>{openKey === "courses" ? "−" : "+"}</span>
            </button>
            {openKey === "courses" && (
              <div className="footer-acc-body">
                {COURSES.map((c) => (
                  <Link key={c.slug} href={`/courses/${c.slug}`} className="footer-link">
                    {c.icon} {c.title} ({c.startingPrice})
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3. India & Global Cities (Minimized by default) */}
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
          <span>© 2026 {ACADEMY.name} ({ACADEMY.academyName}). All rights reserved.</span>
          <a
            href={ACADEMY.creditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="codewith-pill"
          >
            ⚡ Created by <strong>{ACADEMY.creditName}</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}

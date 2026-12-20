"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ACADEMY } from "@/data/academyData";

export default function SiteHeader({ academy = ACADEMY, isLoggedIn = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) return null;

  const isActive = (prefix) => {
    if (prefix === "/") return pathname === "/";
    return pathname.startsWith(prefix);
  };

  return (
    <>
      <div className="top-news-bar">
        <span className="premier-inline-badge">★ Premier International Online Quran Education</span>
        <span className="news-sep">•</span>
        <span>{academy.announcement || "Admissions Open Worldwide • Free 3-Day Live Trial • Female Aalimahs Available"}</span>
      </div>
      <header className="site-header">
        <div className="header-capsule">
          <Link href="/" className="brand-pill" onClick={() => setMenuOpen(false)}>
            <div className="brand-logo">
              <img src={academy.logoUrl || "/assets/logo.jpg"} alt={`${academy.name} Logo`} />
            </div>
            <div className="brand-titles">
              <span className="brand-name">{academy.shortName}</span>
              <span className="brand-sub">{academy.academyName}</span>
            </div>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Open Menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? "✕ Close" : "☰ Menu"}
          </button>

          <nav className={`top-nav ${menuOpen ? "open" : ""}`} aria-label="Main Navigation">
            <Link href="/" className={`nav-pill ${isActive("/") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link href="/courses" className={`nav-pill ${isActive("/courses") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Courses
            </Link>
            <Link href="/about" className={`nav-pill ${isActive("/about") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              About Us
            </Link>
            <Link href="/pricing" className={`nav-pill ${isActive("/pricing") || isActive("/plans") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Pricing
            </Link>
            <Link href="/cities" className={`nav-pill ${isActive("/cities") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Global Cities
            </Link>
            <Link href="/contact" className={`nav-pill ${isActive("/contact") ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
              Contact Us
            </Link>
            {isLoggedIn ? (
              <Link
                href="/my-account"
                className={`nav-pill ${isActive("/my-account") ? "active" : ""}`}
                style={{ borderColor: "var(--border-gold)", color: "var(--gold-light)" }}
                onClick={() => setMenuOpen(false)}
              >
                👤 My Account
              </Link>
            ) : (
              <Link
                href="/login?mode=signup"
                className={`nav-pill ${isActive("/login") ? "active" : ""}`}
                style={{ background: "rgba(234, 179, 8, 0.2)", borderColor: "var(--border-gold)", color: "#e7cf8b", fontWeight: 700 }}
                onClick={() => setMenuOpen(false)}
              >
                Create New Account
              </Link>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}

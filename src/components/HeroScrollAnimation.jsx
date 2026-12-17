"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function HeroScrollAnimation({ hero = {} }) {
  const trackRef = useRef(null);
  const [blend, setBlend] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let ticking = false;
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

    const update = () => {
      ticking = false;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const range = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = clamp(-rect.top / range, 0, 1);
      const b = clamp((progress - 0.08) / 0.76, 0, 1);
      setPct(Math.round(progress * 100));
      setBlend(b);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  const bucket = blend < 0.35 ? 0 : blend < 0.8 ? 1 : 2;
  const badgeText = bucket === 0 ? "📖 Quran Open" : bucket === 1 ? "🤲 Closing Mushaf" : "✨ Sabaq Complete";
  const statusText = bucket === 0 ? "Child Reciting with Teacher" : bucket === 1 ? "Closing Holy Quran" : "Lesson Completed";
  const hudTitle = bucket === 0 ? "Sabaq in Progress — Tajweed" : bucket === 1 ? "Child Gently Closing the Quran" : "Alhamdulillah! Lesson Completed";
  const hudSub = bucket === 0 ? "Scroll down to complete Sabaq & close the Mushaf" : bucket === 1 ? "Respectful Adab taught in every live class" : "Tap any course below for syllabus & pricing";

  const leftScale = (1 - blend * 2).toFixed(3);
  const leftOpacity = blend > 0.55 ? 0 : 1;
  const closedOpacity = blend > 0.55 ? ((blend - 0.55) / 0.45).toFixed(3) : 0;
  const auraOpacity = Math.max(0.15, 1 - blend * 0.85).toFixed(2);

  return (
    <div className="hero-scroll-track" ref={trackRef}>
      <div className="hero-sticky-stage">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="bismillah-pill">
              <span className="arabic-text">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
              <span>{hero.bismillahTag || "• 1-on-1 Live Worldwide"}</span>
            </div>

            <h1>
              {hero.titleMain || "Learn Quran Online with"} <span>{hero.titleHighlight || "Tajweed & Makharij"}</span>
            </h1>
            <p className="hero-urdu arabic-text">{hero.urduTagline || "قرآن کریم تجوید کے ساتھ گھر بیٹھے سیکھیں"}</p>
            <p className="hero-sub">
              {hero.subtitle || "Live 1-on-1 Zoom & Google Meet classes with Maulana Muhammad Usman Qasmi and certified female Aalimahs."}
            </p>

            <div className="hero-btns">
              <Link href="/courses" className="btn-gold">📖 Explore Courses</Link>
              <Link href="/pricing" className="btn-outline">💎 View Pricing</Link>
            </div>

            <div className="hero-chips">
              <span className="chip">{hero.chip1 || "✅ Free 3-Day Trial"}</span>
              <span className="chip">{hero.chip2 || "🧕 Female Aalimahs"}</span>
              <span className="chip">{hero.chip3 || "💎 From ₹1,499/mo"}</span>
            </div>
          </div>

          <div className="stage-card">
            <div className="stage-top">
              <div className="live-dot-wrap">
                <span className="live-dot" />
                <span>{statusText}</span>
              </div>
              <span className="state-badge">{badgeText}</span>
            </div>

            <div className="cinema-box">
              {hero.bannerImage ? (
                <img src={hero.bannerImage} alt="Academy Hero Banner" className="scene-svg" style={{ objectFit: "cover" }} />
              ) : (
              <svg viewBox="0 0 800 500" className="scene-svg" aria-label="Young Qari teaching child to read and close the Holy Quran">
                <defs>
                  <radialGradient id="bgGlow" cx="50%" cy="42%" r="60%">
                    <stop offset="0%" stopColor="#0f4c3a" />
                    <stop offset="65%" stopColor="#062219" />
                    <stop offset="100%" stopColor="#03110d" />
                  </radialGradient>
                  <radialGradient id="noorGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde047" stopOpacity="0.75" />
                    <stop offset="55%" stopColor="#eab308" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="skinYoung" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f3c6a5" />
                    <stop offset="100%" stopColor="#dfa37d" />
                  </linearGradient>
                  <linearGradient id="skinChild" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f8d2b6" />
                    <stop offset="100%" stopColor="#e5ae8a" />
                  </linearGradient>
                  <linearGradient id="waistcoat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e3a32" />
                    <stop offset="100%" stopColor="#0c1d18" />
                  </linearGradient>
                  <linearGradient id="woodRehal" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#92542b" />
                    <stop offset="100%" stopColor="#5c3114" />
                  </linearGradient>
                  <linearGradient id="quranCover" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#047857" />
                    <stop offset="100%" stopColor="#064e3b" />
                  </linearGradient>
                </defs>

                <rect width="800" height="500" fill="url(#bgGlow)" />
                <path d="M90 500 V190 Q90 80 210 60 Q330 80 330 190 V500 Z" fill="#072a20" opacity="0.55" />
                <path d="M270 500 V150 Q270 40 400 25 Q530 40 530 150 V500 Z" fill="#083024" opacity="0.65" />
                <path d="M470 500 V190 Q470 80 590 60 Q710 80 710 190 V500 Z" fill="#072a20" opacity="0.55" />

                <g opacity="0.9">
                  <line x1="150" y1="0" x2="150" y2="75" stroke="#d4af37" strokeWidth="2" />
                  <rect x="138" y="75" width="24" height="34" rx="8" fill="#fde047" opacity="0.85" />
                  <circle cx="150" cy="92" r="28" fill="url(#noorGlow)" />
                  <line x1="650" y1="0" x2="650" y2="75" stroke="#d4af37" strokeWidth="2" />
                  <rect x="638" y="75" width="24" height="34" rx="8" fill="#fde047" opacity="0.85" />
                  <circle cx="650" cy="92" r="28" fill="url(#noorGlow)" />
                </g>

                <ellipse cx="400" cy="430" rx="370" ry="78" fill="#063527" stroke="#eab308" strokeOpacity="0.35" strokeWidth="2" />

                {/* YOUNG QARI TEACHER */}
                <g transform="translate(230, 145)">
                  <path d="M-75 215 Q-82 125 -38 112 L38 112 Q82 125 75 215 Z" fill="#f8fafc" />
                  <path d="M-46 112 L-10 112 L-6 210 L-56 210 Z" fill="url(#waistcoat)" />
                  <path d="M46 112 L10 112 L6 210 L56 210 Z" fill="url(#waistcoat)" />
                  <rect x="-13" y="88" width="26" height="28" rx="10" fill="url(#skinYoung)" />
                  <ellipse cx="0" cy="58" rx="34" ry="40" fill="url(#skinYoung)" />
                  <path d="M-34 45 Q-34 10 0 10 Q34 10 34 45 Q24 30 0 30 Q-24 30 -34 45 Z" fill="#18181b" />
                  <path d="M-32 62 Q-30 102 0 106 Q30 102 32 62 Q22 80 0 82 Q-22 80 -32 62 Z" fill="#18181b" />
                  <path d="M-32 34 Q-30 4 0 4 Q30 4 32 34 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                  <circle cx="-12" cy="54" r="3.8" fill="#111827" />
                  <circle cx="12" cy="54" r="3.8" fill="#111827" />
                  <circle cx="-11" cy="53" r="1.2" fill="#fff" />
                  <circle cx="13" cy="53" r="1.2" fill="#fff" />
                  <path d="M-16 45 Q-12 42 -7 45" fill="none" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M7 45 Q12 42 16 45" fill="none" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M-9 72 Q0 78 9 72" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M52 142 Q88 152 108 168" fill="none" stroke="#f8fafc" strokeWidth="22" strokeLinecap="round" />
                  <circle cx="112" cy="170" r="11" fill="url(#skinYoung)" />
                </g>

                {/* YOUNG STUDENT BOY */}
                <g transform="translate(565, 195)">
                  <path d="M-56 172 Q-60 98 -28 88 L28 88 Q60 98 56 172 Z" fill="#f8fafc" />
                  <rect x="-10" y="68" width="20" height="22" rx="8" fill="url(#skinChild)" />
                  <ellipse cx="0" cy="46" rx="28" ry="32" fill="url(#skinChild)" />
                  <path d="M-27 36 Q-26 8 0 8 Q26 8 27 36 Z" fill="#1f2937" />
                  <path d="M-26 28 Q-24 2 0 2 Q24 2 26 28 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                  <circle cx="-10" cy="44" r="3.6" fill="#111827" />
                  <circle cx="10" cy="44" r="3.6" fill="#111827" />
                  <circle cx="-9" cy="43" r="1.2" fill="#fff" />
                  <circle cx="11" cy="43" r="1.2" fill="#fff" />
                  <path d="M-7 59 Q0 64 7 59" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
                  <path d="M-38 118 Q-75 130 -98 145" fill="none" stroke="#f8fafc" strokeWidth="17" strokeLinecap="round" />
                  <circle cx="-102" cy="147" r="9.5" fill="url(#skinChild)" />
                </g>

                {/* REHAL & SCROLL-CLOSING QURAN */}
                <g transform="translate(400, 338)">
                  <ellipse cx="0" cy="-35" rx="95" ry="52" fill="url(#noorGlow)" style={{ opacity: auraOpacity }} />
                  <path d="M-64 42 L0 6 L64 42 L52 48 L0 18 L-52 48 Z" fill="url(#woodRehal)" />
                  <path d="M-72 -18 L0 12 L72 -18 L64 -26 L0 2 L-64 -26 Z" fill="url(#woodRehal)" />
                  <g>
                    <path d="M2 -2 L68 -22 L76 -6 L6 14 Z" fill="url(#quranCover)" stroke="#eab308" strokeWidth="1.6" />
                    <path d="M3 -6 L64 -24 L68 -10 L6 8 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
                  </g>
                  <g transform={`scale(${leftScale}, 1)`} style={{ opacity: leftOpacity }}>
                    <path d="M-2 -2 L-68 -22 L-76 -6 L-6 14 Z" fill="url(#quranCover)" stroke="#eab308" strokeWidth="1.6" />
                    <path d="M-3 -6 L-64 -24 L-68 -10 L-6 8 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
                  </g>
                  <g style={{ opacity: closedOpacity }}>
                    <path d="M-8 6 L58 -16 L74 -4 L8 18 Z" fill="url(#quranCover)" stroke="#fde047" strokeWidth="2" />
                    <ellipse cx="33" cy="1" rx="14" ry="7" fill="none" stroke="#fde047" strokeWidth="1.4" />
                  </g>
                </g>
              </svg>
              )}

              <div className="scene-hud-bar">
                <div className="book-mini" aria-hidden="true">
                  <div className="book-3d" style={{ "--close-progress": blend }}>
                    <div className="book-wing right-wing" />
                    <div className="book-wing left-wing">
                      <div className="book-cover-back">۞</div>
                    </div>
                  </div>
                </div>
                <div className="hud-text">
                  <strong>{hudTitle}</strong>
                  <span>{hudSub}</span>
                </div>
              </div>
            </div>

            <div className="progress-row">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span>{pct}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

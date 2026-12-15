"use client";

import { useState } from "react";
import Link from "next/link";

export default function PricingToggleGrid({ items, mode = "plans" }) {
  const [region, setRegion] = useState("inr");

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <div className="currency-switch">
          <button
            type="button"
            className={`currency-btn ${region === "inr" ? "active" : ""}`}
            onClick={() => setRegion("inr")}
          >
            🇮🇳 India (₹ INR)
          </button>
          <button
            type="button"
            className={`currency-btn ${region === "usd" ? "active" : ""}`}
            onClick={() => setRegion("usd")}
          >
            🌍 International ($ USD)
          </button>
        </div>
      </div>

      <div className="pricing-grid" style={mode === "course" ? { gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" } : undefined}>
        {items.map((item) => {
          const isPop = Boolean(item.popular);
          const price = region === "usd" ? item.usd : item.inr;
          return (
            <div key={item.slug || item.name} className={`card plan-card ${isPop ? "popular" : ""}`}>
              <div>
                {isPop && <span className="popular-tag">⭐ {mode === "course" ? "Recommended" : "Most Popular"}</span>}
                <h3 style={{ fontSize: mode === "course" ? "1.02rem" : "1.18rem" }}>{item.name}</h3>
                <p style={{ fontSize: "0.84rem", color: "var(--muted)", marginTop: 4 }}>
                  {item.summary || item.desc}
                </p>
                <div className="plan-price">
                  <b>{price}</b> <span>/ month</span>
                </div>
                {item.highlights && (
                  <ul className="plan-list">
                    {item.highlights.slice(0, 4).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
              {mode === "plans" ? (
                <Link href={`/plans/${item.slug}`} className={isPop ? "btn-gold" : "btn-outline"} style={{ width: "100%" }}>
                  View What&apos;s Taught →
                </Link>
              ) : (
                <a href="#course-enroll" className={isPop ? "btn-gold" : "btn-outline"} style={{ width: "100%", padding: "10px 14px", fontSize: "0.84rem" }}>
                  Book Free 3-Day Trial →
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

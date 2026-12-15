"use client";

import { useState } from "react";
import Link from "next/link";
import { CITIES } from "@/data/academyData";

export default function CitiesDirectory() {
  const [filter, setFilter] = useState("ALL");

  const filtered =
    filter === "ALL"
      ? CITIES
      : filter === "INDIA"
      ? CITIES.filter((c) => c.code === "IN")
      : CITIES.filter((c) => c.tier === filter);

  const groups = {};
  filtered.forEach((h) => {
    if (!groups[h.region]) groups[h.region] = [];
    groups[h.region].push(h);
  });

  return (
    <div>
      <div className="currency-switch" style={{ marginBottom: 24 }}>
        <button type="button" className={`currency-btn ${filter === "ALL" ? "active" : ""}`} onClick={() => setFilter("ALL")}>
          🌍 All 66 Cities
        </button>
        <button type="button" className={`currency-btn ${filter === "INDIA" ? "active" : ""}`} onClick={() => setFilter("INDIA")}>
          🇮🇳 India (30)
        </button>
        <button type="button" className={`currency-btn ${filter === "Tier 1" ? "active" : ""}`} onClick={() => setFilter("Tier 1")}>
          ⭐ Tier 1 Hubs
        </button>
        <button type="button" className={`currency-btn ${filter === "Tier 2" ? "active" : ""}`} onClick={() => setFilter("Tier 2")}>
          📍 Tier 2 Cities
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {Object.entries(groups).map(([region, list]) => (
          <div key={region} className="card">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
              <div>
                <span className="collapse-kicker">{region}</span>
                <h2 style={{ fontSize: "1.35rem" }}>{region}</h2>
              </div>
              <span className="collapse-toggle-pill">{list.length} Cities</span>
            </div>
            <div className="hubs-grid">
              {list.map((h) => (
                <Link key={h.slug} href={`/cities/${h.slug}`} className="city-pill">
                  <span aria-hidden="true">📍</span>
                  <span>{h.city}</span>
                  <span className="code">({h.code} • {h.tier})</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

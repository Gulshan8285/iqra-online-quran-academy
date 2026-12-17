"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CourseBuyBox({ course, isLoggedIn, isOwned, academy }) {
  const router = useRouter();
  const tiers = course.pricingTiers || [{ name: "Standard Plan", inr: course.startingPrice || "₹1,499", usd: "$45" }];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [paymentRef, setPaymentRef] = useState("");
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState("");

  const activeTier = tiers[selectedIdx] || tiers[0];

  const handlePurchase = async () => {
    if (!isLoggedIn) {
      router.push(`/login?redirect=/courses/${course.slug}`);
      return;
    }

    setBuying(true);
    setError("");
    try {
      const res = await fetch("/api/student/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug: course.slug,
          planName: activeTier.name,
          pricePaid: activeTier.inr,
          paymentRef: paymentRef.trim() || `UPI / Portal (${academy.phoneDisplay})`
        })
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not enroll");
      } else {
        router.push(`/my-account/course/${course.slug}`);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBuying(false);
    }
  };

  if (isOwned) {
    return (
      <div className="card" style={{ marginBottom: 18, borderColor: "#22c55e", background: "#062e20" }}>
        <span className="popular-tag" style={{ background: "#22c55e" }}>✅ Already Enrolled</span>
        <h3 style={{ fontSize: "1.2rem", marginBottom: 6 }}>You Own {course.title}</h3>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: 14 }}>
          Open your classroom to watch recorded lessons &amp; join live 1-on-1 classes.
        </p>
        <Link href={`/my-account/course/${course.slug}`} className="btn-gold" style={{ width: "100%" }}>
          ▶ Open My Classroom →
        </Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginBottom: 18, borderColor: "var(--border-gold)" }}>
      <span className="sec-pill" style={{ marginBottom: 8 }}>🛒 Buy / Enroll Now</span>
      <h3 style={{ fontSize: "1.2rem", marginBottom: 6 }}>Unlock {course.title}</h3>
      <p style={{ fontSize: "0.84rem", color: "var(--muted)", marginBottom: 12 }}>
        Select your plan below to add this course to your <strong>My Courses</strong> portal &amp; unlock all class videos.
      </p>

      <div className="form-group" style={{ marginBottom: 12 }}>
        <label htmlFor="buy-tier">Select Fee Plan</label>
        <select id="buy-tier" className="input" value={selectedIdx} onChange={(e) => setSelectedIdx(Number(e.target.value))}>
          {tiers.map((t, i) => (
            <option key={t.name} value={i}>
              {t.name} — {t.inr}/mo ({t.usd})
            </option>
          ))}
        </select>
      </div>

      {isLoggedIn && (
        <div className="form-group" style={{ marginBottom: 12 }}>
          <label htmlFor="buy-ref">UPI / Payment Reference (Optional)</label>
          <input
            id="buy-ref"
            className="input"
            placeholder={`UPI to ${academy.phoneDisplay} or leave blank`}
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
          />
        </div>
      )}

      {error && <p style={{ color: "#f87171", fontSize: "0.83rem", marginBottom: 8 }}>{error}</p>}

      <button type="button" onClick={handlePurchase} className="btn-gold" style={{ width: "100%" }} disabled={buying}>
        {buying
          ? "Activating Course..."
          : isLoggedIn
          ? `Buy & Unlock (${activeTier.inr}/mo) →`
          : `Login / Create Account to Buy (${activeTier.inr}/mo) →`}
      </button>
    </div>
  );
}

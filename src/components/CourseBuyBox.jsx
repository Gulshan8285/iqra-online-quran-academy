"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const UPI_ID = "mohdsalman476742.rzp@rxairtel";
const UPI_MERCHANT = "Mufti Usman";
const UPI_MC = "8299";

function parseInrAmount(inrString) {
  const digits = String(inrString || "1499").replace(/[^0-9]/g, "");
  return digits || "1499";
}

export default function CourseBuyBox({ course, isLoggedIn, isOwned }) {
  const router = useRouter();
  const tiers = course.pricingTiers || [{ name: "Standard Plan", inr: course.startingPrice || "₹1,499", usd: "$45" }];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploadingShot, setUploadingShot] = useState(false);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState("");

  const activeTier = tiers[selectedIdx] || tiers[0];
  const amount = parseInrAmount(activeTier.inr);
  const upiParams = `pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_MERCHANT)}&mc=${UPI_MC}&cu=INR&am=${encodeURIComponent(amount)}&tn=${encodeURIComponent(course.title)}`;
  const gpayUri = `tez://upi/pay?${upiParams}`;
  const phonepeUri = `phonepe://pay?${upiParams}`;
  const genericUpiUri = `upi://pay?${upiParams}`;

  const handleOpenPayment = () => {
    if (!isLoggedIn) {
      router.push(`/login?mode=signup&redirect=/courses/${course.slug}`);
      return;
    }
    setError("");
    setShowCheckout(true);
  };

  const handleScreenshotUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingShot(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/student/upload-receipt", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.url) {
        setError(json.error || "Could not upload screenshot");
      } else {
        setScreenshotUrl(json.url);
      }
    } catch {
      setError("Network error while uploading screenshot. Please try again.");
    } finally {
      setUploadingShot(false);
      e.target.value = "";
    }
  };

  const handleConfirmPurchase = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push(`/login?mode=signup&redirect=/courses/${course.slug}`);
      return;
    }

    const cleanUtr = utrNumber.trim();
    if (cleanUtr.length < 6) {
      setError("Please enter a valid UTR / Transaction number (minimum 6 characters).");
      return;
    }
    if (!screenshotUrl) {
      setError("Please upload your payment screenshot before submitting.");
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
          paymentRef: cleanUtr,
          screenshotUrl
        })
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not complete enrollment");
      } else {
        router.push("/my-account");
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
      <div className="card" style={{ marginBottom: 18, borderColor: "#0f766e", background: "#f0fdf9" }}>
        <span className="popular-tag" style={{ background: "#0f766e", color: "#fff" }}>Enrolled</span>
        <h3 style={{ fontSize: "1.2rem", marginBottom: 6, color: "var(--emerald)" }}>You Own {course.title}</h3>
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: 14 }}>
          Open My Account &amp; My Courses to watch all recorded lessons for this course.
        </p>
        <Link href="/my-account" className="btn-gold" style={{ width: "100%" }}>
          Go to My Courses →
        </Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginBottom: 18, borderColor: "var(--border-gold)" }}>
      <span className="sec-pill" style={{ marginBottom: 8 }}>Buy &amp; Unlock Course</span>
      <h3 style={{ fontSize: "1.2rem", marginBottom: 6 }}>Unlock {course.title}</h3>
      <p style={{ fontSize: "0.84rem", color: "var(--muted)", marginBottom: 12 }}>
        Pay via QR Code, Google Pay, or PhonePe and submit your UTR number &amp; payment screenshot to unlock all course videos.
      </p>

      <div className="form-group" style={{ marginBottom: 14 }}>
        <label htmlFor="buy-tier">Select Fee Plan</label>
        <select
          id="buy-tier"
          className="input"
          value={selectedIdx}
          onChange={(e) => setSelectedIdx(Number(e.target.value))}
        >
          {tiers.map((t, i) => (
            <option key={t.name} value={i}>
              {t.name} — {t.inr}/mo ({t.usd})
            </option>
          ))}
        </select>
      </div>

      {!showCheckout ? (
        <button type="button" onClick={handleOpenPayment} className="btn-gold" style={{ width: "100%" }}>
          {isLoggedIn
            ? `Pay ${activeTier.inr} via QR / UPI →`
            : `Create Account / Login to Pay (${activeTier.inr}) →`}
        </button>
      ) : (
        <form onSubmit={handleConfirmPurchase} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Step 1: QR Code + Direct GPay / PhonePe Apps */}
          <div
            style={{
              padding: 14,
              borderRadius: 16,
              background: "#092e24",
              color: "#ffffff",
              border: "1px solid var(--border-gold)",
              textAlign: "center"
            }}
          >
            <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#e7cf8b", marginBottom: 4 }}>
              STEP 1 • SCAN QR OR OPEN UPI APP
            </div>
            <div style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 10 }}>
              Pay {activeTier.inr} to {UPI_MERCHANT}
            </div>

            <div
              style={{
                background: "#ffffff",
                padding: 8,
                borderRadius: 14,
                maxWidth: 230,
                margin: "0 auto 12px"
              }}
            >
              <img
                src="/assets/payment-qr.jpg"
                alt="Scan to pay Mufti Usman UPI QR Code"
                style={{ width: "100%", height: "auto", borderRadius: 10 }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <a
                href={gpayUri}
                className="btn-gold"
                style={{ padding: "10px 10px", fontSize: "0.8rem", width: "100%" }}
              >
                Google Pay
              </a>
              <a
                href={phonepeUri}
                className="btn-gold"
                style={{ padding: "10px 10px", fontSize: "0.8rem", width: "100%" }}
              >
                PhonePe
              </a>
            </div>
            <a
              href={genericUpiUri}
              className="btn-outline"
              style={{
                width: "100%",
                padding: "9px 12px",
                fontSize: "0.8rem",
                background: "rgba(255,255,255,0.1)",
                color: "#ffffff",
                borderColor: "rgba(231,207,139,0.45)"
              }}
            >
              Pay with Paytm / Any UPI App
            </a>
          </div>

          {/* Step 2: Mandatory UTR Number + Payment Screenshot */}
          <div
            style={{
              padding: 14,
              borderRadius: 16,
              background: "var(--bg-soft)",
              border: "1px solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: 12
            }}
          >
            <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--emerald)" }}>
              STEP 2 • VERIFY PAYMENT TO UNLOCK VIDEOS
            </div>

            <div className="form-group">
              <label htmlFor="utr-input">UTR / Transaction Number *</label>
              <input
                id="utr-input"
                className="input"
                placeholder="Enter 12-digit UTR number (e.g. 432198765432)"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Upload Payment Screenshot *</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <label
                  className="btn-outline"
                  style={{ padding: "10px 14px", fontSize: "0.82rem", cursor: "pointer", flex: 1, justifyContent: "center" }}
                >
                  {uploadingShot
                    ? "Uploading Screenshot..."
                    : screenshotUrl
                    ? "✅ Screenshot Uploaded (Change)"
                    : "📤 Upload Payment Screenshot"}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleScreenshotUpload}
                    disabled={uploadingShot}
                  />
                </label>
              </div>
              {screenshotUrl && (
                <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10 }}>
                  <img
                    src={screenshotUrl}
                    alt="Uploaded Payment Screenshot"
                    style={{ width: 54, height: 54, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border-gold)" }}
                  />
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0f766e" }}>
                    Screenshot attached &amp; ready!
                  </span>
                </div>
              )}
            </div>
          </div>

          {error && (
            <p style={{ color: "#dc2626", fontSize: "0.84rem", fontWeight: 600 }}>{error}</p>
          )}

          <button type="submit" className="btn-gold" style={{ width: "100%" }} disabled={buying || uploadingShot}>
            {buying ? "Unlocking Course Videos..." : "Verify Payment & Unlock Videos →"}
          </button>
        </form>
      )}
    </div>
  );
}

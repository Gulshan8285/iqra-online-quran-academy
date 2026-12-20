"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function StudentAuthCard({
  redirectTo = "/my-account",
  initialMode = "login",
  deletedNotice = false
}) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (deletedNotice) {
      fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
  }, [deletedNotice]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name, email, phone, city, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Authentication failed");
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 480, margin: "0 auto", borderColor: "var(--border-gold)" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button
          type="button"
          className={mode === "login" ? "btn-gold" : "btn-outline"}
          style={{ flex: 1, padding: "10px 14px" }}
          onClick={() => { setMode("login"); setError(""); }}
        >
          Student Login
        </button>
        <button
          type="button"
          className={mode === "signup" ? "btn-gold" : "btn-outline"}
          style={{ flex: 1, padding: "10px 14px" }}
          onClick={() => { setMode("signup"); setError(""); }}
        >
          Create New Account
        </button>
      </div>

      {deletedNotice && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            background: "rgba(184, 134, 45, 0.14)",
            border: "1px solid var(--border-gold)",
            color: "var(--emerald)",
            fontSize: "0.84rem",
            fontWeight: 600,
            marginBottom: 14
          }}
        >
          Your previous account is no longer active. Please create a new account below to continue.
        </div>
      )}

      <h1 style={{ fontSize: "1.45rem", marginBottom: 6 }}>
        {mode === "login" ? "Welcome Back to Student Portal" : "Create New Account"}
      </h1>
      <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginBottom: 18 }}>
        {mode === "login"
          ? "Login to access My Courses, class videos, and live sessions."
          : "Sign up to enroll in courses and access your My Courses classroom."}
      </p>

      <form onSubmit={handleSubmit} className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
        {mode === "signup" && (
          <>
            <div className="form-group">
              <label htmlFor="stu-name">Full Name *</label>
              <input id="stu-name" className="input" placeholder="e.g., Abdullah Khan" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="stu-phone">Phone / WhatsApp Number *</label>
              <input id="stu-phone" type="tel" className="input" placeholder="+91 98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="stu-city">City &amp; Country</label>
              <input id="stu-city" className="input" placeholder="e.g., Delhi, India / Dubai, UAE" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="stu-email">Email Address *</label>
          <input id="stu-email" type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div className="form-group">
          <label htmlFor="stu-pass">Password *</label>
          <input id="stu-pass" type="password" className="input" placeholder="Minimum 4 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={4} />
        </div>

        {error && <p style={{ color: "#f87171", fontSize: "0.85rem" }}>{error}</p>}

        <button type="submit" className="btn-gold" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login to My Account →" : "Create Account & Continue →"}
        </button>
      </form>
    </div>
  );
}

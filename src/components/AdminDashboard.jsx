"use client";

import { useState } from "react";

export default function AdminDashboard({ initialAuthed, initialData }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [cms, setCms] = useState(initialData);
  const [activeTab, setActiveTab] = useState({ type: "course", index: 0 });
  const [openGroups, setOpenGroups] = useState({
    courses: true,
    plans: false,
    reviews: false,
    about: false,
    contact: false
  });
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const toggleGroup = (g) => setOpenGroups((prev) => ({ ...prev, [g]: !prev[g] }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || "Invalid credentials");
      } else {
        const dataRes = await fetch("/api/admin/content", { cache: "no-store" });
        if (dataRes.ok) {
          setCms(await dataRes.json());
        }
        setAuthed(true);
      }
    } catch {
      setAuthError("Network error, please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
  };

  const handleSave = async (customPayload = null) => {
    setSaving(true);
    setSaveStatus("Saving...");
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customPayload || cms)
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setCms(json.data);
        setSaveStatus("✅ Saved & Live on Website (<1s)!");
        setTimeout(() => setSaveStatus(""), 4000);
      } else {
        setSaveStatus(`❌ ${json.error || "Save failed"}`);
      }
    } catch {
      setSaveStatus("❌ Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("Reset all website content back to original defaults?")) return;
    await handleSave({ reset: true });
  };

  // Course helpers
  const updateCourse = (idx, patch) => {
    setCms((prev) => {
      const nextCourses = [...prev.courses];
      nextCourses[idx] = { ...nextCourses[idx], ...patch };
      return { ...prev, courses: nextCourses };
    });
  };

  const addCourse = () => {
    const newIndex = cms.courses.length;
    const slug = `new-course-${Date.now().toString().slice(-4)}`;
    const newCourse = {
      slug,
      num: `Course ${String(newIndex + 1).padStart(2, "0")}`,
      icon: "📖",
      title: "New Quran Course",
      urdu: "نیا کورس",
      tagline: "1-on-1 live online classes with certified teachers.",
      duration: "3 – 6 Months",
      level: "All Ages",
      format: "1-on-1 Live on Zoom / Google Meet",
      tutors: "Male Qaris & Female Aalimahs Available",
      startingPrice: "₹1,499/mo",
      image: "/assets/courses/quran-reading.jpg",
      overview: "Comprehensive 1-on-1 live online course tailored for beginners and intermediate learners.",
      outcomes: ["Fluent recitation", "Proper Tajweed & Makharij"],
      syllabus: [{ title: "Module 1: Foundation", desc: "Core concepts and live practice." }],
      pricingTiers: [
        { name: "Standard (5 Days/Wk)", inr: "₹1,499", usd: "$45", desc: "5 live 1-on-1 classes/week", popular: true }
      ]
    };
    setCms((prev) => ({ ...prev, courses: [...prev.courses, newCourse] }));
    setOpenGroups((prev) => ({ ...prev, courses: true }));
    setActiveTab({ type: "course", index: newIndex });
  };

  const deleteCourse = (idx) => {
    if (cms.courses.length <= 1) return alert("At least 1 course is required.");
    if (!confirm(`Delete "${cms.courses[idx].title}"?`)) return;
    setCms((prev) => ({
      ...prev,
      courses: prev.courses.filter((_, i) => i !== idx)
    }));
    setActiveTab({ type: "course", index: 0 });
  };

  // Plan helpers
  const updatePlan = (idx, patch) => {
    setCms((prev) => {
      const next = [...prev.plans];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, plans: next };
    });
  };

  // Review helpers
  const updateReview = (idx, patch) => {
    setCms((prev) => {
      const next = [...prev.reviews];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, reviews: next };
    });
  };

  const addReview = () => {
    const idx = cms.reviews.length;
    setCms((prev) => ({
      ...prev,
      reviews: [
        {
          name: "New Parent",
          city: "Delhi, India",
          course: "Quran with Tajweed",
          quote: "MashAllah very good online Quran classes and caring teachers."
        },
        ...prev.reviews
      ]
    }));
    setOpenGroups((prev) => ({ ...prev, reviews: true }));
    setActiveTab({ type: "reviews", index: 0 });
  };

  const deleteReview = (idx) => {
    setCms((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, i) => i !== idx)
    }));
  };

  if (!authed) {
    return (
      <div className="admin-login-wrap">
        <div className="card admin-login-card">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <div className="brand-logo"><img src="/assets/logo.jpg" alt="Logo" /></div>
            <div>
              <h1 style={{ fontSize: "1.25rem", margin: 0 }}>Academy Admin Panel</h1>
              <span style={{ fontSize: "0.78rem", color: "var(--gold-light)" }}>Jamia Islamia Tajweed-ul-Quran</span>
            </div>
          </div>
          <form onSubmit={handleLogin} className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
            <div className="form-group">
              <label htmlFor="adm-email">Admin Email *</label>
              <input id="adm-email" type="email" className="input" placeholder="mohdusmanqasmi819@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="adm-pass">Password *</label>
              <input id="adm-pass" type="password" className="input" placeholder="Enter admin password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {authError && <p style={{ color: "#f87171", fontSize: "0.84rem" }}>{authError}</p>}
            <button type="submit" className="btn-gold" style={{ width: "100%" }} disabled={loggingIn}>
              {loggingIn ? "Signing In..." : "Sign In to Admin Panel →"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeCourse = activeTab.type === "course" ? cms.courses[activeTab.index] : null;
  const activePlan = activeTab.type === "plan" ? cms.plans[activeTab.index] : null;

  return (
    <div className="admin-shell">
      {/* Left Sidebar with Collapsible Dropdowns */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-logo" style={{ width: 34, height: 34 }}><img src="/assets/logo.jpg" alt="Logo" /></div>
          <div>
            <strong style={{ display: "block", fontSize: "0.9rem" }}>Admin Panel</strong>
            <span style={{ fontSize: "0.7rem", color: "var(--gold-light)" }}>Instant Live CMS</span>
          </div>
        </div>

        {/* Dropdown 1: Courses */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("courses")}>
            <span>📚 Courses ({cms.courses.length})</span>
            <span>{openGroups.courses ? "▾" : "▸"}</span>
          </button>
          {openGroups.courses && (
            <div className="admin-drop-list">
              {cms.courses.map((c, idx) => (
                <button
                  key={c.slug + idx}
                  type="button"
                  className={`admin-nav-item ${activeTab.type === "course" && activeTab.index === idx ? "active" : ""}`}
                  onClick={() => setActiveTab({ type: "course", index: idx })}
                >
                  {c.icon} {c.title}
                </button>
              ))}
              <button type="button" className="admin-add-btn" onClick={addCourse}>
                + Add New Course
              </button>
            </div>
          )}
        </div>

        {/* Dropdown 2: Pricing Plans */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("plans")}>
            <span>💎 Pricing Plans ({cms.plans.length})</span>
            <span>{openGroups.plans ? "▾" : "▸"}</span>
          </button>
          {openGroups.plans && (
            <div className="admin-drop-list">
              {cms.plans.map((p, idx) => (
                <button
                  key={p.slug}
                  type="button"
                  className={`admin-nav-item ${activeTab.type === "plan" && activeTab.index === idx ? "active" : ""}`}
                  onClick={() => setActiveTab({ type: "plan", index: idx })}
                >
                  {p.name} ({p.inr})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dropdown 3: Reviews */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("reviews")}>
            <span>⭐ Reviews ({cms.reviews.length})</span>
            <span>{openGroups.reviews ? "▾" : "▸"}</span>
          </button>
          {openGroups.reviews && (
            <div className="admin-drop-list">
              <button
                type="button"
                className={`admin-nav-item ${activeTab.type === "reviews" ? "active" : ""}`}
                onClick={() => setActiveTab({ type: "reviews", index: 0 })}
              >
                Manage All Reviews
              </button>
              <button type="button" className="admin-add-btn" onClick={addReview}>
                + Add New Review
              </button>
            </div>
          )}
        </div>

        {/* Dropdown 4: About Us */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("about")}>
            <span>🕌 About Us</span>
            <span>{openGroups.about ? "▾" : "▸"}</span>
          </button>
          {openGroups.about && (
            <div className="admin-drop-list">
              <button
                type="button"
                className={`admin-nav-item ${activeTab.type === "about" ? "active" : ""}`}
                onClick={() => setActiveTab({ type: "about", index: 0 })}
              >
                Edit About &amp; Teachers
              </button>
            </div>
          )}
        </div>

        {/* Dropdown 5: Contact Us */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("contact")}>
            <span>📞 Contact Us &amp; Banner</span>
            <span>{openGroups.contact ? "▾" : "▸"}</span>
          </button>
          {openGroups.contact && (
            <div className="admin-drop-list">
              <button
                type="button"
                className={`admin-nav-item ${activeTab.type === "contact" ? "active" : ""}`}
                onClick={() => setActiveTab({ type: "contact", index: 0 })}
              >
                Edit Phone, WhatsApp &amp; Address
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Editor Workspace */}
      <div className="admin-main">
        <div className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn-gold" onClick={() => handleSave()} disabled={saving}>
              {saving ? "Saving..." : "💾 Save & Publish Live"}
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ padding: "10px 16px" }}>
              🌐 View Website ↗
            </a>
            {saveStatus && <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--gold-light)" }}>{saveStatus}</span>}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn-outline" style={{ padding: "8px 14px", fontSize: "0.8rem" }} onClick={handleReset}>
              ↺ Reset
            </button>
            <button type="button" className="btn-outline" style={{ padding: "8px 14px", fontSize: "0.8rem", borderColor: "#f87171", color: "#fca5a5" }} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* 1. COURSE EDITOR */}
        {activeCourse && (
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2>Edit Course: {activeCourse.title}</h2>
              <button type="button" className="btn-outline" style={{ padding: "6px 12px", borderColor: "#ef4444", color: "#fca5a5", fontSize: "0.8rem" }} onClick={() => deleteCourse(activeTab.index)}>
                🗑 Delete Course
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Course Title</label>
                <input className="input" value={activeCourse.title} onChange={(e) => updateCourse(activeTab.index, { title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>URL Slug (e.g. noorani-qaida)</label>
                <input className="input" value={activeCourse.slug} onChange={(e) => updateCourse(activeTab.index, { slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} />
              </div>
              <div className="form-group">
                <label>Urdu Title</label>
                <input className="input arabic-text" value={activeCourse.urdu} onChange={(e) => updateCourse(activeTab.index, { urdu: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Starting Price Badge (e.g. ₹1,499/mo)</label>
                <input className="input" value={activeCourse.startingPrice} onChange={(e) => updateCourse(activeTab.index, { startingPrice: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Duration</label>
                <input className="input" value={activeCourse.duration} onChange={(e) => updateCourse(activeTab.index, { duration: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Ideal Level</label>
                <input className="input" value={activeCourse.level} onChange={(e) => updateCourse(activeTab.index, { level: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Course Image URL</label>
                <input className="input" value={activeCourse.image || `/assets/courses/${activeCourse.slug}.jpg`} onChange={(e) => updateCourse(activeTab.index, { image: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Short Tagline (Shown on Course Cards)</label>
                <input className="input" value={activeCourse.tagline} onChange={(e) => updateCourse(activeTab.index, { tagline: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Full Course Description / Overview</label>
                <textarea className="input" rows={3} value={activeCourse.overview} onChange={(e) => updateCourse(activeTab.index, { overview: e.target.value })} />
              </div>
            </div>

            <h3 style={{ marginTop: 22, marginBottom: 10, fontSize: "1.05rem", color: "var(--gold-light)" }}>Course Fee Tiers</h3>
            {(activeCourse.pricingTiers || []).map((tier, tIdx) => (
              <div key={tIdx} className="syllabus-item" style={{ marginBottom: 10 }}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Tier Name</label>
                    <input
                      className="input"
                      value={tier.name}
                      onChange={(e) => {
                        const next = [...activeCourse.pricingTiers];
                        next[tIdx] = { ...tier, name: e.target.value };
                        updateCourse(activeTab.index, { pricingTiers: next });
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>India Price (₹) / Global ($)</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        className="input"
                        value={tier.inr}
                        onChange={(e) => {
                          const next = [...activeCourse.pricingTiers];
                          next[tIdx] = { ...tier, inr: e.target.value };
                          updateCourse(activeTab.index, { pricingTiers: next });
                        }}
                      />
                      <input
                        className="input"
                        value={tier.usd}
                        onChange={(e) => {
                          const next = [...activeCourse.pricingTiers];
                          next[tIdx] = { ...tier, usd: e.target.value };
                          updateCourse(activeTab.index, { pricingTiers: next });
                        }}
                      />
                    </div>
                  </div>
                  <div className="form-group full">
                    <label>Tier Description</label>
                    <input
                      className="input"
                      value={tier.desc}
                      onChange={(e) => {
                        const next = [...activeCourse.pricingTiers];
                        next[tIdx] = { ...tier, desc: e.target.value };
                        updateCourse(activeTab.index, { pricingTiers: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. PRICING PLAN EDITOR */}
        {activePlan && (
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Edit Pricing Plan: {activePlan.name}</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Plan Name</label>
                <input className="input" value={activePlan.name} onChange={(e) => updatePlan(activeTab.index, { name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Badge</label>
                <input className="input" value={activePlan.badge} onChange={(e) => updatePlan(activeTab.index, { badge: e.target.value })} />
              </div>
              <div className="form-group">
                <label>India Monthly Price (e.g. ₹1,800)</label>
                <input className="input" value={activePlan.inr} onChange={(e) => updatePlan(activeTab.index, { inr: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Global Monthly Price (e.g. $55)</label>
                <input className="input" value={activePlan.usd} onChange={(e) => updatePlan(activeTab.index, { usd: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Summary</label>
                <textarea className="input" rows={2} value={activePlan.summary} onChange={(e) => updatePlan(activeTab.index, { summary: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Included Courses (comma separated)</label>
                <input
                  className="input"
                  value={(activePlan.includedCourses || []).join(", ")}
                  onChange={(e) => updatePlan(activeTab.index, { includedCourses: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                />
              </div>
              <div className="form-group full">
                <label>Plan Highlights (one per line)</label>
                <textarea
                  className="input"
                  rows={5}
                  value={(activePlan.highlights || []).join("\n")}
                  onChange={(e) => updatePlan(activeTab.index, { highlights: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })}
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. REVIEWS EDITOR */}
        {activeTab.type === "reviews" && (
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2>Manage Scrolling Reviews ({cms.reviews.length})</h2>
              <button type="button" className="btn-gold" style={{ padding: "8px 16px", fontSize: "0.84rem" }} onClick={addReview}>
                + Add Review
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {cms.reviews.map((rev, idx) => (
                <div key={idx} className="syllabus-item">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Parent / Student Name</label>
                      <input className="input" value={rev.name} onChange={(e) => updateReview(idx, { name: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>City &amp; Country</label>
                      <input className="input" value={rev.city} onChange={(e) => updateReview(idx, { city: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Course Taken</label>
                      <input className="input" value={rev.course} onChange={(e) => updateReview(idx, { course: e.target.value })} />
                    </div>
                    <div className="form-group" style={{ justifyContent: "flex-end" }}>
                      <button type="button" className="btn-outline" style={{ padding: "10px", borderColor: "#ef4444", color: "#fca5a5" }} onClick={() => deleteReview(idx)}>
                        🗑 Remove Review
                      </button>
                    </div>
                    <div className="form-group full">
                      <label>Review Quote</label>
                      <textarea className="input" rows={2} value={rev.quote} onChange={(e) => updateReview(idx, { quote: e.target.value })} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. ABOUT US EDITOR */}
        {activeTab.type === "about" && (
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Edit About Us &amp; Teacher Info</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Founder / Principal Name</label>
                <input className="input" value={cms.about.founderName} onChange={(e) => setCms({ ...cms, about: { ...cms.about, founderName: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Founder Credentials / Title</label>
                <input className="input" value={cms.about.founderTitle} onChange={(e) => setCms({ ...cms, about: { ...cms.about, founderTitle: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>About Heading</label>
                <input className="input" value={cms.about.heading} onChange={(e) => setCms({ ...cms, about: { ...cms.about, heading: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>About Description / Summary</label>
                <textarea className="input" rows={3} value={cms.about.summary} onChange={(e) => setCms({ ...cms, about: { ...cms.about, summary: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Female Aalimah Section Title</label>
                <input className="input" value={cms.about.femaleFacilityTitle} onChange={(e) => setCms({ ...cms, about: { ...cms.about, femaleFacilityTitle: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Female Aalimah Section Description</label>
                <textarea className="input" rows={2} value={cms.about.femaleFacilityDesc} onChange={(e) => setCms({ ...cms, about: { ...cms.about, femaleFacilityDesc: e.target.value } })} />
              </div>
            </div>
          </div>
        )}

        {/* 5. CONTACT US EDITOR */}
        {activeTab.type === "contact" && (
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Edit Contact Us &amp; Academy Info</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>WhatsApp Digits (with country code, no +)</label>
                <input className="input" value={cms.academy.whatsapp} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, whatsapp: e.target.value.replace(/\D/g, "") } })} />
              </div>
              <div className="form-group">
                <label>Display Phone Number</label>
                <input className="input" value={cms.academy.phoneDisplay} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, phoneDisplay: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Contact Email</label>
                <input className="input" value={cms.academy.email} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, email: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Academy Address</label>
                <textarea className="input" rows={2} value={cms.academy.address} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, address: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Top Header Announcement Text</label>
                <input className="input" value={cms.academy.announcement} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, announcement: e.target.value } })} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

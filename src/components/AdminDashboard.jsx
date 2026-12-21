"use client";

import { useState } from "react";

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

async function ghJsonFetch(url, token, method = "GET", bodyObj = null) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28"
    },
    body: bodyObj ? JSON.stringify(bodyObj) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `GitHub API error (${res.status})`);
  }
  return json;
}

function createGitBlobWithProgress(repo, token, base64Content, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.github.com/repos/${repo}/git/blobs`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Accept", "application/vnd.github+json");
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.setRequestHeader("X-GitHub-Api-Version", "2022-11-28");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(ev.loaded / ev.total);
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data.sha);
        } catch {
          reject(new Error("Invalid response from storage"));
        }
      } else {
        reject(new Error(`Chunk upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error("Network interrupted during chunk upload"));
    xhr.send(JSON.stringify({ content: base64Content, encoding: "base64" }));
  });
}

async function uploadMediaSmart(file, onProgress) {
  const MAX_DIRECT_BYTES = 1000 * 1024 * 1024; // 1000 MB
  if (file.size > MAX_DIRECT_BYTES) {
    throw new Error("File is larger than 1000 MB. Please compress it or paste an Unlisted YouTube link.");
  }

  // 1. Fast <1s server upload for files <= 3.5 MB
  if (file.size <= 3.5 * 1024 * 1024) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const text = await res.text();
    let json = {};
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`Upload failed (${res.status}). Please try again.`);
    }
    if (!res.ok || !json.url) {
      throw new Error(json.error || `Upload failed (${res.status})`);
    }
    return json.url;
  }

  const cfgRes = await fetch("/api/admin/upload-config");
  const cfg = await cfgRes.json().catch(() => ({}));
  if (!cfgRes.ok || !cfg.repo || !cfg.token) {
    throw new Error(cfg.error || "Admin session expired. Please refresh and login again.");
  }

  const safeName = (file.name || "video.mp4").replace(/[^a-zA-Z0-9._-]/g, "-");

  // 2. Single direct browser-to-GitHub upload for 3.5 MB - 45 MB
  if (file.size <= 45 * 1024 * 1024) {
    const filename = `uploads/${Date.now()}-${safeName}`;
    const base64Content = await readFileAsBase64(file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", `https://api.github.com/repos/${cfg.repo}/contents/${filename}`);
      xhr.setRequestHeader("Authorization", `Bearer ${cfg.token}`);
      xhr.setRequestHeader("Accept", "application/vnd.github+json");
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.setRequestHeader("X-GitHub-Api-Version", "2022-11-28");

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && onProgress) {
          onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const publicUrl =
            file.size <= 18 * 1024 * 1024
              ? `https://cdn.jsdelivr.net/gh/${cfg.repo}@main/${filename}`
              : `https://raw.githubusercontent.com/${cfg.repo}/main/${filename}`;
          resolve(publicUrl);
        } else {
          reject(new Error(`Direct upload failed (${xhr.status}). Please try again.`));
        }
      };

      xhr.onerror = () => reject(new Error("Network connection interrupted during upload."));
      xhr.send(JSON.stringify({ message: `Upload ${safeName}`, content: base64Content }));
    });
  }

  // 3. Zero-lag Chunked Parallel Upload for 45 MB - 1000 MB (10 MB slices, never loads full file into RAM)
  const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB per slice
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  const uploadId = `vid_${Date.now()}`;
  const chunkProgress = new Array(totalChunks).fill(0);
  const blobShas = new Array(totalChunks);
  const chunkFiles = new Array(totalChunks);

  const reportOverall = () => {
    if (!onProgress) return;
    const sum = chunkProgress.reduce((a, b) => a + b, 0);
    onProgress(Math.min(96, Math.round((sum / totalChunks) * 96)));
  };

  let nextIdx = 0;
  const CONCURRENCY = 3;
  const worker = async () => {
    while (true) {
      const idx = nextIdx++;
      if (idx >= totalChunks) break;
      const start = idx * CHUNK_SIZE;
      const end = Math.min(file.size, start + CHUNK_SIZE);
      const slice = file.slice(start, end);
      const b64 = await readFileAsBase64(slice);
      const sha = await createGitBlobWithProgress(cfg.repo, cfg.token, b64, (frac) => {
        chunkProgress[idx] = frac;
        reportOverall();
      });
      chunkProgress[idx] = 1;
      blobShas[idx] = sha;
      chunkFiles[idx] = `part-${String(idx).padStart(4, "0")}.bin`;
      reportOverall();
    }
  };

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, totalChunks) }, () => worker()));

  const manifest = {
    id: uploadId,
    name: safeName,
    totalSize: file.size,
    chunkSize: CHUNK_SIZE,
    chunkCount: totalChunks,
    mimeType: file.type || "video/mp4",
    files: chunkFiles
  };
  const manifestSha = await createGitBlobWithProgress(
    cfg.repo,
    cfg.token,
    btoa(unescape(encodeURIComponent(JSON.stringify(manifest))))
  );

  const refData = await ghJsonFetch(`https://api.github.com/repos/${cfg.repo}/git/ref/heads/main`, cfg.token);
  const baseCommitSha = refData.object.sha;
  const commitData = await ghJsonFetch(`https://api.github.com/repos/${cfg.repo}/git/commits/${baseCommitSha}`, cfg.token);

  const treeItems = [
    { path: `chunks/${uploadId}/manifest.json`, mode: "100644", type: "blob", sha: manifestSha },
    ...chunkFiles.map((fname, idx) => ({
      path: `chunks/${uploadId}/${fname}`,
      mode: "100644",
      type: "blob",
      sha: blobShas[idx]
    }))
  ];

  const newTree = await ghJsonFetch(`https://api.github.com/repos/${cfg.repo}/git/trees`, cfg.token, "POST", {
    base_tree: commitData.tree.sha,
    tree: treeItems
  });

  const newCommit = await ghJsonFetch(`https://api.github.com/repos/${cfg.repo}/git/commits`, cfg.token, "POST", {
    message: `Upload ${safeName} (${Math.round(file.size / (1024 * 1024))} MB)`,
    tree: newTree.sha,
    parents: [baseCommitSha]
  });

  await ghJsonFetch(`https://api.github.com/repos/${cfg.repo}/git/refs/heads/main`, cfg.token, "PATCH", {
    sha: newCommit.sha
  });

  if (onProgress) onProgress(100);
  return `/api/video/stream?id=${uploadId}`;
}

function ImageUploadField({ label, value, onChange, helpText }) {
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const url = await uploadMediaSmart(file);
      onChange(url);
      setStatusMsg("✅ Image Uploaded!");
    } catch (err) {
      setStatusMsg(`❌ ${err?.message || "Upload failed"}`);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="form-group full">
      <label>{label}</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        {value && (
          <img
            src={value}
            alt={label}
            style={{ width: 88, height: 48, objectFit: "cover", borderRadius: 8, border: "1px solid var(--border-gold)" }}
          />
        )}
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          value={value || ""}
          placeholder="/assets/..."
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="btn-outline" style={{ padding: "10px 14px", fontSize: "0.82rem", cursor: "pointer", whiteSpace: "nowrap" }}>
          {uploading ? "Uploading..." : "📤 Upload Image"}
          <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} disabled={uploading} />
        </label>
        {value && (
          <button
            type="button"
            className="btn-outline"
            style={{ padding: "10px 12px", fontSize: "0.78rem" }}
            onClick={() => onChange("")}
          >
            Clear
          </button>
        )}
      </div>
      {statusMsg && (
        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: statusMsg.startsWith("✅") ? "#6ee7b7" : "#fca5a5", marginTop: 4 }}>
          {statusMsg}
        </span>
      )}
      {helpText && <span style={{ fontSize: "0.74rem", color: "var(--soft)" }}>{helpText}</span>}
    </div>
  );
}

function VideoUploadField({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setStatusMsg("");
    try {
      const url = await uploadMediaSmart(file, (pct) => setProgress(pct));
      onChange(url);
      setStatusMsg("✅ Video Uploaded & Saved Live!");
    } catch (err) {
      setStatusMsg(`❌ ${err?.message || "Video upload failed"}`);
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = "";
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 180 }}
          placeholder="Uploaded video URL (or click Upload Video)"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="btn-gold" style={{ padding: "10px 16px", fontSize: "0.82rem", cursor: "pointer", whiteSpace: "nowrap" }}>
          {uploading ? (progress > 0 ? `Uploading ${progress}%...` : "Uploading Video...") : "📤 Upload Video (Up to 1000 MB)"}
          <input type="file" accept="video/*" style={{ display: "none" }} onChange={handleFile} disabled={uploading} />
        </label>
      </div>
      {statusMsg && (
        <span
          style={{
            fontSize: "0.8rem",
            fontWeight: 700,
            color: statusMsg.startsWith("✅") ? "#6ee7b7" : "#fca5a5"
          }}
        >
          {statusMsg}
        </span>
      )}
    </div>
  );
}

export default function AdminDashboard({ initialAuthed, initialData, initialStudents = [] }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [cms, setCms] = useState(initialData);
  const [students, setStudents] = useState(initialStudents);
  const [grantCourseMap, setGrantCourseMap] = useState({});
  const [activeTab, setActiveTab] = useState({ type: "course", index: 0 });
  const [openGroups, setOpenGroups] = useState({
    hero: false,
    courses: true,
    plans: false,
    reviews: false,
    payments: true,
    students: true,
    about: false,
    contact: false
  });
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [refreshingPayments, setRefreshingPayments] = useState(false);

  const toggleGroup = (g) => setOpenGroups((prev) => ({ ...prev, [g]: !prev[g] }));

  const formatPaymentDate = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    } catch {
      return iso;
    }
  };

  const allPayments = (students || [])
    .flatMap((stu) =>
      (stu.purchasedCourses || []).map((pc) => {
        const courseObj = (cms.courses || []).find((c) => c.slug === pc.slug);
        const amountDigits = Number(String(pc.pricePaid || "0").replace(/[^0-9]/g, "")) || 0;
        return {
          studentId: stu.id,
          studentName: stu.name,
          studentEmail: stu.email,
          studentPhone: stu.phone,
          studentCity: stu.city || "India",
          courseSlug: pc.slug,
          courseTitle: courseObj?.title || pc.slug,
          planName: pc.planName || "Standard Plan",
          pricePaid: pc.pricePaid || "₹1,499",
          amountDigits,
          paymentRef: pc.paymentRef || "—",
          screenshotUrl: pc.screenshotUrl || "",
          enrolledAt: pc.enrolledAt || stu.createdAt
        };
      })
    )
    .sort((a, b) => new Date(b.enrolledAt || 0) - new Date(a.enrolledAt || 0));

  const totalRevenueInr = allPayments.reduce((sum, p) => sum + p.amountDigits, 0);

  const refreshStudentsDb = async () => {
    setRefreshingPayments(true);
    try {
      const res = await fetch("/api/admin/students", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setStudents(json.students || []);
      }
    } finally {
      setRefreshingPayments(false);
    }
  };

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
        const [dataRes, stuRes] = await Promise.all([
          fetch("/api/admin/content", { cache: "no-store" }),
          fetch("/api/admin/students", { cache: "no-store" })
        ]);
        if (dataRes.ok) setCms(await dataRes.json());
        if (stuRes.ok) {
          const sj = await stuRes.json();
          setStudents(sj.students || []);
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
        setSaveStatus("✅ Saved & Live on All Pages (<1s)!");
        setTimeout(() => setSaveStatus(""), 4500);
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

  const updateCourse = (idx, patch) => {
    setCms((prev) => {
      const nextCourses = [...prev.courses];
      nextCourses[idx] = { ...nextCourses[idx], ...patch };
      return { ...prev, courses: nextCourses };
    });
  };

  const addCourse = () => {
    const newIndex = cms.courses.length;
    const newCourse = {
      slug: `new-course-${Date.now().toString().slice(-4)}`,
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
    setCms((prev) => ({ ...prev, courses: prev.courses.filter((_, i) => i !== idx) }));
    setActiveTab({ type: "course", index: 0 });
  };

  const updatePlan = (idx, patch) => {
    setCms((prev) => {
      const next = [...prev.plans];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, plans: next };
    });
  };

  const addPlan = () => {
    const newIdx = cms.plans.length;
    setCms((prev) => ({
      ...prev,
      plans: [
        ...prev.plans,
        {
          slug: `plan-${Date.now().toString().slice(-4)}`,
          name: "New Custom Plan",
          badge: "Custom Plan",
          popular: false,
          inr: "₹1,800",
          usd: "$55",
          period: "per month",
          summary: "Personalized 1-on-1 online classes.",
          includedCourses: ["Quran Reading (Nazra)"],
          highlights: ["3 Days Free Trial", "Zoom / Google Meet"]
        }
      ]
    }));
    setOpenGroups((prev) => ({ ...prev, plans: true }));
    setActiveTab({ type: "plan", index: newIdx });
  };

  const updateReview = (idx, patch) => {
    setCms((prev) => {
      const next = [...prev.reviews];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, reviews: next };
    });
  };

  const addReview = () => {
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
    setCms((prev) => ({ ...prev, reviews: prev.reviews.filter((_, i) => i !== idx) }));
  };

  const handleStudentAction = async (studentId, action, courseSlug = null) => {
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, action, courseSlug })
    });
    const json = await res.json();
    if (res.ok && json.students) {
      setStudents(json.students);
    }
  };

  if (!authed) {
    return (
      <div className="admin-login-wrap">
        <div className="card admin-login-card">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <div className="brand-logo"><img src={cms.academy.logoUrl || "/assets/logo.jpg"} alt="Logo" /></div>
            <div>
              <h1 style={{ fontSize: "1.25rem", margin: 0 }}>Academy Admin Panel</h1>
              <span style={{ fontSize: "0.78rem", color: "var(--gold-light)" }}>{cms.academy.shortName}</span>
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
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-logo" style={{ width: 34, height: 34 }}>
            <img src={cms.academy.logoUrl || "/assets/logo.jpg"} alt="Logo" />
          </div>
          <div>
            <strong style={{ display: "block", fontSize: "0.9rem" }}>Admin Panel</strong>
            <span style={{ fontSize: "0.7rem", color: "var(--gold-light)" }}>All-Pages Live CMS</span>
          </div>
        </div>

        {/* 1. Hero & Banner */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("hero")}>
            <span>🏠 Hero, Banner &amp; Logo</span>
            <span>{openGroups.hero ? "▾" : "▸"}</span>
          </button>
          {openGroups.hero && (
            <div className="admin-drop-list">
              <button type="button" className={`admin-nav-item ${activeTab.type === "hero" ? "active" : ""}`} onClick={() => setActiveTab({ type: "hero", index: 0 })}>
                Edit Hero, Logo &amp; Banner
              </button>
            </div>
          )}
        </div>

        {/* 2. Courses */}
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
              <button type="button" className="admin-add-btn" onClick={addCourse}>+ Add New Course</button>
            </div>
          )}
        </div>

        {/* 3. Pricing Plans */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("plans")}>
            <span>💎 Pricing Plans ({cms.plans.length})</span>
            <span>{openGroups.plans ? "▾" : "▸"}</span>
          </button>
          {openGroups.plans && (
            <div className="admin-drop-list">
              {cms.plans.map((p, idx) => (
                <button
                  key={p.slug + idx}
                  type="button"
                  className={`admin-nav-item ${activeTab.type === "plan" && activeTab.index === idx ? "active" : ""}`}
                  onClick={() => setActiveTab({ type: "plan", index: idx })}
                >
                  {p.name} ({p.inr})
                </button>
              ))}
              <button type="button" className="admin-add-btn" onClick={addPlan}>+ Add New Plan</button>
            </div>
          )}
        </div>

        {/* 4. Reviews */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("reviews")}>
            <span>⭐ Reviews ({cms.reviews.length})</span>
            <span>{openGroups.reviews ? "▾" : "▸"}</span>
          </button>
          {openGroups.reviews && (
            <div className="admin-drop-list">
              <button type="button" className={`admin-nav-item ${activeTab.type === "reviews" ? "active" : ""}`} onClick={() => setActiveTab({ type: "reviews", index: 0 })}>
                Manage All Reviews
              </button>
              <button type="button" className="admin-add-btn" onClick={addReview}>+ Add New Review</button>
            </div>
          )}
        </div>

        {/* 5. Payments & Receipts */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("payments")}>
            <span>💳 Payments ({allPayments.length})</span>
            <span>{openGroups.payments ? "▾" : "▸"}</span>
          </button>
          {openGroups.payments && (
            <div className="admin-drop-list">
              <button
                type="button"
                className={`admin-nav-item ${activeTab.type === "payments" ? "active" : ""}`}
                onClick={() => setActiveTab({ type: "payments", index: 0 })}
              >
                All Payments, UTR &amp; Receipts
              </button>
            </div>
          )}
        </div>

        {/* 6. Students & Enrollments Database */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("students")}>
            <span>👥 Students DB ({students.length})</span>
            <span>{openGroups.students ? "▾" : "▸"}</span>
          </button>
          {openGroups.students && (
            <div className="admin-drop-list">
              <button type="button" className={`admin-nav-item ${activeTab.type === "students" ? "active" : ""}`} onClick={() => setActiveTab({ type: "students", index: 0 })}>
                All Registered Students &amp; Purchases
              </button>
            </div>
          )}
        </div>

        {/* 5. About Us */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("about")}>
            <span>🕌 About Us</span>
            <span>{openGroups.about ? "▾" : "▸"}</span>
          </button>
          {openGroups.about && (
            <div className="admin-drop-list">
              <button type="button" className={`admin-nav-item ${activeTab.type === "about" ? "active" : ""}`} onClick={() => setActiveTab({ type: "about", index: 0 })}>
                Edit About, Photo &amp; Teachers
              </button>
            </div>
          )}
        </div>

        {/* 6. Contact Us & Footer */}
        <div className="admin-drop-group">
          <button type="button" className="admin-drop-btn" onClick={() => toggleGroup("contact")}>
            <span>📞 Contact &amp; Footer</span>
            <span>{openGroups.contact ? "▾" : "▸"}</span>
          </button>
          {openGroups.contact && (
            <div className="admin-drop-list">
              <button type="button" className={`admin-nav-item ${activeTab.type === "contact" ? "active" : ""}`} onClick={() => setActiveTab({ type: "contact", index: 0 })}>
                Edit Phone, Email &amp; Footer
              </button>
            </div>
          )}
        </div>
      </aside>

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
            <button type="button" className="btn-outline" style={{ padding: "8px 14px", fontSize: "0.8rem" }} onClick={handleReset}>↺ Reset</button>
            <button type="button" className="btn-outline" style={{ padding: "8px 14px", fontSize: "0.8rem", borderColor: "#f87171", color: "#fca5a5" }} onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* HERO, LOGO & BANNER EDITOR */}
        {activeTab.type === "hero" && (
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Edit Hero, Logo &amp; Banner</h2>
            <div className="form-grid">
              <ImageUploadField
                label="Website Logo (Header & Footer)"
                value={cms.academy.logoUrl}
                onChange={(url) => setCms({ ...cms, academy: { ...cms.academy, logoUrl: url || "/assets/logo.jpg" } })}
              />
              <ImageUploadField
                label="Custom Hero Banner Image (Optional — leave empty to keep animated Qari & Child scene)"
                value={cms.hero.bannerImage}
                onChange={(url) => setCms({ ...cms, hero: { ...cms.hero, bannerImage: url } })}
                helpText="Upload any banner image directly or click Clear to restore the animated Qari scene."
              />
              <div className="form-group">
                <label>Brand Title (Header)</label>
                <input className="input" value={cms.academy.shortName} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, shortName: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Brand Subtitle</label>
                <input className="input" value={cms.academy.academyName} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, academyName: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Hero Headline Part 1</label>
                <input className="input" value={cms.hero.titleMain} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, titleMain: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Hero Highlighted Part (Gold)</label>
                <input className="input" value={cms.hero.titleHighlight} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, titleHighlight: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Hero Urdu Tagline</label>
                <input className="input arabic-text" value={cms.hero.urduTagline} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, urduTagline: e.target.value } })} />
              </div>
              <div className="form-group full">
                <label>Hero Subtitle</label>
                <textarea className="input" rows={2} value={cms.hero.subtitle} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, subtitle: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Hero Chip 1</label>
                <input className="input" value={cms.hero.chip1} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, chip1: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Hero Chip 2</label>
                <input className="input" value={cms.hero.chip2} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, chip2: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Hero Chip 3</label>
                <input className="input" value={cms.hero.chip3} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, chip3: e.target.value } })} />
              </div>
            </div>
          </div>
        )}

        {/* COURSE EDITOR */}
        {activeCourse && (
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2>Edit Course: {activeCourse.title}</h2>
              <button type="button" className="btn-outline" style={{ padding: "6px 12px", borderColor: "#ef4444", color: "#fca5a5", fontSize: "0.8rem" }} onClick={() => deleteCourse(activeTab.index)}>
                🗑 Delete Course
              </button>
            </div>

            <div className="form-grid">
              <ImageUploadField
                label="Course Image / Banner (Shown on Cards & Detail Page)"
                value={activeCourse.image || `/assets/courses/${activeCourse.slug}.jpg`}
                onChange={(url) => updateCourse(activeTab.index, { image: url })}
              />
              <div className="form-group">
                <label>Course Title</label>
                <input className="input" value={activeCourse.title} onChange={(e) => updateCourse(activeTab.index, { title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>URL Slug</label>
                <input className="input" value={activeCourse.slug} onChange={(e) => updateCourse(activeTab.index, { slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} />
              </div>
              <div className="form-group">
                <label>Urdu Title</label>
                <input className="input arabic-text" value={activeCourse.urdu} onChange={(e) => updateCourse(activeTab.index, { urdu: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Starting Price Badge</label>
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
              <div className="form-group">
                <label>Format</label>
                <input className="input" value={activeCourse.format} onChange={(e) => updateCourse(activeTab.index, { format: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Tutors</label>
                <input className="input" value={activeCourse.tutors} onChange={(e) => updateCourse(activeTab.index, { tutors: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Short Tagline</label>
                <input className="input" value={activeCourse.tagline} onChange={(e) => updateCourse(activeTab.index, { tagline: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Full Course Description / Overview</label>
                <textarea className="input" rows={3} value={activeCourse.overview} onChange={(e) => updateCourse(activeTab.index, { overview: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>Key Learning Outcomes (one per line)</label>
                <textarea
                  className="input"
                  rows={4}
                  value={(activeCourse.outcomes || []).join("\n")}
                  onChange={(e) => updateCourse(activeTab.index, { outcomes: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })}
                />
              </div>
            </div>

            {/* HIGHLIGHTED COURSE VIDEOS SECTION (AT TOP FOR EASY ACCESS) */}
            <div
              style={{
                marginTop: 22,
                marginBottom: 22,
                padding: 18,
                borderRadius: 16,
                background: "rgba(16, 185, 129, 0.08)",
                border: "2px solid #c9a24d"
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontSize: "1.15rem", color: "#e7cf8b", marginBottom: 4 }}>
                    🎬 Upload &amp; Manage Course Videos (Step-by-Step)
                  </h3>
                  <p style={{ fontSize: "0.82rem", color: "#cbd5e1", lineHeight: 1.5 }}>
                    <strong>Step 1:</strong> Click <strong>+ Add Video Lesson</strong> &nbsp;•&nbsp;
                    <strong>Step 2:</strong> Paste an <strong>Unlisted YouTube Link</strong> OR click <strong>📤 Upload Video (Up to 1000 MB)</strong> &nbsp;•&nbsp;
                    <strong>Step 3:</strong> Uploaded videos auto-save &amp; appear in Students&apos; <strong>My Courses</strong>!
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-gold"
                  style={{ padding: "10px 18px", fontSize: "0.84rem" }}
                  onClick={() =>
                    updateCourse(activeTab.index, {
                      videos: [
                        ...(activeCourse.videos || []),
                        { id: `vid_${Date.now()}`, title: `Lesson ${(activeCourse.videos || []).length + 1}: New Video`, duration: "15 mins", description: "", youtubeUrl: "", videoUrl: "" }
                      ]
                    })
                  }
                >
                  + Add Video Lesson
                </button>
              </div>

              {(activeCourse.videos || []).length === 0 ? (
                <div style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(0,0,0,0.22)", border: "1px dashed rgba(231,207,139,0.45)", fontSize: "0.85rem", color: "#e7cf8b" }}>
                  No video lessons added yet for <strong>{activeCourse.title}</strong>. Click <strong>+ Add Video Lesson</strong> on the right to upload your first video!
                </div>
              ) : (
                (activeCourse.videos || []).map((vid, vIdx) => (
                  <div key={vid.id || vIdx} className="syllabus-item" style={{ marginBottom: 12, borderColor: "rgba(231,207,139,0.35)" }}>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Lesson Title</label>
                        <input
                          className="input"
                          value={vid.title}
                          onChange={(e) => {
                            const next = [...(activeCourse.videos || [])];
                            next[vIdx] = { ...vid, title: e.target.value };
                            updateCourse(activeTab.index, { videos: next });
                          }}
                        />
                      </div>
                      <div className="form-group">
                        <label>Duration (e.g. 18 mins)</label>
                        <div style={{ display: "flex", gap: 8 }}>
                          <input
                            className="input"
                            value={vid.duration || ""}
                            onChange={(e) => {
                              const next = [...(activeCourse.videos || [])];
                              next[vIdx] = { ...vid, duration: e.target.value };
                              updateCourse(activeTab.index, { videos: next });
                            }}
                          />
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ padding: "8px 12px", borderColor: "#ef4444", color: "#fca5a5" }}
                            onClick={() => updateCourse(activeTab.index, { videos: activeCourse.videos.filter((_, i) => i !== vIdx) })}
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                      <div className="form-group full">
                        <label>Option 1: Paste Unlisted YouTube Video Link (Recommended for fast playback)</label>
                        <input
                          className="input"
                          placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                          value={vid.youtubeUrl || ""}
                          onChange={(e) => {
                            const next = [...(activeCourse.videos || [])];
                            next[vIdx] = { ...vid, youtubeUrl: e.target.value };
                            updateCourse(activeTab.index, { videos: next });
                          }}
                        />
                      </div>
                      <div className="form-group full">
                        <label>Option 2: Direct Video File Upload (MP4 / WebM — Up to 1000 MB)</label>
                        <VideoUploadField
                          value={vid.videoUrl || ""}
                          onChange={(url) => {
                            const nextVideos = [...(activeCourse.videos || [])];
                            nextVideos[vIdx] = { ...vid, videoUrl: url };
                            const nextCourses = [...cms.courses];
                            nextCourses[activeTab.index] = { ...nextCourses[activeTab.index], videos: nextVideos };
                            const nextCms = { ...cms, courses: nextCourses };
                            setCms(nextCms);
                            handleSave(nextCms);
                          }}
                        />
                      </div>
                      <div className="form-group full">
                        <label>What Students Learn in This Video (Lesson Notes)</label>
                        <input
                          className="input"
                          placeholder="e.g., Makharij of Huroof Halqiyyah & practice exercises"
                          value={vid.description || ""}
                          onChange={(e) => {
                            const next = [...(activeCourse.videos || [])];
                            next[vIdx] = { ...vid, description: e.target.value };
                            updateCourse(activeTab.index, { videos: next });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, marginBottom: 10 }}>
              <h3 style={{ fontSize: "1.05rem", color: "var(--gold-light)" }}>Syllabus Modules</h3>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                onClick={() => updateCourse(activeTab.index, { syllabus: [...(activeCourse.syllabus || []), { title: "New Module", desc: "Module description" }] })}
              >
                + Add Module
              </button>
            </div>
            {(activeCourse.syllabus || []).map((mod, mIdx) => (
              <div key={mIdx} className="syllabus-item" style={{ marginBottom: 10 }}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Module Title</label>
                    <input
                      className="input"
                      value={mod.title}
                      onChange={(e) => {
                        const next = [...activeCourse.syllabus];
                        next[mIdx] = { ...mod, title: e.target.value };
                        updateCourse(activeTab.index, { syllabus: next });
                      }}
                    />
                  </div>
                  <div className="form-group" style={{ justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: "9px", borderColor: "#ef4444", color: "#fca5a5" }}
                      onClick={() => updateCourse(activeTab.index, { syllabus: activeCourse.syllabus.filter((_, i) => i !== mIdx) })}
                    >
                      🗑 Remove Module
                    </button>
                  </div>
                  <div className="form-group full">
                    <label>Module Description</label>
                    <input
                      className="input"
                      value={mod.desc}
                      onChange={(e) => {
                        const next = [...activeCourse.syllabus];
                        next[mIdx] = { ...mod, desc: e.target.value };
                        updateCourse(activeTab.index, { syllabus: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, marginBottom: 10 }}>
              <h3 style={{ fontSize: "1.05rem", color: "var(--gold-light)" }}>Course Fee Tiers</h3>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                onClick={() => updateCourse(activeTab.index, { pricingTiers: [...(activeCourse.pricingTiers || []), { name: "New Tier", inr: "₹1,499", usd: "$45", desc: "Weekly classes", popular: false }] })}
              >
                + Add Tier
              </button>
            </div>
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

        {/* PRICING PLAN EDITOR */}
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

        {/* REVIEWS EDITOR */}
        {activeTab.type === "reviews" && (
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2>Manage Scrolling Reviews ({cms.reviews.length})</h2>
              <button type="button" className="btn-gold" style={{ padding: "8px 16px", fontSize: "0.84rem" }} onClick={addReview}>+ Add Review</button>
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
                      <button type="button" className="btn-outline" style={{ padding: "10px", borderColor: "#ef4444", color: "#fca5a5" }} onClick={() => deleteReview(idx)}>🗑 Remove Review</button>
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

        {/* PAYMENTS & RECEIPTS FULL DETAILS */}
        {activeTab.type === "payments" && (
          <div className="card">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div>
                <h2 style={{ marginBottom: 4 }}>💳 Student Payments &amp; Receipts ({allPayments.length})</h2>
                <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                  Complete payment records with amount paid, plan, date &amp; time, UTR number, and uploaded payment screenshots.
                </p>
              </div>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: "8px 14px", fontSize: "0.82rem" }}
                onClick={refreshStudentsDb}
                disabled={refreshingPayments}
              >
                {refreshingPayments ? "Refreshing..." : "↻ Refresh Payments"}
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 18 }}>
              <div className="syllabus-item" style={{ borderColor: "rgba(231, 207, 139, 0.4)" }}>
                <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Total Payments</span>
                <strong style={{ fontSize: "1.35rem", color: "#e7cf8b", display: "block", marginTop: 4 }}>{allPayments.length} Verified</strong>
              </div>
              <div className="syllabus-item" style={{ borderColor: "rgba(110, 231, 183, 0.4)" }}>
                <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Total Amount Received</span>
                <strong style={{ fontSize: "1.35rem", color: "#6ee7b7", display: "block", marginTop: 4 }}>₹{totalRevenueInr.toLocaleString("en-IN")}</strong>
              </div>
              <div className="syllabus-item">
                <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", fontWeight: 700 }}>Registered Students</span>
                <strong style={{ fontSize: "1.35rem", color: "#ffffff", display: "block", marginTop: 4 }}>{students.length} Students</strong>
              </div>
            </div>

            {allPayments.length === 0 ? (
              <p style={{ color: "var(--soft)" }}>
                No payments submitted yet. Whenever a student pays via QR / UPI and submits UTR + screenshot, full payment details will appear here immediately.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {allPayments.map((pay, idx) => (
                  <div key={`${pay.studentId}-${pay.courseSlug}-${idx}`} className="syllabus-item" style={{ borderColor: "rgba(231, 207, 139, 0.3)" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                      <div style={{ flex: 1, minWidth: 230 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 6 }}>
                          <strong style={{ fontSize: "1.05rem", color: "#ffffff" }}>{pay.studentName}</strong>
                          <span className="city-pill" style={{ padding: "3px 10px", fontSize: "0.76rem", background: "rgba(16,185,129,0.18)", color: "#6ee7b7", borderColor: "rgba(110,231,183,0.4)" }}>
                            ✅ Paid: {pay.pricePaid}
                          </span>
                          <span className="city-pill" style={{ padding: "3px 10px", fontSize: "0.74rem", color: "#e7cf8b" }}>
                            {pay.courseTitle} • {pay.planName}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.82rem", color: "var(--muted)", display: "flex", flexWrap: "wrap", gap: "6px 16px", marginBottom: 6 }}>
                          <span>✉️ {pay.studentEmail}</span>
                          <span>📞 {pay.studentPhone}</span>
                          <span>📍 {pay.studentCity}</span>
                        </div>
                        <div style={{ fontSize: "0.82rem", color: "#cbd5e1", display: "flex", flexWrap: "wrap", gap: "6px 16px" }}>
                          <span>🧾 <strong style={{ color: "#e7cf8b" }}>UTR / Ref:</strong> {pay.paymentRef}</span>
                          <span>📅 <strong style={{ color: "#e7cf8b" }}>Payment Date:</strong> {formatPaymentDate(pay.enrolledAt)}</span>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {pay.screenshotUrl ? (
                          <a
                            href={pay.screenshotUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 10, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(110,231,183,0.45)", color: "#6ee7b7", fontSize: "0.78rem", fontWeight: 700 }}
                          >
                            <img
                              src={pay.screenshotUrl}
                              alt={`Receipt for ${pay.studentName}`}
                              style={{ width: 38, height: 38, objectFit: "cover", borderRadius: 6 }}
                            />
                            <span>View Receipt ↗</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: "0.76rem", color: "var(--soft)" }}>No screenshot</span>
                        )}
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: "7px 10px", fontSize: "0.74rem", borderColor: "#ef4444", color: "#fca5a5" }}
                          onClick={() => handleStudentAction(pay.studentId, "revoke", pay.courseSlug)}
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STUDENTS & ENROLLMENTS DATABASE VIEWER */}
        {activeTab.type === "students" && (
          <div className="card">
            <h2 style={{ marginBottom: 6 }}>👥 Registered Students &amp; Enrollments ({students.length})</h2>
            <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginBottom: 16 }}>
              Every student who signs up (Name, Phone, Email, City) and their purchased courses are stored here. You can also manually grant or revoke course access.
            </p>
            {students.length === 0 ? (
              <p style={{ color: "var(--soft)" }}>No students registered yet. Students appear here automatically as soon as they sign up on /login.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {students.map((stu) => {
                  const selectedGrant = grantCourseMap[stu.id] || cms.courses[0]?.slug || "noorani-qaida";
                  return (
                    <div key={stu.id} className="syllabus-item">
                      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                        <div>
                          <strong style={{ fontSize: "1rem" }}>{stu.name}</strong>
                          <span style={{ display: "block", fontSize: "0.82rem", color: "var(--muted)" }}>
                            ✉️ {stu.email} • 📞 {stu.phone} • 📍 {stu.city}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: "6px 10px", fontSize: "0.75rem", borderColor: "#ef4444", color: "#fca5a5" }}
                          onClick={() => handleStudentAction(stu.id, "delete")}
                        >
                          Delete Student
                        </button>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
                        {(stu.purchasedCourses || []).length === 0 ? (
                          <span style={{ fontSize: "0.78rem", color: "var(--soft)" }}>No courses purchased yet.</span>
                        ) : (
                          stu.purchasedCourses.map((pc) => (
                            <div
                              key={pc.slug}
                              style={{
                                padding: "8px 12px",
                                borderRadius: 10,
                                background: "rgba(255,255,255,0.04)",
                                border: "1px solid rgba(231,207,139,0.28)",
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                                fontSize: "0.78rem"
                              }}
                            >
                              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 12px" }}>
                                <strong style={{ color: "#6ee7b7" }}>✅ {pc.slug}</strong>
                                <span style={{ color: "#e7cf8b", fontWeight: 700 }}>Paid: {pc.pricePaid} ({pc.planName || "Standard"})</span>
                                {pc.paymentRef && <span>UTR: <strong>{pc.paymentRef}</strong></span>}
                                {pc.enrolledAt && <span style={{ color: "var(--muted)" }}>Date: {formatPaymentDate(pc.enrolledAt)}</span>}
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                {pc.screenshotUrl && (
                                  <a
                                    href={pc.screenshotUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: "#6ee7b7", textDecoration: "underline", fontWeight: 700 }}
                                  >
                                    🧾 View Screenshot ↗
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleStudentAction(stu.id, "revoke", pc.slug)}
                                  style={{ background: "transparent", border: "none", color: "#fca5a5", cursor: "pointer", fontWeight: 800 }}
                                  title="Revoke access"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        <select
                          className="input"
                          style={{ flex: 1, minWidth: 180, padding: "7px 10px", fontSize: "0.82rem" }}
                          value={selectedGrant}
                          onChange={(e) => setGrantCourseMap((m) => ({ ...m, [stu.id]: e.target.value }))}
                        >
                          {cms.courses.map((c) => (
                            <option key={c.slug} value={c.slug}>{c.title}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn-gold"
                          style={{ padding: "7px 14px", fontSize: "0.8rem" }}
                          onClick={() => handleStudentAction(stu.id, "grant", selectedGrant)}
                        >
                          + Grant Course Access
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ABOUT US EDITOR */}
        {activeTab.type === "about" && (
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Edit About Us &amp; Teacher Info</h2>
            <div className="form-grid">
              <ImageUploadField
                label="Founder / Teacher Photo"
                value={cms.about.founderPhoto}
                onChange={(url) => setCms({ ...cms, about: { ...cms.about, founderPhoto: url || "/assets/maulana-usman-qasmi.jpg" } })}
              />
              <div className="form-group">
                <label>About Page Main Title</label>
                <input className="input" value={cms.about.pageTitle} onChange={(e) => setCms({ ...cms, about: { ...cms.about, pageTitle: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Founder / Principal Name</label>
                <input className="input" value={cms.about.founderName} onChange={(e) => setCms({ ...cms, about: { ...cms.about, founderName: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Founder Credentials / Title</label>
                <input className="input" value={cms.about.founderTitle} onChange={(e) => setCms({ ...cms, about: { ...cms.about, founderTitle: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Founder Urdu Line</label>
                <input className="input arabic-text" value={cms.about.founderUrdu} onChange={(e) => setCms({ ...cms, about: { ...cms.about, founderUrdu: e.target.value } })} />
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

        {/* CONTACT & FOOTER EDITOR */}
        {activeTab.type === "contact" && (
          <div className="card">
            <h2 style={{ marginBottom: 16 }}>Edit Contact Us, Announcement &amp; Footer</h2>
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
              <div className="form-group">
                <label>Footer CTA Title</label>
                <input className="input" value={cms.academy.footerCtaTitle} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, footerCtaTitle: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Footer CTA Subtitle</label>
                <input className="input" value={cms.academy.footerCtaSubtitle} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, footerCtaSubtitle: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Footer Credit Name</label>
                <input className="input" value={cms.academy.creditName} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, creditName: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Footer Credit URL</label>
                <input className="input" value={cms.academy.creditUrl} onChange={(e) => setCms({ ...cms, academy: { ...cms.academy, creditUrl: e.target.value } })} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function formatDateTime(iso) {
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
}

export default function MyAccountClient({ student, courses }) {
  const router = useRouter();
  // Hidden by default on phone view; user taps dropdown to expand
  const [accountOpenMobile, setAccountOpenMobile] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const ownedList = (student.purchasedCourses || [])
    .map((item) => {
      const course = courses.find((c) => c.slug === item.slug);
      return course ? { ...item, course } : null;
    })
    .filter(Boolean);

  const totalLessons = ownedList.reduce(
    (sum, item) => sum + Math.max(8, (item.course.videos || []).length),
    0
  );

  return (
    <main>
      <section className="detail-hero">
        <div
          className="container"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16
          }}
        >
          <div>
            <span className="sec-pill">Student Learning Portal • ID: {student.id}</span>
            <h1 style={{ fontSize: "clamp(1.75rem,3.4vw,2.6rem)", margin: "8px 0 4px" }}>
              Assalamu Alaikum, {student.name}
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "0.92rem" }}>
              Access your enrolled Quran courses, payment receipts, recorded video lessons, and 1-on-1 live classes.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/courses" className="btn-outline" style={{ padding: "9px 16px", fontSize: "0.86rem" }}>
              + Enroll New Course
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-outline"
              style={{ borderColor: "#f87171", color: "#fca5a5", padding: "9px 16px", fontSize: "0.86rem" }}
            >
              Logout
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24 }}>
          {/* Quick Student Overview Stats */}
          <div className="account-stats-grid">
            <div className="account-stat-card">
              <span className="account-stat-label">Enrolled Courses</span>
              <span className="account-stat-value">{ownedList.length} Active</span>
            </div>
            <div className="account-stat-card">
              <span className="account-stat-label">Video Lessons</span>
              <span className="account-stat-value">{totalLessons} Modules</span>
            </div>
            <div className="account-stat-card">
              <span className="account-stat-label">Payments Verified</span>
              <span className="account-stat-value">{ownedList.length} Paid</span>
            </div>
            <div className="account-stat-card">
              <span className="account-stat-label">Member Since</span>
              <span className="account-stat-value" style={{ fontSize: "0.98rem" }}>
                {formatDateTime(student.createdAt)}
              </span>
            </div>
          </div>

          {/* Mobile Dropdown Trigger (Visible on Phone View, Hidden on Desktop) */}
          <div>
            <button
              type="button"
              className="account-mobile-toggle"
              onClick={() => setAccountOpenMobile((prev) => !prev)}
              aria-expanded={accountOpenMobile}
            >
              <span>👤 My Account &amp; Payment Details</span>
              <span style={{ color: "var(--gold-light)", fontSize: "0.85rem" }}>
                {accountOpenMobile ? "▲ Hide" : "▼ Tap to View"}
              </span>
            </button>

            <div className={`account-details-panel ${accountOpenMobile ? "" : "collapsed-mobile"}`} style={{ marginTop: 12 }}>
              <div className="account-details-grid">
                {/* Student Profile Card */}
                <div className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <h2 style={{ fontSize: "1.2rem" }}>👤 Student Profile Details</h2>
                    <span className="course-tag">✅ Verified Account</span>
                  </div>
                  <div className="about-points" style={{ margin: 0 }}>
                    <div className="about-point">
                      <strong>Full Name</strong>
                      <span>{student.name}</span>
                    </div>
                    <div className="about-point">
                      <strong>Email Address</strong>
                      <span>{student.email}</span>
                    </div>
                    <div className="about-point">
                      <strong>Phone / WhatsApp</strong>
                      <span>{student.phone}</span>
                    </div>
                    <div className="about-point">
                      <strong>City / Country</strong>
                      <span>{student.city || "India"}</span>
                    </div>
                    <div className="about-point">
                      <strong>Student ID</strong>
                      <span>{student.id}</span>
                    </div>
                    <div className="about-point">
                      <strong>Joined Date</strong>
                      <span>{formatDateTime(student.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment & Billing History Card */}
                <div className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <h2 style={{ fontSize: "1.2rem" }}>💳 Payment &amp; Enrollment History</h2>
                    <span className="course-tag">{ownedList.length} Receipts</span>
                  </div>

                  {ownedList.length === 0 ? (
                    <div
                      style={{
                        padding: "18px",
                        borderRadius: 14,
                        background: "var(--bg-soft)",
                        border: "1px solid var(--border)",
                        color: "var(--muted)",
                        fontSize: "0.88rem"
                      }}
                    >
                      No payments recorded yet. Enroll in a course to see your payment date, plan &amp; receipt ID here.
                    </div>
                  ) : (
                    <div className="payment-history-list">
                      {ownedList.map(({ course, planName, pricePaid, enrolledAt, paymentRef }) => (
                        <div key={course.slug} className="payment-item">
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <strong style={{ color: "var(--gold-light)", fontSize: "0.95rem" }}>
                              {course.icon} {course.title}
                            </strong>
                            <span className="course-tag" style={{ background: "rgba(16,185,129,0.18)", color: "#6ee7b7" }}>
                              ✅ Paid • {pricePaid || "Enrolled"}
                            </span>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", fontSize: "0.8rem", color: "var(--muted)" }}>
                            <span>📅 <strong>Payment Date:</strong> {formatDateTime(enrolledAt)}</span>
                            <span>📦 <strong>Plan:</strong> {planName || "Standard Monthly"}</span>
                            <span>🧾 <strong>Ref:</strong> {paymentRef || "ONLINE-ENROLL"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* My Courses Section (ONLY Purchased/Enrolled Courses) */}
          <div className="card">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 18
              }}
            >
              <div>
                <h2 style={{ fontSize: "1.35rem" }}>🎓 My Courses ({ownedList.length})</h2>
                <p style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                  Click &ldquo;Start New Class&rdquo; to open your interactive video classroom and lesson syllabus.
                </p>
              </div>
              <Link href="/courses" className="btn-outline" style={{ padding: "9px 16px", fontSize: "0.84rem" }}>
                + Browse More Courses
              </Link>
            </div>

            {ownedList.length === 0 ? (
              <div
                style={{
                  padding: "28px 18px",
                  textAlign: "center",
                  background: "var(--bg-soft)",
                  borderRadius: 16,
                  border: "1px solid var(--border)"
                }}
              >
                <p style={{ color: "var(--muted)", marginBottom: 14 }}>
                  You haven&apos;t enrolled in any course yet. Choose a course to unlock your classroom &amp; videos!
                </p>
                <Link href="/courses" className="btn-gold">
                  Explore All Courses →
                </Link>
              </div>
            ) : (
              <div className="courses-grid">
                {ownedList.map(({ course, planName, pricePaid, enrolledAt }) => {
                  const lessonCount = Math.max(8, (course.videos || []).length);
                  return (
                    <div key={course.slug} className="card course-card" style={{ background: "var(--bg-soft)" }}>
                      <div>
                        <div className="course-thumb">
                          <img src={course.image || `/assets/courses/${course.slug}.jpg`} alt={course.title} />
                        </div>
                        <div className="course-head">
                          <span className="course-tag">✅ Active • {planName || "Enrolled"}</span>
                        </div>
                        <h3>{course.title}</h3>
                        <div className="course-urdu arabic-text">{course.urdu}</div>
                        <p className="course-brief" style={{ marginBottom: 8 }}>
                          🎬 {lessonCount} Interactive Video Modules • Paid: {pricePaid}
                        </p>
                        <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 12 }}>
                          📅 Paid on: {formatDateTime(enrolledAt)}
                        </p>
                      </div>
                      <Link
                        href={`/my-account/course/${course.slug}`}
                        className="btn-gold"
                        style={{ width: "100%", padding: "11px 14px", fontSize: "0.86rem" }}
                      >
                        ▶ Start New Class &amp; Watch Videos →
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MyAccountClient({ student, courses }) {
  const router = useRouter();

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

  return (
    <main>
      <section className="detail-hero">
        <div className="container" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div>
            <span className="sec-pill">Student Portal</span>
            <h1 style={{ fontSize: "clamp(1.75rem,3.4vw,2.6rem)", margin: "8px 0 4px" }}>
              Assalamu Alaikum, {student.name}
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "0.92rem" }}>
              Manage your profile and access your enrolled Quran classes &amp; recorded videos.
            </p>
          </div>
          <button type="button" onClick={handleLogout} className="btn-outline" style={{ borderColor: "#f87171", color: "#fca5a5" }}>
            Logout
          </button>
        </div>
      </section>

      <section>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 28 }}>
          {/* Student Profile Card */}
          <div className="card">
            <h2 style={{ fontSize: "1.25rem", marginBottom: 14 }}>👤 My Profile Details</h2>
            <div className="about-points" style={{ margin: 0 }}>
              <div className="about-point"><strong>Full Name</strong><span>{student.name}</span></div>
              <div className="about-point"><strong>Email Address</strong><span>{student.email}</span></div>
              <div className="about-point"><strong>Phone / WhatsApp</strong><span>{student.phone}</span></div>
              <div className="about-point"><strong>City / Country</strong><span>{student.city || "India"}</span></div>
            </div>
          </div>

          {/* My Courses Section (ONLY Purchased/Enrolled Courses) */}
          <div className="card">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 18 }}>
              <div>
                <h2 style={{ fontSize: "1.35rem" }}>🎓 My Courses ({ownedList.length})</h2>
                <p style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                  Only courses you have enrolled in or purchased appear here.
                </p>
              </div>
              <Link href="/courses" className="btn-outline" style={{ padding: "9px 16px", fontSize: "0.84rem" }}>
                + Browse More Courses
              </Link>
            </div>

            {ownedList.length === 0 ? (
              <div style={{ padding: "28px 18px", textAlign: "center", background: "var(--bg-soft)", borderRadius: 16, border: "1px solid var(--border)" }}>
                <p style={{ color: "var(--muted)", marginBottom: 14 }}>
                  You haven&apos;t enrolled in any course yet. Choose a course to unlock your classroom &amp; videos!
                </p>
                <Link href="/courses" className="btn-gold">Explore All Courses →</Link>
              </div>
            ) : (
              <div className="courses-grid">
                {ownedList.map(({ course, planName, pricePaid }) => (
                  <div key={course.slug} className="card course-card" style={{ background: "var(--bg-soft)" }}>
                    <div>
                      <div className="course-thumb">
                        <img src={course.image || `/assets/courses/${course.slug}.jpg`} alt={course.title} />
                      </div>
                      <div className="course-head">
                        <span className="course-tag">✅ Enrolled • {planName}</span>
                      </div>
                      <h3>{course.title}</h3>
                      <div className="course-urdu arabic-text">{course.urdu}</div>
                      <p className="course-brief">
                        {(course.videos || []).length} Recorded Lessons • Plan: {pricePaid}
                      </p>
                    </div>
                    <Link href={`/my-account/course/${course.slug}`} className="btn-gold" style={{ width: "100%", padding: "10px 14px", fontSize: "0.85rem" }}>
                      ▶ Start Class &amp; Watch Videos →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

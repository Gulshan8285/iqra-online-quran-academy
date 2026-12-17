import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb } from "@/lib/studentStore";
import { getLiveCmsData } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

function extractYouTubeEmbed(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0&modestbranding=1` : null;
}

export default async function StudentClassroomPage({ params }) {
  const { slug } = await params;
  const session = await getStudentSession();
  if (!session) redirect(`/login?redirect=/my-account/course/${slug}`);

  const students = await getStudentsDb();
  const student = students.find((s) => s.id === session.id);
  if (!student) redirect("/login");

  const { academy, courses } = await getLiveCmsData();
  const course = courses.find((c) => c.slug === slug);
  if (!course) notFound();

  const enrolled = (student.purchasedCourses || []).find((p) => p.slug === slug);

  if (!enrolled) {
    return (
      <main>
        <section style={{ padding: "60px 0" }}>
          <div className="container">
            <div className="card" style={{ maxWidth: 580, margin: "0 auto", textAlign: "center" }}>
              <h1 style={{ fontSize: "1.6rem", marginBottom: 10 }}>🔒 Course Not Purchased Yet</h1>
              <p style={{ color: "var(--muted)", marginBottom: 20 }}>
                To watch <strong>{course.title}</strong> lessons and join live classes, please purchase or enroll in this course first.
              </p>
              <Link href={`/courses/${course.slug}`} className="btn-gold">
                Enroll in {course.title} →
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const videos = course.videos || [];

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/my-account" className="back-pill">← Back to My Courses</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>✅ Enrolled Classroom</span>
          <h1 style={{ fontSize: "clamp(1.75rem,3.4vw,2.6rem)", margin: "8px 0 6px" }}>
            {course.icon} {course.title} — Classroom
          </h1>
          <p style={{ color: "var(--muted)" }}>
            Welcome <strong>{student.name}</strong> • Plan: {enrolled.planName} ({enrolled.pricePaid})
          </p>
        </div>
      </section>

      <section>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24 }}>
          {/* Live 1-on-1 Class Schedule Card */}
          <div className="aalimah-banner">
            <div>
              <h2 style={{ color: "var(--gold-light)", fontSize: "1.25rem", marginBottom: 4 }}>
                💻 Live 1-on-1 Zoom / Google Meet Class
              </h2>
              <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                Ready for your daily live Sabaq with {academy.founder} or your Female Aalimah? Connect on WhatsApp anytime.
              </p>
            </div>
            <a
              href={`https://wa.me/${academy.whatsapp}?text=${encodeURIComponent(`Assalamu Alaikum, I am ${student.name} (${student.email}), enrolled in ${course.title}. Please share my today's Zoom/Google Meet class link.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa"
            >
              💬 Get Live Class Link on WhatsApp
            </a>
          </div>

          {/* Course Videos (Unlisted YouTube + Direct Uploaded Video Files) */}
          <div className="card">
            <h2 style={{ fontSize: "1.35rem", marginBottom: 6 }}>🎬 Course Video Lessons ({videos.length})</h2>
            <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginBottom: 18 }}>
              Exclusive recorded lessons for enrolled students of {course.title}.
            </p>

            {videos.length === 0 ? (
              <div style={{ padding: "24px", borderRadius: 14, background: "var(--bg-soft)", border: "1px solid var(--border)", color: "var(--muted)" }}>
                Your teacher will upload recorded video lessons here shortly. Meanwhile, use the WhatsApp button above for your 1-on-1 live class!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {videos.map((v, idx) => {
                  const ytEmbed = extractYouTubeEmbed(v.youtubeUrl);
                  return (
                    <div key={v.id || idx} className="card" style={{ background: "var(--bg-soft)", padding: 18 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 10 }}>
                        <strong style={{ fontSize: "1.05rem", color: "var(--gold-light)" }}>
                          Lesson {idx + 1}: {v.title}
                        </strong>
                        {v.duration && <span className="course-tag">{v.duration}</span>}
                      </div>
                      {v.description && (
                        <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginBottom: 12 }}>{v.description}</p>
                      )}

                      {ytEmbed && (
                        <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, borderRadius: 14, overflow: "hidden", border: "1px solid var(--border-gold)", marginBottom: v.videoUrl ? 12 : 0 }}>
                          <iframe
                            src={ytEmbed}
                            title={v.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
                          />
                        </div>
                      )}

                      {v.videoUrl && (
                        <video
                          controls
                          controlsList="nodownload"
                          preload="metadata"
                          src={v.videoUrl}
                          style={{ width: "100%", borderRadius: 14, border: "1px solid var(--border-gold)", background: "#000", maxHeight: 460 }}
                        />
                      )}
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

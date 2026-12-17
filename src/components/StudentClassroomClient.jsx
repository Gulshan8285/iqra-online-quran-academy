"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";

function extractYouTubeEmbed(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return match
    ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0&modestbranding=1`
    : null;
}

function formatDate(iso) {
  if (!iso) return "Active";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  } catch {
    return iso;
  }
}

function formatSyllabusItem(item) {
  if (!item) return "";
  if (typeof item === "string") return item;
  if (typeof item === "object") {
    return item.title && item.desc ? `${item.title} — ${item.desc}` : item.title || item.desc || "";
  }
  return String(item);
}

function getSyllabusTitle(item, fallback) {
  if (!item) return fallback;
  if (typeof item === "string") return item;
  if (typeof item === "object") return item.title || item.desc || fallback;
  return fallback;
}

function getSyllabusDesc(item, fallback) {
  if (!item) return fallback;
  if (typeof item === "string") return fallback;
  if (typeof item === "object") return item.desc || item.title || fallback;
  return fallback;
}

function buildLessonModules(course) {
  const adminVideos = Array.isArray(course.videos) ? course.videos : [];
  const syllabusList = Array.isArray(course.syllabus) ? course.syllabus : [];
  const courseThumb = course.image || `/assets/courses/${course.slug}.jpg`;

  const mappedAdmin = adminVideos.map((v, idx) => {
    const syl = syllabusList[idx % Math.max(1, syllabusList.length)];
    const sylNext = syllabusList[(idx + 1) % Math.max(1, syllabusList.length)];
    return {
      id: v.id || `vid-${idx}`,
      number: idx + 1,
      title: v.title || `Lesson ${idx + 1}: ${course.title}`,
      duration: v.duration || "18 mins",
      description:
        v.description ||
        `Step-by-step practical lesson for ${course.title} with clear pronunciation, Tajweed guidance, and daily practice exercises.`,
      topics:
        syllabusList.length > 0
          ? [
              formatSyllabusItem(syl),
              formatSyllabusItem(sylNext),
              "Live pronunciation & Makharij correction tips",
              "Daily home revision & Sabaq practice"
            ].filter(Boolean)
          : [
              course.brief || `Core concepts of ${course.title}`,
              "Proper Arabic pronunciation & Tajweed rules",
              "Guided recitation practice with teacher"
            ],
      youtubeUrl: v.youtubeUrl || "",
      videoUrl: v.videoUrl || "",
      thumbnail: courseThumb,
      hasPlayableVideo: Boolean(v.youtubeUrl || v.videoUrl)
    };
  });

  const targetCount = Math.max(8, mappedAdmin.length);
  const defaultModules = [];
  for (let i = mappedAdmin.length; i < targetCount; i++) {
    const sylItem = syllabusList[i % Math.max(1, syllabusList.length)];
    const sylNext = syllabusList[(i + 1) % Math.max(1, syllabusList.length)];
    const topicTitle = getSyllabusTitle(sylItem, `${course.title} — Module ${i + 1}`);
    const topicDetail = getSyllabusDesc(
      sylItem,
      course.outcome || `Guided Tajweed & fluency practice for ${course.title}`
    );
    defaultModules.push({
      id: `mod-${i + 1}`,
      number: i + 1,
      title: topicTitle.length > 44 ? `${topicTitle.slice(0, 42)}…` : topicTitle,
      duration: `${15 + (i % 4) * 5} mins`,
      description: `Module ${i + 1} (${topicTitle}): ${topicDetail}. Our Qari / Female Aalimah walks through step-by-step examples, common mistakes to avoid, and live Sabaq revision.`,
      topics: [
        formatSyllabusItem(sylItem) || topicTitle,
        formatSyllabusItem(sylNext) || "Guided Tajweed & fluency practice",
        "Teacher-guided repetition & pronunciation check",
        course.outcome || "Weekly progress & parent feedback"
      ].filter(Boolean),
      youtubeUrl: "",
      videoUrl: "",
      thumbnail: courseThumb,
      hasPlayableVideo: false
    });
  }

  return [...mappedAdmin, ...defaultModules];
}

export default function StudentClassroomClient({ academy, course, student, enrolled }) {
  const lessons = useMemo(() => buildLessonModules(course), [course]);
  const [activeIdx, setActiveIdx] = useState(0);
  const stripRef = useRef(null);

  const activeLesson = lessons[activeIdx] || lessons[0];
  const ytEmbed = extractYouTubeEmbed(activeLesson?.youtubeUrl);

  const scrollStrip = (dir) => {
    if (!stripRef.current) return;
    stripRef.current.scrollBy({ left: dir * 260, behavior: "smooth" });
  };

  const selectLesson = (idx) => {
    setActiveIdx(idx);
  };

  const waUrl = `https://wa.me/${academy.whatsapp}?text=${encodeURIComponent(
    `Assalamu Alaikum, I am ${student.name} (${student.email}), enrolled in ${course.title}. I am watching Lesson ${activeLesson.number}: "${activeLesson.title}". Please share my 1-on-1 live class link.`
  )}`;

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <Link href="/my-account" className="back-pill">
              ← Back to My Courses
            </Link>
            <span className="sec-pill" style={{ margin: 0 }}>
              ✅ Enrolled Classroom • {enrolled.planName || "Active"}
            </span>
          </div>
          <h1 style={{ fontSize: "clamp(1.65rem,3.2vw,2.5rem)", margin: "10px 0 6px" }}>
            {course.icon} {course.title} — Video Classroom
          </h1>
          <p style={{ color: "var(--muted)", fontSize: "0.92rem" }}>
            Welcome <strong>{student.name}</strong> • Paid: {enrolled.pricePaid || "Enrolled"} • Enrolled on{" "}
            {formatDate(enrolled.enrolledAt)}
          </p>
        </div>
      </section>

      <section>
        <div className="container portal-stack">
          {/* Main Split Classroom: Left (Video Player + 8 Scrollable Lesson Cards) | Right (Side Syllabus Panel) */}
          <div className="classroom-layout">
            {/* Left Column: Active Video Player + Scrollable 8-Lesson Strip */}
            <div className="classroom-main-col">
              <div className="card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 12,
                    flexWrap: "wrap"
                  }}
                >
                  <span className="course-tag">
                    🎬 Lesson {activeLesson.number} of {lessons.length}
                  </span>
                  <span style={{ fontSize: "0.8rem", color: "var(--gold-light)", fontWeight: 700 }}>
                    ⏱ {activeLesson.duration}
                  </span>
                </div>

                {ytEmbed ? (
                  <div
                    style={{
                      position: "relative",
                      paddingBottom: "56.25%",
                      height: 0,
                      borderRadius: 14,
                      overflow: "hidden",
                      border: "1px solid var(--border-gold)",
                      background: "#000"
                    }}
                  >
                    <iframe
                      src={ytEmbed}
                      title={activeLesson.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
                    />
                  </div>
                ) : activeLesson.videoUrl ? (
                  <video
                    key={activeLesson.videoUrl}
                    controls
                    controlsList="nodownload"
                    preload="metadata"
                    src={activeLesson.videoUrl}
                    poster={activeLesson.thumbnail}
                    style={{
                      width: "100%",
                      borderRadius: 14,
                      border: "1px solid var(--border-gold)",
                      background: "#000",
                      maxHeight: 440
                    }}
                  />
                ) : (
                  <div
                    style={{
                      position: "relative",
                      borderRadius: 14,
                      overflow: "hidden",
                      border: "1px solid var(--border-gold)",
                      background: "#092e24",
                      color: "#ffffff",
                      minHeight: 240,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      padding: 20
                    }}
                  >
                    <img
                      src={activeLesson.thumbnail}
                      alt={activeLesson.title}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        opacity: 0.28
                      }}
                    />
                    <div style={{ position: "relative", zIndex: 1 }}>
                      <span className="course-tag" style={{ marginBottom: 8, display: "inline-block", color: "#e7cf8b", borderColor: "rgba(231,207,139,0.4)", background: "rgba(231,207,139,0.14)" }}>
                        Module {activeLesson.number}
                      </span>
                      <h2 style={{ fontSize: "clamp(1.08rem, 3vw, 1.35rem)", marginBottom: 6, color: "#ffffff" }}>{activeLesson.title}</h2>
                      <p style={{ color: "#e2e8f0", fontSize: "0.86rem", marginBottom: 14, maxWidth: 540 }}>
                        1-on-1 live class on Zoom/Google Meet with {academy.founder} or a certified Female Aalimah.
                      </p>
                      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-wa" style={{ width: "100%", justifyContent: "center" }}>
                        Join 1-on-1 Live Class on WhatsApp
                      </a>
                    </div>
                  </div>
                )}

                {/* Prev / Next Lesson Controls */}
                <div
                  className="classroom-player-controls"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 14
                  }}
                >
                  <button
                    type="button"
                    className="btn-outline"
                    disabled={activeIdx === 0}
                    onClick={() => selectLesson(Math.max(0, activeIdx - 1))}
                    style={{ padding: "8px 14px", fontSize: "0.82rem", opacity: activeIdx === 0 ? 0.45 : 1 }}
                  >
                    ← Prev Lesson
                  </button>
                  <span className="lesson-counter-label" style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                    Watching <strong>Lesson {activeLesson.number}</strong> of {lessons.length}
                  </span>
                  <button
                    type="button"
                    className="btn-gold"
                    disabled={activeIdx >= lessons.length - 1}
                    onClick={() => selectLesson(Math.min(lessons.length - 1, activeIdx + 1))}
                    style={{ padding: "8px 16px", fontSize: "0.82rem", opacity: activeIdx >= lessons.length - 1 ? 0.45 : 1 }}
                  >
                    Next Lesson →
                  </button>
                </div>
              </div>

              {/* Left-to-Right Scrollable Strip of 8+ Clickable Video Lesson Boxes (Right under player on mobile & desktop!) */}
              <div className="card lesson-strip-card">
                <div className="lesson-strip-header">
                  <div>
                    <h2 style={{ fontSize: "1.18rem" }}>Course Curriculum ({lessons.length} Lessons)</h2>
                    <p style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                      Scroll left to right and select any lesson to watch
                    </p>
                  </div>
                  <div className="lesson-scroll-controls">
                    <button
                      type="button"
                      className="lesson-scroll-btn"
                      onClick={() => scrollStrip(-1)}
                      aria-label="Scroll lessons left"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      className="lesson-scroll-btn"
                      onClick={() => scrollStrip(1)}
                      aria-label="Scroll lessons right"
                    >
                      ▶
                    </button>
                  </div>
                </div>

                <div className="lesson-strip" ref={stripRef}>
                  {lessons.map((lesson, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className={`lesson-box ${isActive ? "active" : ""}`}
                        onClick={() => selectLesson(idx)}
                      >
                        <div className="lesson-thumb">
                          <img src={lesson.thumbnail} alt={lesson.title} />
                          <span className="lesson-num-pill">Lesson {String(lesson.number).padStart(2, "0")}</span>
                          <div className="lesson-play-badge">
                            <span className="lesson-play-circle">{isActive ? "❚❚" : "▶"}</span>
                          </div>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: "0.68rem", color: lesson.hasPlayableVideo ? "#0f766e" : "var(--gold-light)", fontWeight: 700 }}>
                            {lesson.hasPlayableVideo ? "Video Ready" : "Live Module"}
                          </span>
                          <span style={{ fontSize: "0.66rem", color: "var(--muted)" }}>{lesson.duration}</span>
                        </div>
                        <strong
                          style={{
                            fontSize: "0.82rem",
                            lineHeight: 1.32,
                            color: isActive ? "var(--emerald)" : "var(--text)",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {lesson.title}
                        </strong>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Side Panel: What You Will Learn in This Video */}
            <aside className="classroom-side-panel">
              <div>
                <span className="sec-pill" style={{ marginBottom: 8 }}>
                  Lesson Overview
                </span>
                <h2 style={{ fontSize: "1.2rem", color: "var(--gold-light)", marginBottom: 6 }}>
                  Lesson {activeLesson.number}: {activeLesson.title}
                </h2>
                <p style={{ fontSize: "0.86rem", color: "var(--muted)", lineHeight: 1.6 }}>
                  {activeLesson.description}
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "0.9rem", color: "var(--emerald)", marginBottom: 8, fontWeight: 700 }}>
                  What You Will Learn in This Lesson
                </h3>
                <ul className="classroom-topic-list">
                  {activeLesson.topics.map((topic, i) => (
                    <li key={i}>
                      <span style={{ color: "var(--gold-light)", fontWeight: 800 }}>•</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "var(--bg-soft)",
                  border: "1px solid var(--border)",
                  fontSize: "0.82rem",
                  color: "var(--muted)"
                }}
              >
                <div>
                  <strong style={{ color: "var(--emerald)" }}>Instructor:</strong> {academy.founder} &amp; Certified Female Aalimahs
                </div>
                <div style={{ marginTop: 4 }}>
                  <strong style={{ color: "var(--emerald)" }}>Course Level:</strong> {course.level || "All Ages"}
                </div>
              </div>

              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-wa" style={{ width: "100%", justifyContent: "center" }}>
                Get Live 1-on-1 Class Link
              </a>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

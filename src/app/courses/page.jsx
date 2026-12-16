import Link from "next/link";
import { COURSES } from "@/data/academyData";

export const metadata = {
  title: "All 10 Quran & Islamic Courses",
  description: "Browse all 10 structured online Quran & Islamic courses: Noorani Qaida, Nazra, Hifz-ul-Quran, Tajweed, Islamic Studies, Basic Beliefs, Masnoon Duas, Namaz, Nahw & Sarf.",
  alternates: { canonical: "/courses" }
};

export default function CoursesPage() {
  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/" className="back-pill">← Back to Home</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>Complete Curriculum</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.6vw,2.9rem)", margin: "10px 0 8px" }}>
            All 10 Quran &amp; Arabic Courses
          </h1>
          <p style={{ color: "var(--muted)", maxWidth: 720 }}>
            Click <strong>View Details</strong> on any course to inspect its complete module-by-module syllabus, duration, tutor options, and course-specific monthly fee plans.
          </p>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="courses-grid">
            {COURSES.map((c) => (
              <Link key={c.slug} href={`/courses/${c.slug}`} className="card course-card">
                <div>
                  <div className="course-thumb">
                    <img src={`/assets/courses/${c.slug}.svg`} alt={c.title} />
                  </div>
                  <div className="course-head">
                    <span className="course-tag">{c.num} • From {c.startingPrice}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <div className="course-urdu arabic-text">{c.urdu}</div>
                  <p className="course-brief">{c.tagline}</p>
                </div>
                <span className="course-cta"><span>View Details &amp; Pricing</span><span>→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

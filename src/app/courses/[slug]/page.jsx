import Link from "next/link";
import { notFound } from "next/navigation";
import { getLiveCmsData } from "@/lib/cmsStore";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb } from "@/lib/studentStore";
import PricingToggleGrid from "@/components/PricingToggleGrid";
import CourseBuyBox from "@/components/CourseBuyBox";
import WhatsAppForm from "@/components/WhatsAppForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { courses } = await getLiveCmsData();
  const course = courses.find((c) => c.slug === slug);
  if (!course) return { title: "Course Details" };
  return {
    title: `${course.title} (${course.startingPrice})`,
    description: `${course.tagline} ${course.overview}`,
    alternates: { canonical: `/courses/${course.slug}` }
  };
}

export default async function CourseDetailPage({ params }) {
  const { slug } = await params;
  const [{ academy, courses }, session] = await Promise.all([getLiveCmsData(), getStudentSession()]);
  const course = courses.find((c) => c.slug === slug);
  if (!course) notFound();

  let isOwned = false;
  if (session) {
    const students = await getStudentsDb();
    const stu = students.find((s) => s.id === session.id);
    isOwned = Boolean(stu?.purchasedCourses?.some((p) => p.slug === course.slug));
  }

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/courses" className="back-pill">← All {courses.length} Courses</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>{course.num}</span>
          <h1 style={{ fontSize: "clamp(1.8rem,3.6vw,2.8rem)", margin: "10px 0 6px" }}>
            {course.icon} {course.title}
          </h1>
          <div className="arabic-text" style={{ fontSize: "1.45rem", color: "var(--gold-light)", marginBottom: 10 }}>
            {course.urdu}
          </div>
          <p style={{ color: "var(--muted)", maxWidth: 680 }}>{course.tagline}</p>
        </div>
      </section>

      <div className="container detail-grid">
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="course-detail-banner">
              <img src={course.image || `/assets/courses/${course.slug}.jpg`} alt={course.title} />
            </div>
            <h2 style={{ fontSize: "1.3rem", marginBottom: 10 }}>About This Course</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.95rem", marginBottom: 18 }}>{course.overview}</p>
            <div className="about-points" style={{ margin: 0 }}>
              <div className="about-point"><strong>⏱️ Duration</strong><span>{course.duration}</span></div>
              <div className="about-point"><strong>🎯 Ideal Level</strong><span>{course.level}</span></div>
              <div className="about-point"><strong>💻 Format</strong><span>{course.format}</span></div>
              <div className="about-point"><strong>🧕 Tutors</strong><span>{course.tutors}</span></div>
            </div>
          </div>

          {course.outcomes?.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: "1.3rem", marginBottom: 8 }}>Key Learning Outcomes</h2>
              <ul className="plan-list" style={{ marginBottom: 0 }}>
                {course.outcomes.map((o) => <li key={o}>{o}</li>)}
              </ul>
            </div>
          )}

          {course.syllabus?.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: "1.3rem", marginBottom: 6 }}>What You Will Learn (Full Syllabus)</h2>
              <p style={{ fontSize: "0.86rem", color: "var(--soft)" }}>Step-by-step live 1-on-1 curriculum with monthly progress reports.</p>
              <div className="syllabus-list">
                {course.syllabus.map((s) => (
                  <div key={s.title} className="syllabus-item">
                    <strong>{s.title}</strong>
                    <span>{s.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {course.pricingTiers?.length > 0 && (
            <div className="card">
              <h2 style={{ fontSize: "1.25rem", marginBottom: 4 }}>{course.title} — Fee Plans</h2>
              <p style={{ fontSize: "0.84rem", color: "var(--soft)", marginBottom: 12 }}>
                Tailored monthly fee options specifically for {course.title}
              </p>
              <PricingToggleGrid items={course.pricingTiers} mode="course" />
            </div>
          )}
        </div>

        <aside id="course-enroll" style={{ position: "sticky", top: 108 }}>
          <CourseBuyBox course={course} isLoggedIn={Boolean(session)} isOwned={isOwned} academy={academy} />
          <WhatsAppForm defaultCourse={course.title} title={`Or Book Free 3-Day Trial`} academy={academy} courses={courses} />
        </aside>
      </div>
    </main>
  );
}

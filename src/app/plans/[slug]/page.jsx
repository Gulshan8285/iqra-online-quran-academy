import Link from "next/link";
import { notFound } from "next/navigation";
import { getLiveCmsData } from "@/lib/cmsStore";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb } from "@/lib/studentStore";
import CourseBuyBox from "@/components/CourseBuyBox";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { plans } = await getLiveCmsData();
  const plan = plans.find((p) => p.slug === slug);
  if (!plan) return { title: "Plan Details" };
  return {
    title: `${plan.name} (${plan.inr}/mo)`,
    description: plan.summary,
    alternates: { canonical: `/plans/${plan.slug}` }
  };
}

export default async function PlanDetailPage({ params }) {
  const { slug } = await params;
  const [{ courses, plans }, session] = await Promise.all([getLiveCmsData(), getStudentSession()]);
  const plan = plans.find((p) => p.slug === slug);
  if (!plan) notFound();

  const targetCourse =
    courses.find((c) => c.title.toLowerCase() === String(plan.includedCourses?.[0] || "").toLowerCase()) ||
    courses[0];

  let isOwned = false;
  if (session && targetCourse) {
    const students = await getStudentsDb();
    const stu = students.find((s) => s.id === session.id);
    isOwned = Boolean(stu?.purchasedCourses?.some((p) => p.slug === targetCourse.slug));
  }

  const planCourseProxy = {
    ...targetCourse,
    title: `${plan.name} (${targetCourse.title})`,
    startingPrice: plan.inr,
    pricingTiers: [{ name: plan.name, inr: plan.inr, usd: plan.usd }]
  };

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <Link href="/pricing" className="back-pill">← Back to All Plans</Link>
          <span className="sec-pill" style={{ marginLeft: 8 }}>{plan.badge}</span>
          <h1 style={{ fontSize: "clamp(1.85rem,3.5vw,2.7rem)", margin: "10px 0 8px" }}>{plan.name}</h1>
          <p style={{ color: "var(--muted)", maxWidth: 680 }}>{plan.summary}</p>
          <div className="plan-price" style={{ marginBottom: 0 }}>
            <b>{plan.inr}</b> <span>/ month ({plan.usd} USD Global)</span>
          </div>
        </div>
      </section>

      <div className="container detail-grid">
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.3rem", marginBottom: 10 }}>What We Teach in This Plan</h2>
            <div className="syllabus-list">
              {(plan.includedCourses || []).map((c, idx) => (
                <div key={c} className="syllabus-item">
                  <strong>Subject {idx + 1}: {c}</strong>
                  <span>Included in your 1-on-1 monthly plan with live revision and progress tracking.</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: "1.25rem", marginBottom: 12 }}>Plan Benefits &amp; Facilities</h2>
            <ul className="plan-list" style={{ marginBottom: 0 }}>
              {(plan.highlights || []).map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        </div>

        <aside style={{ position: "sticky", top: 108 }}>
          <CourseBuyBox course={planCourseProxy} isLoggedIn={Boolean(session)} isOwned={isOwned} />
        </aside>
      </div>
    </main>
  );
}

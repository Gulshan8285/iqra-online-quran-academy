import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb, sanitizeStudent } from "@/lib/studentStore";
import { getLiveCmsData } from "@/lib/cmsStore";
import StudentClassroomClient from "@/components/StudentClassroomClient";

export const dynamic = "force-dynamic";

export default async function StudentClassroomPage({ params }) {
  const { slug } = await params;
  const session = await getStudentSession();
  if (!session) redirect(`/login?redirect=/my-account/course/${slug}`);

  const students = await getStudentsDb();
  const student = students.find((s) => s.id === session.id);
  if (!student) redirect("/login?mode=signup&deleted=1&redirect=/my-account");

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

  return (
    <StudentClassroomClient
      academy={academy}
      course={course}
      student={sanitizeStudent(student)}
      enrolled={enrolled}
    />
  );
}

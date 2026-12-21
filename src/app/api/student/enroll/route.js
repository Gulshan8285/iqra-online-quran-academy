import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb, saveStudentsDb, sanitizeStudent } from "@/lib/studentStore";

export async function GET() {
  const session = await getStudentSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const students = await getStudentsDb();
  const student = students.find((s) => s.id === session.id);
  if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ student: sanitizeStudent(student) });
}

export async function POST(request) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Please login or create an account first." }, { status: 401 });
  }

  try {
    const { courseSlug, planName, pricePaid, paymentRef, screenshotUrl } = await request.json();
    const slug = String(courseSlug || "").trim();
    const utr = String(paymentRef || "").trim();
    const receipt = String(screenshotUrl || "").trim();

    if (!slug) {
      return NextResponse.json({ error: "Course slug is required" }, { status: 400 });
    }
    if (utr.length < 6) {
      return NextResponse.json({ error: "Please enter a valid UTR / Transaction number (min 6 characters)." }, { status: 400 });
    }
    if (!receipt) {
      return NextResponse.json({ error: "Please upload your payment screenshot before unlocking the course." }, { status: 400 });
    }

    const students = await getStudentsDb();
    const idx = students.findIndex((s) => s.id === session.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Student account not found" }, { status: 404 });
    }

    const existing = Array.isArray(students[idx].purchasedCourses) ? students[idx].purchasedCourses : [];
    const alreadyOwned = existing.some((item) => item.slug === slug);
    if (!alreadyOwned) {
      existing.push({
        slug,
        planName: String(planName || "Standard Enrollment"),
        pricePaid: String(pricePaid || "₹1,499/mo"),
        paymentRef: utr,
        screenshotUrl: receipt,
        enrolledAt: new Date().toISOString()
      });
    }

    students[idx] = { ...students[idx], purchasedCourses: existing };
    await saveStudentsDb(students);

    return NextResponse.json({ ok: true, student: sanitizeStudent(students[idx]) });
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Enrollment failed" }, { status: 500 });
  }
}

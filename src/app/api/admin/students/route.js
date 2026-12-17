import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { getStudentsDb, saveStudentsDb, sanitizeStudent } from "@/lib/studentStore";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const students = await getStudentsDb();
  return NextResponse.json({ students: students.map(sanitizeStudent) });
}

export async function POST(request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { studentId, action, courseSlug } = await request.json();
    const students = await getStudentsDb();
    const idx = students.findIndex((s) => s.id === studentId);
    if (idx === -1) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const current = Array.isArray(students[idx].purchasedCourses) ? students[idx].purchasedCourses : [];

    if (action === "grant" && courseSlug) {
      if (!current.some((c) => c.slug === courseSlug)) {
        current.push({
          slug: courseSlug,
          planName: "Admin Activated",
          pricePaid: "Verified",
          paymentRef: "Activated by Admin",
          enrolledAt: new Date().toISOString()
        });
      }
      students[idx].purchasedCourses = current;
    } else if (action === "revoke" && courseSlug) {
      students[idx].purchasedCourses = current.filter((c) => c.slug !== courseSlug);
    } else if (action === "delete") {
      const filtered = students.filter((s) => s.id !== studentId);
      await saveStudentsDb(filtered);
      return NextResponse.json({ ok: true, students: filtered.map(sanitizeStudent) });
    }

    await saveStudentsDb(students);
    return NextResponse.json({ ok: true, students: students.map(sanitizeStudent) });
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Update failed" }, { status: 500 });
  }
}

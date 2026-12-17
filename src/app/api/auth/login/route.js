import { NextResponse } from "next/server";
import { getStudentsDb, sanitizeStudent } from "@/lib/studentStore";
import { verifyPassword, createStudentToken, STUDENT_COOKIE } from "@/lib/studentAuth";

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "");

    const students = await getStudentsDb();
    const student = students.find((s) => s.email === cleanEmail);
    if (!student || !verifyPassword(cleanPass, student.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = createStudentToken(student.id, student.email);
    const res = NextResponse.json({ ok: true, student: sanitizeStudent(student) });
    res.cookies.set(STUDENT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

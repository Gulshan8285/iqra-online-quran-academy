import crypto from "crypto";
import { NextResponse } from "next/server";
import { getStudentsDb, saveStudentsDb, sanitizeStudent } from "@/lib/studentStore";
import { hashPassword, createStudentToken, STUDENT_COOKIE } from "@/lib/studentAuth";

export async function POST(request) {
  try {
    const { name, email, phone, city, password } = await request.json();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPhone = String(phone || "").trim();
    const cleanCity = String(city || "").trim();
    const cleanPass = String(password || "");

    if (!cleanName || !cleanEmail || !cleanPhone || cleanPass.length < 4) {
      return NextResponse.json(
        { error: "Name, email, phone number, and password (min 4 chars) are required." },
        { status: 400 }
      );
    }

    const students = await getStudentsDb();
    if (students.some((s) => s.email === cleanEmail)) {
      return NextResponse.json({ error: "An account with this email already exists. Please login." }, { status: 409 });
    }

    const newStudent = {
      id: `stu_${crypto.randomUUID().slice(0, 8)}`,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      city: cleanCity || "India",
      passwordHash: hashPassword(cleanPass),
      purchasedCourses: [],
      createdAt: new Date().toISOString()
    };

    students.unshift(newStudent);
    await saveStudentsDb(students);

    const token = createStudentToken(newStudent.id, newStudent.email);
    const res = NextResponse.json({ ok: true, student: sanitizeStudent(newStudent) });
    res.cookies.set(STUDENT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Signup failed" }, { status: 500 });
  }
}

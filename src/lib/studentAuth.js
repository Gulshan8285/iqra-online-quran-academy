import crypto from "crypto";
import { cookies } from "next/headers";

const STUDENT_SECRET = process.env.STUDENT_SESSION_SECRET || "iqra-student-portal-secret-2026";
export const STUDENT_COOKIE = "iqra_student_session";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, origHash] = stored.split(":");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(origHash));
}

function sign(payload) {
  return crypto.createHmac("sha256", STUDENT_SECRET).update(payload).digest("hex");
}

export function createStudentToken(studentId, email) {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days
  const payload = `${studentId}|${email}|${exp}`;
  return Buffer.from(`${payload}|${sign(payload)}`).toString("base64url");
}

export function verifyStudentToken(token) {
  if (!token) return null;
  try {
    const raw = Buffer.from(token, "base64url").toString("utf8");
    const parts = raw.split("|");
    if (parts.length !== 4) return null;
    const [id, email, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!id || !email || !exp || Date.now() > exp) return null;
    const expected = sign(`${id}|${email}|${expStr}`);
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    return { id, email };
  } catch {
    return null;
  }
}

export async function getStudentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_COOKIE)?.value;
  return verifyStudentToken(token);
}

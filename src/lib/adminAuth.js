import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "mohdusmanqasmi819@gmail.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "JamiaAdmin@2026";
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "iqra-jamia-tajweed-ul-quran-secret-2026";
export const COOKIE_NAME = "iqra_admin_session";

function signPayload(payload) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
}

export function createSessionToken(email) {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${email}|${exp}`;
  const sig = signPayload(payload);
  return Buffer.from(`${payload}|${sig}`).toString("base64url");
}

export function verifySessionToken(token) {
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 3) return null;
    const [email, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!email || !exp || Date.now() > exp) return null;
    const expected = signPayload(`${email}|${expStr}`);
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    return { email };
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

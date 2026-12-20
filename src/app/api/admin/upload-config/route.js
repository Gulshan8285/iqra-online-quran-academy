import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized. Please login to Admin Panel again." }, { status: 401 });
  }

  const token = process.env.GITHUB_STORAGE_TOKEN || "";
  const repo = process.env.GITHUB_MEDIA_REPO || "";

  if (!token || !repo) {
    return NextResponse.json({ error: "Media storage is not configured on server." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, repo, token });
}

import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/studentAuth";

export async function POST(request) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Please login or create an account first." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "Please select a payment screenshot image." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > 4 * 1024 * 1024) {
      return NextResponse.json({ error: "Screenshot must be under 4 MB." }, { status: 400 });
    }

    const buffer = Buffer.from(bytes);
    const safeName = (file.name || "receipt.jpg").replace(/[^a-zA-Z0-9._-]/g, "-");
    const filename = `receipts/${Date.now()}-${safeName}`;

    if (process.env.GITHUB_STORAGE_TOKEN && process.env.GITHUB_MEDIA_REPO) {
      const repo = process.env.GITHUB_MEDIA_REPO;
      const ghRes = await fetch(`https://api.github.com/repos/${repo}/contents/${filename}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.GITHUB_STORAGE_TOKEN}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
          "X-GitHub-Api-Version": "2022-11-28"
        },
        body: JSON.stringify({
          message: `Upload payment receipt ${safeName}`,
          content: buffer.toString("base64")
        })
      });
      if (!ghRes.ok) {
        const errText = await ghRes.text().catch(() => "");
        return NextResponse.json(
          { error: `Screenshot upload failed (${ghRes.status}): ${errText.slice(0, 120)}` },
          { status: 500 }
        );
      }
      return NextResponse.json({
        ok: true,
        url: `https://cdn.jsdelivr.net/gh/${repo}@main/${filename}`
      });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "receipts");
    fs.mkdirSync(uploadDir, { recursive: true });
    const localName = `${Date.now()}-${safeName}`;
    fs.writeFileSync(path.join(uploadDir, localName), buffer);
    return NextResponse.json({ ok: true, url: `/uploads/receipts/${localName}` });
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Screenshot upload failed" }, { status: 500 });
  }
}

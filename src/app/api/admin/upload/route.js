import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getAdminSession } from "@/lib/adminAuth";

export async function POST(request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const safeName = (file.name || "image.jpg").replace(/[^a-zA-Z0-9._-]/g, "-");
    const filename = `uploads/${Date.now()}-${safeName}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(filename, buffer, {
        access: "public",
        contentType: file.type || "image/jpeg"
      });
      return NextResponse.json({ ok: true, url: blob.url });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadDir, { recursive: true });
    const localName = `${Date.now()}-${safeName}`;
    fs.writeFileSync(path.join(uploadDir, localName), buffer);
    return NextResponse.json({ ok: true, url: `/uploads/${localName}` });
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Upload failed" }, { status: 500 });
  }
}

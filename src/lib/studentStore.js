import fs from "fs";
import path from "path";
import { put, list, del } from "@vercel/blob";

const STUDENTS_PREFIX = "students-db-";
const LOCAL_STUDENTS_FILE = path.join(process.cwd(), ".students-local.json");

export async function getStudentsDb() {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({ prefix: STUDENTS_PREFIX, limit: 25 });
      if (blobs.length > 0) {
        const sorted = [...blobs].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
        const newest = sorted[0];
        if (newest?.url) {
          const res = await fetch(newest.url, {
            cache: "no-store",
            signal: AbortSignal.timeout(3500)
          });
          if (res.ok) {
            const json = await res.json();
            return Array.isArray(json) ? json : [];
          }
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  try {
    if (fs.existsSync(LOCAL_STUDENTS_FILE)) {
      const raw = fs.readFileSync(LOCAL_STUDENTS_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore local read errors
  }

  return [];
}

export async function saveStudentsDb(students) {
  const cleanList = Array.isArray(students) ? students : [];

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const key = `${STUDENTS_PREFIX}${Date.now()}.json`;
    const created = await put(key, JSON.stringify(cleanList), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json"
    });

    list({ prefix: STUDENTS_PREFIX, limit: 30 })
      .then(({ blobs }) => {
        const oldUrls = blobs.filter((b) => b.url !== created.url).map((b) => b.url);
        if (oldUrls.length > 0) return del(oldUrls);
      })
      .catch(() => {});

    return cleanList;
  }

  fs.writeFileSync(LOCAL_STUDENTS_FILE, JSON.stringify(cleanList, null, 2), "utf8");
  return cleanList;
}

export function sanitizeStudent(student) {
  if (!student) return null;
  const { passwordHash, ...safe } = student;
  return {
    ...safe,
    purchasedCourses: Array.isArray(safe.purchasedCourses) ? safe.purchasedCourses : []
  };
}

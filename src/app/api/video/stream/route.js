import { NextResponse } from "next/server";

const manifestCache = new Map();
const MAX_RANGE_BYTES = 2 * 1024 * 1024; // 2 MB per range response (well under Vercel 4.5 MB limit)

async function getManifest(repo, id) {
  const cacheKey = `${repo}:${id}`;
  if (manifestCache.has(cacheKey)) {
    return manifestCache.get(cacheKey);
  }
  const url = `https://raw.githubusercontent.com/${repo}/main/chunks/${id}/manifest.json`;
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const manifest = await res.json();
  manifestCache.set(cacheKey, manifest);
  if (manifestCache.size > 50) {
    const firstKey = manifestCache.keys().next().value;
    manifestCache.delete(firstKey);
  }
  return manifest;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get("id") || "").replace(/[^a-zA-Z0-9_-]/g, "");
    const repo = process.env.GITHUB_MEDIA_REPO || "Gulshan8285/iqra-academy-media";
    if (!id) {
      return NextResponse.json({ error: "Missing video id" }, { status: 400 });
    }

    const manifest = await getManifest(repo, id);
    if (!manifest || !manifest.totalSize || !manifest.chunkSize) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    const totalSize = Number(manifest.totalSize);
    const chunkSize = Number(manifest.chunkSize);
    const mimeType = manifest.mimeType || "video/mp4";

    const rangeHeader = request.headers.get("range");
    let start = 0;
    let end = Math.min(totalSize - 1, MAX_RANGE_BYTES - 1);

    if (rangeHeader) {
      const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
      if (match) {
        start = Math.min(Number(match[1]), totalSize - 1);
        const requestedEnd = match[2] ? Math.min(Number(match[2]), totalSize - 1) : totalSize - 1;
        end = Math.min(requestedEnd, start + MAX_RANGE_BYTES - 1);
      }
    }

    const startChunk = Math.floor(start / chunkSize);
    const endChunk = Math.floor(end / chunkSize);

    const parts = [];
    for (let c = startChunk; c <= endChunk; c++) {
      const chunkFile = manifest.files?.[c] || `part-${String(c).padStart(4, "0")}.bin`;
      const chunkUrl = `https://raw.githubusercontent.com/${repo}/main/chunks/${id}/${chunkFile}`;
      const chunkStartByte = c * chunkSize;
      const localStart = Math.max(0, start - chunkStartByte);
      const localEnd = Math.min(chunkSize - 1, end - chunkStartByte);

      const cRes = await fetch(chunkUrl, {
        headers: { Range: `bytes=${localStart}-${localEnd}` },
        cache: "no-store",
        signal: AbortSignal.timeout(15000)
      });

      if (!cRes.ok && cRes.status !== 206) {
        return NextResponse.json({ error: `Chunk fetch failed (${cRes.status})` }, { status: 502 });
      }

      const buf = Buffer.from(await cRes.arrayBuffer());
      // If upstream ignored Range and returned full chunk, slice locally
      if (cRes.status === 200 && buf.length > localEnd - localStart + 1) {
        parts.push(buf.subarray(localStart, localEnd + 1));
      } else {
        parts.push(buf);
      }
    }

    const combined = Buffer.concat(parts);
    const actualEnd = start + combined.length - 1;

    return new NextResponse(combined, {
      status: 206,
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(combined.length),
        "Content-Range": `bytes ${start}-${actualEnd}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=3600"
      }
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message || "Stream error" }, { status: 500 });
  }
}

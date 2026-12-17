export function hasGistStorage() {
  return Boolean(process.env.GITHUB_STORAGE_TOKEN && process.env.GITHUB_STORAGE_GIST_ID);
}

export async function readGistJson(filename) {
  const token = process.env.GITHUB_STORAGE_TOKEN;
  const gistId = process.env.GITHUB_STORAGE_GIST_ID;
  if (!token || !gistId) return null;

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    },
    cache: "no-store",
    signal: AbortSignal.timeout(5000)
  });

  if (!res.ok) {
    throw new Error(`Gist read failed (${res.status})`);
  }

  const gist = await res.json();
  const file = gist?.files?.[filename];
  if (!file) return null;

  let raw = file.content || "";
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000)
    });
    if (rawRes.ok) {
      raw = await rawRes.text();
    }
  }

  if (!raw.trim()) return null;
  return JSON.parse(raw);
}

export async function writeGistJson(filename, payload) {
  const token = process.env.GITHUB_STORAGE_TOKEN;
  const gistId = process.env.GITHUB_STORAGE_GIST_ID;
  if (!token || !gistId) {
    throw new Error("GitHub Gist storage is not configured.");
  }

  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28"
    },
    body: JSON.stringify({
      files: {
        [filename]: {
          content: JSON.stringify(payload)
        }
      }
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gist write failed (${res.status}): ${text.slice(0, 160)}`);
  }

  return payload;
}

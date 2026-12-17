import fs from "fs";
import path from "path";
import { put, list, del } from "@vercel/blob";
import { ACADEMY, COURSES, PLANS, REVIEWS } from "@/data/academyData";
import { hasGistStorage, readGistJson, writeGistJson } from "@/lib/gistStore";

const CMS_GIST_FILE = "cms-content.json";
const BLOB_PREFIX = "cms-content-";
const LOCAL_FILE = path.join(process.cwd(), ".cms-local.json");

export function getDefaultCmsData() {
  return {
    academy: {
      ...ACADEMY,
      logoUrl: "/assets/logo.jpg",
      announcement:
        "Admissions Open Worldwide • Free 3-Day Live Trial Classes on Zoom & Google Meet • Qualified Female Aalimahs Available",
      footerCtaTitle: "Start Your Child's Quran Journey Today",
      footerCtaSubtitle: "1-on-1 live classes on Zoom & Google Meet • Male Qaris & Female Aalimahs"
    },
    hero: {
      bismillahTag: "• 1-on-1 Live Worldwide",
      titleMain: "Learn Quran Online with",
      titleHighlight: "Tajweed & Makharij",
      urduTagline: "قرآن کریم تجوید کے ساتھ گھر بیٹھے سیکھیں",
      subtitle:
        "Live 1-on-1 Zoom & Google Meet classes with Maulana Muhammad Usman Qasmi and certified female Aalimahs.",
      chip1: "✅ Free 3-Day Trial",
      chip2: "🧕 Female Aalimahs",
      chip3: "💎 From ₹1,499/mo",
      bannerImage: ""
    },
    about: {
      pageTitle: ACADEMY.name,
      pageSubtitle:
        "Dedicated to spreading authentic Quranic recitation with Tajweed, Makharij, Hifz, and Islamic values to Muslim families across India and 36+ international cities.",
      founderPhoto: "/assets/maulana-usman-qasmi.jpg",
      founderName: ACADEMY.founder,
      founderTitle: "Hafiz • Qari • Mufti • Mudarris (Darul Uloom Graduate)",
      founderUrdu: "مولانا محمد عثمان قاسمی — حافظ، قاری، مفتی و مدرس",
      heading: "Qualified Scholars & Modern Online System",
      summary:
        "At Jamia Islamia Arabia Tajweed-ul-Quran (Iqra Online Quran Academy), every student is taught 1-on-1 by experienced Qaris, Huffaz, and certified Female Aalimahs. We combine classical Madarsa discipline with modern digital tracking so parents stay informed every week.",
      femaleFacilityTitle: "🌸 Special Facility for Women (Female Aalimahs)",
      femaleFacilityDesc:
        "Qualified & experienced female teachers (Aalimahs) provide a modest, comfortable 1-on-1 learning environment for sisters, mothers, and girls worldwide."
    },
    courses: COURSES.map((c) => ({
      ...c,
      image: c.image || `/assets/courses/${c.slug}.jpg`,
      videos: Array.isArray(c.videos) ? c.videos : []
    })),
    plans: PLANS,
    reviews: REVIEWS,
    updatedAt: null
  };
}

function mergeWithDefaults(parsed) {
  const defaults = getDefaultCmsData();
  if (!parsed || typeof parsed !== "object") return defaults;
  return {
    academy: { ...defaults.academy, ...(parsed.academy || {}) },
    hero: { ...defaults.hero, ...(parsed.hero || {}) },
    about: { ...defaults.about, ...(parsed.about || {}) },
    courses:
      Array.isArray(parsed.courses) && parsed.courses.length > 0
        ? parsed.courses.map((c) => ({ ...c, videos: Array.isArray(c.videos) ? c.videos : [] }))
        : defaults.courses,
    plans: Array.isArray(parsed.plans) && parsed.plans.length > 0 ? parsed.plans : defaults.plans,
    reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews : defaults.reviews,
    updatedAt: parsed.updatedAt || null
  };
}

export async function getLiveCmsData() {
  if (hasGistStorage()) {
    try {
      const json = await readGistJson(CMS_GIST_FILE);
      if (json && typeof json === "object" && Object.keys(json).length > 0) {
        return mergeWithDefaults(json);
      }
    } catch {
      // Fall back cleanly
    }
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({ prefix: BLOB_PREFIX, limit: 25 });
      if (blobs.length > 0) {
        // Pick the newest timestamped blob so there is ZERO CDN overwrite delay
        const sorted = [...blobs].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
        const newest = sorted[0];
        if (newest?.url) {
          const res = await fetch(newest.url, {
            cache: "no-store",
            signal: AbortSignal.timeout(3500)
          });
          if (res.ok) {
            const json = await res.json();
            return mergeWithDefaults(json);
          }
        }
      }
    } catch {
      // Fall back cleanly to defaults
    }
  }

  try {
    if (fs.existsSync(LOCAL_FILE)) {
      const raw = fs.readFileSync(LOCAL_FILE, "utf8");
      return mergeWithDefaults(JSON.parse(raw));
    }
  } catch {
    // Ignore local read error
  }

  return getDefaultCmsData();
}

export async function saveLiveCmsData(payload) {
  const merged = mergeWithDefaults({
    ...payload,
    updatedAt: new Date().toISOString()
  });

  if (hasGistStorage()) {
    await writeGistJson(CMS_GIST_FILE, merged);
    return merged;
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const uniqueKey = `${BLOB_PREFIX}${Date.now()}.json`;
    const created = await put(uniqueKey, JSON.stringify(merged), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json"
    });

    // Clean up older CMS snapshots asynchronously without blocking <1s response
    list({ prefix: BLOB_PREFIX, limit: 30 })
      .then(({ blobs }) => {
        const oldUrls = blobs.filter((b) => b.url !== created.url).map((b) => b.url);
        if (oldUrls.length > 0) return del(oldUrls);
      })
      .catch(() => {});

    return merged;
  }

  fs.writeFileSync(LOCAL_FILE, JSON.stringify(merged, null, 2), "utf8");
  return merged;
}

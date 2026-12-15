import { ACADEMY, COURSES, PLANS, CITIES } from "@/data/academyData";

export default function sitemap() {
  const base = ACADEMY.siteUrl;
  const now = new Date();

  const staticRoutes = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/courses`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/cities`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "weekly", priority: 0.9 }
  ];

  const courseRoutes = COURSES.map((c) => ({
    url: `${base}/courses/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85
  }));

  const planRoutes = PLANS.map((p) => ({
    url: `${base}/plans/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8
  }));

  const cityRoutes = CITIES.map((h) => ({
    url: `${base}/cities/${h.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8
  }));

  return [...staticRoutes, ...courseRoutes, ...planRoutes, ...cityRoutes];
}

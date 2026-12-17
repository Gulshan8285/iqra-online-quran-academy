/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true
  },
  async headers() {
    return [
      {
        source: "/((?!_next/static|_next/image|assets|favicon.ico).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
          }
        ]
      }
    ];
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/courses.html", destination: "/courses", permanent: true },
      { source: "/pricing.html", destination: "/pricing", permanent: true },
      { source: "/cities.html", destination: "/cities", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
      {
        source: "/course.html",
        has: [{ type: "query", key: "c", value: "(?<slug>.+)" }],
        destination: "/courses/:slug",
        permanent: true
      },
      { source: "/course.html", destination: "/courses", permanent: true },
      {
        source: "/city.html",
        has: [{ type: "query", key: "city", value: "(?<slug>.+)" }],
        destination: "/cities/:slug",
        permanent: true
      },
      { source: "/city.html", destination: "/cities", permanent: true },
      {
        source: "/plan.html",
        has: [{ type: "query", key: "p", value: "(?<slug>.+)" }],
        destination: "/plans/:slug",
        permanent: true
      },
      { source: "/plan.html", destination: "/pricing", permanent: true }
    ];
  }
};

export default nextConfig;

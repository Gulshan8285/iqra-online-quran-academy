/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/courses.html", destination: "/courses", permanent: true },
      { source: "/pricing.html", destination: "/pricing", permanent: true },
      { source: "/cities.html", destination: "/cities", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true }
    ];
  }
};

export default nextConfig;

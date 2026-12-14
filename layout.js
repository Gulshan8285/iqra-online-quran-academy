/* ==========================================================================
   Shared Header, Tall Multi-Column Footer & Side Floating Stack
   Rendered consistently across all pages:
   index.html, about.html, courses.html, course.html, pricing.html,
   plan.html, cities.html, city.html, contact.html
   ========================================================================== */

(function () {
  "use strict";

  const path = window.location.pathname.split("/").pop() || "index.html";
  const data = window.ACADEMY_DATA;
  const SITE_ORIGIN = "https://jamiaislamiatajweed-ul-quranonlineacademy.com";

  // 0. Ensure every subpage & dynamic query page (?c=..., ?city=..., ?p=...) has an accurate Canonical URL & Robots tag for Googlebot
  if (!document.querySelector('link[rel="canonical"]')) {
    const link = document.createElement("link");
    link.rel = "canonical";
    const cleanPath = path === "index.html" ? "/" : `/${path}`;
    link.href = `${SITE_ORIGIN}${cleanPath}${window.location.search || ""}`;
    document.head.appendChild(link);
  }
  if (!document.querySelector('meta[name="robots"]')) {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "index, follow, max-image-preview:large, max-snippet:-1";
    document.head.appendChild(robots);
  }

  function isActive(pageList) {
    return pageList.includes(path) ? "active" : "";
  }

  // 1. Render Top News Bar + Header
  const headerMount = document.getElementById("sharedHeader");
  if (headerMount) {
    headerMount.innerHTML = `
      <div class="top-news-bar">
        📢 Admissions Open Worldwide • Free 3-Day Live Trial Classes on Zoom &amp; Google Meet • Qualified Female Aalimahs Available
      </div>
      <header class="site-header" id="siteHeader">
        <div class="header-capsule">
          <a href="index.html" class="brand-pill">
            <div class="brand-logo"><img src="assets/logo.jpg" alt="Jamia Islamia Arabia Tajweed-ul-Quran Logo" /></div>
            <div class="brand-titles">
              <span class="brand-name">Jamia Islamia Tajweed-ul-Quran</span>
              <span class="brand-sub">Iqra Online Quran Academy</span>
            </div>
          </a>
          <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open Menu">☰ Menu</button>
          <nav class="top-nav" id="topNav" aria-label="Main Navigation">
            <a href="index.html" class="nav-pill ${isActive(["index.html", ""])}">Home</a>
            <a href="courses.html" class="nav-pill ${isActive(["courses.html", "course.html"])}">Courses</a>
            <a href="about.html" class="nav-pill ${isActive(["about.html"])}">About Us</a>
            <a href="pricing.html" class="nav-pill ${isActive(["pricing.html", "plan.html"])}">Pricing</a>
            <a href="cities.html" class="nav-pill ${isActive(["cities.html", "city.html"])}">Global Cities</a>
            <a href="contact.html" class="nav-pill ${isActive(["contact.html"])}">Contact Us</a>
          </nav>
        </div>
      </header>
    `;

    const mobileBtn = document.getElementById("mobileMenuBtn");
    const topNav = document.getElementById("topNav");
    if (mobileBtn && topNav) {
      mobileBtn.addEventListener("click", () => topNav.classList.toggle("open"));
      topNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => topNav.classList.remove("open"));
      });
    }
  }

  // 2. Render Tall Multi-Column Footer (Pages + Courses + Global Cities + Contact)
  const footerMount = document.getElementById("sharedFooter");
  if (footerMount && data) {
    const courseLinks = Object.entries(data.courses)
      .slice(0, 8)
      .map(([slug, c]) => `<a href="course.html?c=${slug}" class="footer-link">${c.title}</a>`)
      .join("");

    const featuredCities = [
      "delhi-ncr", "mumbai", "lucknow", "hyderabad", "muzaffarnagar", "deoband",
      "dubai", "riyadh", "london", "new-york", "toronto", "sydney"
    ];
    const cityLinks = featuredCities
      .map((slug) => (data.internationalHubs || []).find((h) => h.slug === slug))
      .filter(Boolean)
      .map((h) => `<a href="city.html?city=${h.slug}" class="footer-city-chip">${h.city} (${h.code})</a>`)
      .join("");

    footerMount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-cta-banner">
            <div>
              <span class="sec-pill" style="margin-bottom:8px;">Free 3-Day Trial Classes</span>
              <h3>Start Your Child's Quran Journey Today</h3>
              <p>1-on-1 live classes on Zoom &amp; Google Meet • Male Qaris &amp; Female Aalimahs • India &amp; Worldwide</p>
            </div>
            <div class="footer-cta-actions">
              <a href="contact.html" class="btn-gold">Book Free Trial</a>
              <a href="https://wa.me/${data.whatsapp}" target="_blank" rel="noopener" class="btn-wa">WhatsApp +91 99176 35757</a>
            </div>
          </div>

          <div class="footer-columns">
            <!-- Col 1: Brand & Contact -->
            <div class="footer-col">
              <div class="brand-pill" style="margin-bottom:14px;">
                <div class="brand-logo"><img src="assets/logo.jpg" alt="Academy Logo" /></div>
                <div class="brand-titles">
                  <span class="brand-name">Jamia Islamia Tajweed-ul-Quran</span>
                  <span class="brand-sub">Iqra Online Quran Academy</span>
                </div>
              </div>
              <p class="footer-desc">
                Led by <strong>Maulana Muhammad Usman Qasmi</strong> (Hafiz, Qari, Mufti &amp; Mudarris). Authentic Quran recitation with Tajweed, Hifz, Arabic Grammar, and Islamic Studies for kids, men &amp; women worldwide.
              </p>
              <div class="footer-contact-list">
                <a href="tel:+919917635757">📞 Call: +91 99176 35757</a>
                <a href="https://wa.me/919917635757" target="_blank" rel="noopener">💬 WhatsApp: +91 99176 35757</a>
                <span>📍 Vill. Nairana, Mohl. Noorpuri, Distt. Muzaffarnagar (U.P.) 251203</span>
              </div>
            </div>

            <!-- Col 2: Academy Pages -->
            <div class="footer-col">
              <h4>Pages</h4>
              <div class="footer-link-list">
                <a href="index.html" class="footer-link">Home</a>
                <a href="about.html" class="footer-link">About Us &amp; Teachers</a>
                <a href="courses.html" class="footer-link">All 10 Courses</a>
                <a href="pricing.html" class="footer-link">Monthly Fee Plans (₹1,499 / ₹1,800)</a>
                <a href="cities.html" class="footer-link">India &amp; Global Cities (66+ Hubs)</a>
                <a href="contact.html" class="footer-link">Contact Us &amp; Free Trial</a>
              </div>
            </div>

            <!-- Col 3: Courses -->
            <div class="footer-col">
              <h4>Quran &amp; Islamic Courses</h4>
              <div class="footer-link-list">
                ${courseLinks}
                <a href="courses.html" class="footer-link" style="color:var(--gold-light);font-weight:700;">View All 10 Courses →</a>
              </div>
            </div>

            <!-- Col 4: Target India & Global Cities -->
            <div class="footer-col">
              <h4>India &amp; Global Cities (Tier 1 &amp; 2)</h4>
              <div class="footer-cities-wrap">
                ${cityLinks}
              </div>
              <a href="cities.html" class="footer-link" style="color:var(--gold-light);font-weight:700;margin-top:12px;display:inline-block;">Explore All 66 City Pages →</a>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© 2026 Jamia Islamia Arabia Tajweed-ul-Quran (Iqra Online Quran Academy). All rights reserved.</span>
            <a href="https://codewith.cloud" target="_blank" rel="noopener" class="codewith-pill">
              ⚡ Created by <strong>codewith.cloud</strong>
            </a>
          </div>
        </div>
      </footer>
    `;
  }

  // 3. Render Right-Side Floating Stack (Call -> WhatsApp -> Free Trial Below)
  const floatMount = document.getElementById("sharedFloatStack");
  if (floatMount) {
    floatMount.innerHTML = `
      <div class="side-float-stack">
        <a href="tel:+919917635757" class="side-orb call" title="Call +91 99176 35757" aria-label="Call +91 99176 35757">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </a>
        <a href="https://wa.me/919917635757?text=Assalamu%20Alaikum%2C%20I%20want%20to%20join%20Online%20Quran%20Classes." target="_blank" rel="noopener" class="side-orb wa" title="WhatsApp +91 99176 35757" aria-label="WhatsApp +91 99176 35757">
          <svg width="27" height="27" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.004 3.2c-7.068 0-12.8 5.73-12.8 12.8 0 2.257.59 4.46 1.71 6.404L3.09 28.8l6.564-1.722a12.74 12.74 0 0 0 6.35 1.698h.006c7.066 0 12.796-5.73 12.796-12.8 0-3.42-1.332-6.636-3.75-9.054A12.714 12.714 0 0 0 16.004 3.2zm0 23.418h-.005a10.6 10.6 0 0 1-5.405-1.48l-.388-.23-4.018 1.054 1.072-3.917-.253-.402a10.59 10.59 0 0 1-1.628-5.647c0-5.862 4.77-10.632 10.633-10.632 2.84 0 5.508 1.107 7.515 3.116a10.562 10.562 0 0 1 3.112 7.518c0 5.863-4.772 10.62-10.635 10.62zm5.832-7.956c-.32-.16-1.892-.934-2.185-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-1.013 1.253-.186.214-.373.24-.693.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.896-1.778-2.216-.187-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.186.213-.32.32-.533.106-.213.053-.4-.027-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55-.186-.008-.4-.01-.613-.01-.213 0-.56.08-.853.4-.293.32-1.12 1.094-1.12 2.667s1.146 3.094 1.306 3.307c.16.213 2.256 3.445 5.466 4.83.764.33 1.36.527 1.825.674.767.244 1.465.21 2.017.127.615-.092 1.892-.773 2.158-1.52.267-.746.267-1.386.187-1.52-.08-.133-.293-.213-.613-.373z"/></svg>
        </a>
        <a href="contact.html" class="side-trial-btn">✨ Free Trial</a>
      </div>
    `;
  }
})();

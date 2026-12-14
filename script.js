/* ==========================================================================
   Jamia Islamia Arabia Tajweed-ul-Quran | Lightweight Script
   ========================================================================== */

(function () {
  "use strict";

  const data = window.ACADEMY_DATA;

  // 1. Mobile Hamburger Menu
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const topNav = document.getElementById("topNav");
  if (mobileMenuBtn && topNav) {
    mobileMenuBtn.addEventListener("click", () => topNav.classList.toggle("open"));
    topNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => topNav.classList.remove("open"));
    });
  }

  // 2. Render 10 Courses (each links to dedicated course.html?c=<slug>)
  const coursesGrid = document.getElementById("coursesGrid");
  if (coursesGrid && data) {
    coursesGrid.innerHTML = Object.entries(data.courses)
      .map(
        ([slug, c]) => `
        <a href="course.html?c=${slug}" class="card course-card">
          <div>
            <div class="course-head">
              <div class="course-icon">${c.icon}</div>
              <span class="course-tag">${c.num} • ${c.startingPrice || "₹1,499/mo"}</span>
            </div>
            <h3>${c.title}</h3>
            <div class="course-urdu arabic-text">${c.urdu}</div>
            <p class="course-brief">${c.tagline}</p>
          </div>
          <span class="course-cta"><span>View Details &amp; Pricing</span><span>→</span></span>
        </a>
      `
      )
      .join("");
  }

  // 3. Render 3 Pricing Plans (each links to dedicated plan.html?p=<key>)
  const pricingGrid = document.getElementById("pricingGrid");
  if (pricingGrid && data) {
    pricingGrid.innerHTML = Object.entries(data.plans)
      .map(([key, p]) => {
        const isPop = key === "standard";
        return `
        <div class="card plan-card ${isPop ? "popular" : ""}">
          <div>
            ${isPop ? '<span class="popular-tag">⭐ Most Popular</span>' : ""}
            <h3 style="font-size:1.15rem;">${p.name}</h3>
            <p style="font-size:0.84rem;color:var(--muted);margin-top:4px;">${p.summary}</p>
            <div class="plan-price">
              <b class="plan-amt" data-inr="${p.inr}" data-usd="${p.usd}">${p.inr}</b>
              <span>/ month</span>
            </div>
            <ul class="plan-list">
              ${p.highlights.slice(0, 4).map((h) => `<li>${h}</li>`).join("")}
            </ul>
          </div>
          <a href="plan.html?p=${key}" class="${isPop ? "btn-gold" : "btn-outline"}" style="width:100%;">
            View What's Taught →
          </a>
        </div>
      `;
      })
      .join("");
  }

  // 3b. Render India Hubs & International Hubs (Tier 1 & Tier 2 -> city.html?city=<slug>)
  const indiaHubsGrid = document.getElementById("indiaHubsGrid");
  const hubsGrid = document.getElementById("internationalHubsGrid");
  if (data && data.internationalHubs) {
    const renderPills = (list) =>
      list
        .map(
          (h) => `
          <a href="city.html?city=${h.slug}" class="city-pill">
            <span aria-hidden="true">📍</span>
            <span>${h.city}</span>
            <span class="code">(${h.code} • ${h.tier})</span>
          </a>
        `
        )
        .join("");

    if (indiaHubsGrid) {
      indiaHubsGrid.innerHTML = renderPills(data.internationalHubs.filter((h) => h.code === "IN"));
    }
    if (hubsGrid) {
      hubsGrid.innerHTML = renderPills(data.internationalHubs.filter((h) => h.code !== "IN"));
    }
  }

  // 4. Currency Switcher (India ₹ <-> Global $)
  document.querySelectorAll(".currency-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const reg = btn.getAttribute("data-region");
      document.querySelectorAll(".currency-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".plan-amt").forEach((el) => {
        el.textContent = el.getAttribute(`data-${reg}`);
      });
    });
  });

  // 5. Scroll-Driven Young Qari + Child Reading Open Quran -> Child Closing Quran Animation
  const heroTrack = document.getElementById("heroScrollTrack");
  const svgQuranLeft = document.getElementById("svgQuranLeft");
  const svgQuranClosed = document.getElementById("svgQuranClosed");
  const svgNoorAura = document.getElementById("svgNoorAura");
  const hudBook3D = document.getElementById("hudBook3D");
  const scrollProgressFill = document.getElementById("scrollProgressFill");
  const scrollPercentText = document.getElementById("scrollPercentText");
  const bookStateBadge = document.getElementById("bookStateBadge");
  const lessonStatusLabel = document.getElementById("lessonStatusLabel");
  const hudTitle = document.getElementById("hudTitle");
  const hudSubtitle = document.getElementById("hudSubtitle");

  let ticking = false;
  let heroTop = 0;
  let heroRange = 1;
  let lastBucket = -1;

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function measure() {
    if (!heroTrack) return;
    const rect = heroTrack.getBoundingClientRect();
    heroTop = rect.top + (window.scrollY || window.pageYOffset);
    heroRange = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
  }

  function updateHeroScroll() {
    ticking = false;
    if (!heroTrack) return;
    const scrollY = window.scrollY || window.pageYOffset;
    const progress = clamp((scrollY - heroTop) / heroRange, 0, 1);
    const blend = clamp((progress - 0.08) / 0.76, 0, 1);

    // Physically fold the left Quran wing across onto the right wing & reveal closed cover
    if (svgQuranLeft && svgQuranClosed) {
      const scaleX = (1 - blend * 2).toFixed(3);
      svgQuranLeft.setAttribute("transform", `scale(${scaleX}, 1)`);
      svgQuranLeft.style.opacity = blend > 0.55 ? "0" : "1";
      svgQuranClosed.style.opacity = blend > 0.55 ? ((blend - 0.55) / 0.45).toFixed(3) : "0";
    }
    if (svgNoorAura) {
      svgNoorAura.style.opacity = clamp(1 - blend * 0.85, 0.15, 1).toFixed(2);
    }
    if (hudBook3D) {
      hudBook3D.style.setProperty("--close-progress", blend.toFixed(3));
    }

    const pct = Math.round(progress * 100);
    if (scrollProgressFill) scrollProgressFill.style.width = `${pct}%`;
    if (scrollPercentText) scrollPercentText.textContent = `${pct}%`;

    const bucket = blend < 0.35 ? 0 : blend < 0.8 ? 1 : 2;
    if (bucket !== lastBucket) {
      lastBucket = bucket;
      if (bucket === 0) {
        if (bookStateBadge) bookStateBadge.textContent = "📖 Quran Open";
        if (lessonStatusLabel) lessonStatusLabel.textContent = "Child Reciting with Teacher";
        if (hudTitle) hudTitle.textContent = "Sabaq in Progress — Tajweed";
        if (hudSubtitle) hudSubtitle.textContent = "Scroll down to complete Sabaq & close the Mushaf";
      } else if (bucket === 1) {
        if (bookStateBadge) bookStateBadge.textContent = "🤲 Closing Mushaf";
        if (lessonStatusLabel) lessonStatusLabel.textContent = "Closing Holy Quran";
        if (hudTitle) hudTitle.textContent = "Child Gently Closing the Quran";
        if (hudSubtitle) hudSubtitle.textContent = "Respectful Adab taught in every live class";
      } else {
        if (bookStateBadge) bookStateBadge.textContent = "✨ Sabaq Complete";
        if (lessonStatusLabel) lessonStatusLabel.textContent = "Lesson Completed";
        if (hudTitle) hudTitle.textContent = "Alhamdulillah! Lesson Completed";
        if (hudSubtitle) hudSubtitle.textContent = "Tap any course below for syllabus & pricing";
      }
    }
  }

  measure();
  updateHeroScroll();
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateHeroScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", () => {
    measure();
    updateHeroScroll();
  });

  // 6. Direct WhatsApp Admission Form -> +91 99176 35757
  const leadForm = document.getElementById("whatsappLeadForm");
  if (leadForm && data) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = [
        "السلام علیکم ورحمتہ اللہ وبرکاتہ",
        "*Free 3-Day Trial Inquiry (Iqra Online Quran Academy)*",
        `👤 Name: ${document.getElementById("studentName").value.trim()}`,
        `📱 Phone: ${document.getElementById("studentPhone").value.trim()}`,
        `📖 Course: ${document.getElementById("courseSelect").value}`,
        `🎓 Tutor: ${document.getElementById("studentCategory").value}`,
        `🌍 City/Country: ${document.getElementById("countryInput").value.trim()}`,
        "Please schedule my Free 3-Day Trial."
      ].join("\n");
      window.open(`https://wa.me/${data.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });
  }
})();

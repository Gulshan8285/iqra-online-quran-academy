/* ==========================================================================
   Jamia Islamia Arabia Tajweed-ul-Quran | High-Performance 60fps Engine
   - Zero-jank requestAnimationFrame scroll-driven Child Reading -> Closing Quran
   - Lightweight GPU-friendly Golden Noor Particle System (pauses off-screen)
   - Currency Toggle (INR ₹999 <-> International USD)
   - Direct WhatsApp Lead Form Submission (+91 99176 35757)
   ========================================================================== */

(function () {
  "use strict";

  const CLIENT_WHATSAPP = "919917635757";

  const siteHeader = document.getElementById("siteHeader");
  const heroTrack = document.getElementById("heroScrollTrack");
  const sceneOpenImg = document.getElementById("sceneOpenImg");
  const sceneClosedImg = document.getElementById("sceneClosedImg");
  const hudBook3D = document.getElementById("hudBook3D");
  const floatingAyatCloud = document.getElementById("floatingAyatCloud");
  const scrollProgressFill = document.getElementById("scrollProgressFill");
  const scrollPercentText = document.getElementById("scrollPercentText");
  const bookStateBadge = document.getElementById("bookStateBadge");
  const lessonStatusLabel = document.getElementById("lessonStatusLabel");
  const hudTitle = document.getElementById("hudTitle");
  const hudSubtitle = document.getElementById("hudSubtitle");

  const navLinks = document.querySelectorAll(".circle-menu-item");
  const sections = ["home", "courses", "women-facility", "teachers", "pricing", "admission"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let currentCloseProgress = 0;
  let heroInView = true;
  let scrollTicking = false;
  let lastStageBucket = -1;
  let lastScrolledHeader = false;
  let lastPct = -1;
  let lastActiveNav = "home";

  // Cache layout metrics to avoid layout thrashing on scroll
  let heroTop = 0;
  let heroScrollableDistance = 1;
  let sectionOffsets = [];

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function measureMetrics() {
    if (heroTrack) {
      const rect = heroTrack.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset;
      heroTop = rect.top + scrollY;
      heroScrollableDistance = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
    }
    sectionOffsets = sections.map((sec) => ({ id: sec.id, top: sec.offsetTop }));
  }

  function applyScrollFrame() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    const shouldScrollHeader = scrollY > 30;
    if (shouldScrollHeader !== lastScrolledHeader && siteHeader) {
      lastScrolledHeader = shouldScrollHeader;
      siteHeader.classList.toggle("scrolled", shouldScrollHeader);
    }

    if (heroTrack) {
      const scrolledInside = clamp(scrollY - heroTop, 0, heroScrollableDistance);
      const progress = clamp(scrolledInside / heroScrollableDistance, 0, 1);
      currentCloseProgress = progress;
      heroInView = scrollY < heroTop + heroTrack.offsetHeight + 100;

      if (heroInView) {
        const visualBlend = clamp((progress - 0.08) / 0.74, 0, 1);
        const scaleSubtle = 1 + visualBlend * 0.025;

        if (sceneOpenImg && sceneClosedImg) {
          sceneClosedImg.style.opacity = visualBlend.toFixed(3);
          const tf = `translate3d(0,0,0) scale(${scaleSubtle.toFixed(3)})`;
          sceneOpenImg.style.transform = tf;
          sceneClosedImg.style.transform = tf;
        }

        if (hudBook3D) {
          hudBook3D.style.setProperty("--close-progress", visualBlend.toFixed(3));
        }

        if (floatingAyatCloud) {
          const ayatOpacity = clamp(1 - visualBlend * 1.35, 0, 1);
          const ayatTranslate = visualBlend * 28;
          floatingAyatCloud.style.opacity = ayatOpacity.toFixed(2);
          floatingAyatCloud.style.transform = `translate3d(0,${ayatTranslate.toFixed(1)}px,0)`;
        }

        const pct = Math.round(progress * 100);
        if (pct !== lastPct) {
          lastPct = pct;
          if (scrollProgressFill) scrollProgressFill.style.width = `${pct}%`;
          if (scrollPercentText) scrollPercentText.textContent = `Lesson • ${pct}%`;
        }

        const stageBucket = visualBlend < 0.35 ? 0 : visualBlend < 0.8 ? 1 : 2;
        if (stageBucket !== lastStageBucket) {
          lastStageBucket = stageBucket;
          if (stageBucket === 0) {
            if (bookStateBadge) bookStateBadge.textContent = "📖 Quran Open";
            if (lessonStatusLabel) lessonStatusLabel.textContent = "Live 1-on-1 • Child Reciting with Teacher";
            if (hudTitle) hudTitle.textContent = "Sabaq in Progress — Tajweed & Makharij";
            if (hudSubtitle) hudSubtitle.textContent = "Scroll down gently to complete Sabaq & close the Mushaf";
          } else if (stageBucket === 1) {
            if (bookStateBadge) bookStateBadge.textContent = "🤲 Closing Mushaf";
            if (lessonStatusLabel) lessonStatusLabel.textContent = "Makharij Perfected • Closing Holy Quran";
            if (hudTitle) hudTitle.textContent = "Child Gently Closing the Holy Quran";
            if (hudSubtitle) hudSubtitle.textContent = "Respectful Adab taught in every 1-on-1 live session";
          } else {
            if (bookStateBadge) bookStateBadge.textContent = "✨ Sabaq Complete";
            if (lessonStatusLabel) lessonStatusLabel.textContent = "Alhamdulillah! Ready for Free Trial";
            if (hudTitle) hudTitle.textContent = "Alhamdulillah! Today's Lesson Completed";
            if (hudSubtitle) hudSubtitle.textContent = "Enroll below for 3 Free Live Trial Classes on Zoom / Meet";
          }
        }
      }
    }

    // Active Desktop Nav Pill
    const pos = scrollY + 180;
    let activeId = "home";
    for (let i = 0; i < sectionOffsets.length; i++) {
      if (sectionOffsets[i].top <= pos) activeId = sectionOffsets[i].id;
    }
    if (activeId !== lastActiveNav) {
      lastActiveNav = activeId;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
      });
    }
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(applyScrollFrame);
    }
  }

  measureMetrics();
  applyScrollFrame();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    measureMetrics();
    onScroll();
  });
  window.addEventListener("load", measureMetrics);

  /* ==========================================================================
     LIGHTWEIGHT 60FPS GOLDEN NOOR CANVAS (No per-frame gradient allocations!)
     ========================================================================== */
  const canvas = document.getElementById("noorCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const isMobile = window.matchMedia("(max-width: 640px)").matches;
    const count = isMobile ? 14 : 22;
    let particles = [];

    function resizeCanvas() {
      const bounds = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(260, Math.floor(bounds.width));
      canvas.height = Math.max(170, Math.floor(bounds.height));
    }

    function createParticle() {
      return {
        x: canvas.width * (0.34 + Math.random() * 0.32),
        y: canvas.height * (0.62 + Math.random() * 0.16),
        r: 1.5 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.3 + Math.random() * 0.6),
        alpha: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2
      };
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    for (let i = 0; i < count; i++) {
      const p = createParticle();
      p.y = canvas.height * (0.2 + Math.random() * 0.55);
      particles.push(p);
    }

    function renderParticles() {
      if (heroInView && !document.hidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const openIntensity = clamp(1 - currentCloseProgress * 0.78, 0.16, 1);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.phase += 0.025;
          p.x += p.vx + Math.sin(p.phase) * 0.14;
          p.y += p.vy * openIntensity;

          if (p.y < canvas.height * 0.12) {
            particles[i] = createParticle();
            continue;
          }

          const a = p.alpha * openIntensity;
          ctx.fillStyle = `rgba(253, 224, 71, ${(a * 0.32).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(254, 249, 195, ${a.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(renderParticles);
    }

    requestAnimationFrame(renderParticles);
  }

  /* ==========================================================================
     PRE-SELECT COURSE WHEN CLICKING ANY COURSE CARD
     ========================================================================== */
  const courseSelect = document.getElementById("courseSelect");
  document.querySelectorAll("[data-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetCourse = btn.getAttribute("data-course");
      if (!courseSelect || !targetCourse) return;
      for (const opt of courseSelect.options) {
        if (opt.value.toLowerCase().includes(targetCourse.toLowerCase().slice(0, 10))) {
          courseSelect.value = opt.value;
          break;
        }
      }
    });
  });

  /* ==========================================================================
     INDIA (₹ INR) <-> INTERNATIONAL ($ USD) PRICING SWITCHER
     ========================================================================== */
  const currencyBtns = document.querySelectorAll(".currency-btn");
  const priceAmounts = document.querySelectorAll(".plan-price .amount");

  currencyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const region = btn.getAttribute("data-region");
      currencyBtns.forEach((b) => b.classList.toggle("active", b === btn));
      priceAmounts.forEach((el) => {
        const val = el.getAttribute(`data-${region}`);
        if (val) el.textContent = val;
      });
    });
  });

  /* ==========================================================================
     FAQ ACCORDION
     ========================================================================== */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const ans = item.querySelector(".faq-answer");
    if (!btn || !ans) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("open");
        const otherAns = other.querySelector(".faq-answer");
        if (otherAns) otherAns.style.maxHeight = "0px";
      });
      if (!isOpen) {
        item.classList.add("open");
        ans.style.maxHeight = `${ans.scrollHeight + 24}px`;
      }
    });
  });

  /* ==========================================================================
     DIRECT WHATSAPP ADMISSION LEAD FORM -> +91 99176 35757
     ========================================================================== */
  const leadForm = document.getElementById("whatsappLeadForm");
  if (leadForm) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("studentName").value.trim();
      const phone = document.getElementById("studentPhone").value.trim();
      const course = document.getElementById("courseSelect").value;
      const category = document.getElementById("studentCategory").value;
      const country = document.getElementById("countryInput").value.trim();
      const prefTime = document.getElementById("preferredTime").value.trim() || "Flexible Timing";
      const notes = document.getElementById("extraNotes").value.trim() || "Requesting Free 3-Day Trial";

      const lines = [
        "السلام علیکم ورحمتہ اللہ وبرکاتہ",
        "*New Free 3-Day Trial Admission Inquiry*",
        "*(Jamia Islamia Arabia Tajweed-ul-Quran)*",
        "----------------------------------",
        `👤 *Name:* ${name}`,
        `📱 *Phone/WhatsApp:* ${phone}`,
        `📖 *Course:* ${course}`,
        `🎓 *Student & Tutor:* ${category}`,
        `🌍 *City/Country:* ${country}`,
        `⏰ *Preferred Time:* ${prefTime}`,
        `📝 *Notes:* ${notes}`,
        "----------------------------------",
        "Please schedule my Free 3-Day Trial Class. JazakAllahu Khairan!"
      ];

      const waUrl = `https://wa.me/${CLIENT_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
})();

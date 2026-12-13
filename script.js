/* ==========================================================================
   Prajwal Chandru — Portfolio Interactive Scripts
   Features:
   - Lightweight <canvas> particle network (pauses on hidden tabs & reduced motion)
   - Hero role typing animation
   - Profile photo "PC" fallback handler
   - Sticky glass navbar, mobile drawer & active link tracking
   - IntersectionObserver scroll fade-in & Bento hover spotlight
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  initAvatarFallback();
  initNavbar();
  initCertificates();
  initEducationProgress(reducedMotionQuery);
  initContactForm();
  initScrollReveal(reducedMotionQuery);
  initBentoSpotlight(reducedMotionQuery);
  initTypingAnimation(reducedMotionQuery);
  initParticleCanvas(reducedMotionQuery);
});

/**
 * Shows the gradient "PC" initials circle if assets/photo.jpg fails to load.
 */
function initAvatarFallback() {
  const frame = document.getElementById("avatar-frame");
  const img = document.getElementById("avatar-img");
  if (!frame || !img) return;

  const showFallback = () => frame.classList.add("is-fallback");

  img.addEventListener("error", showFallback);

  // Handle cached broken image states
  if (img.complete && img.naturalWidth === 0) {
    showFallback();
  }
}

/**
 * Handles sticky navbar appearance, mobile hamburger menu, and active link state.
 */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const toggleBtn = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  if (!navbar || !toggleBtn || !navMenu) return;

  const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle("is-open", isOpen);
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  };

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isExpanded);
  });

  // Close drawer when clicking a navigation link
  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  // Close drawer on Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
    }
  });

  // Close mobile drawer when resizing up to tablet/desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768) {
      setMenuOpen(false);
    }
  });

  // Update scrolled style and active section link
  const sectionMap = [
    { id: "hero", linkHref: "#hero" },
    { id: "about", linkHref: "#about" },
    { id: "skills", linkHref: "#skills" },
    { id: "projects", linkHref: "#projects" },
    { id: "education", linkHref: "#education" },
    { id: "contact", linkHref: "#contact" },
  ];

  const updateScrollState = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 16);

    const scrollMarker = window.scrollY + 140;
    let activeHref = "#hero";

    for (const item of sectionMap) {
      const el = document.getElementById(item.id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (scrollMarker >= top) {
          activeHref = item.linkHref;
        }
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === activeHref);
    });
  };

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();
}

/**
 * Fades in sections and bento tiles on scroll using IntersectionObserver.
 */
function initScrollReveal(reducedMotionQuery) {
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (revealEls.length === 0) return;

  const revealAll = () => {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  };

  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealAll();
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/**
 * Certificate catalog rendered into #cert-grid.
 * Add new certificates here using lowercase, space-free paths in assets/certificates/.
 */
const CERTIFICATES = [
  {
    title: "Networking Basics",
    issuer: "Cisco Networking Academy",
    date: "Nov 2025",
    image: "assets/certificates/networking-basics.webp",
    pdf: "assets/certificates/networking-basics.pdf",
  },
  {
    title: "Introduction to Modern AI",
    issuer: "Cisco Networking Academy",
    date: "Jan 2026",
    image: "assets/certificates/intro-to-modern-ai.webp",
    pdf: "assets/certificates/intro-to-modern-ai.pdf",
  },
  {
    title: "Sapthahacks'26 Participation",
    issuer: "Innovedge, Sapthagiri NPS University · 24-Hour Hackathon",
    date: "20 Nov 2026",
    image: "assets/certificates/sapthahacks-26.webp",
    pdf: "assets/certificates/sapthahacks-26.pdf",
  },
];

/**
 * Renders certificate cards using rendered page-1 image thumbnails, handles
 * missing images with a "Coming soon" placeholder, and opens an in-page lightbox.
 */
function initCertificates() {
  const grid = document.getElementById("cert-grid");
  if (!grid) return;

  const lightbox = setupCertificateLightbox(CERTIFICATES);
  const countPill = document.getElementById("cert-count-pill");
  if (countPill) {
    const count = CERTIFICATES.length;
    countPill.textContent = `${count} Verified Credential${count === 1 ? "" : "s"}`;
  }

  const getFileName = (path) => (path ? path.split("/").pop() : "certificate.pdf");

  const markComingSoon = (card) => {
    const thumb = card.querySelector(".cert-thumb");
    const viewBtn = card.querySelector(".cert-btn-view");
    const actions = card.querySelector(".cert-actions");

    if (thumb) {
      thumb.innerHTML = `<span class="cert-coming-soon"><span aria-hidden="true">✦</span> Coming soon</span>`;
    }
    if (viewBtn) {
      viewBtn.remove();
    }
    if (actions && actions.children.length === 0) {
      actions.innerHTML = `<span class="cert-status-pill">Coming soon</span>`;
    }
  };

  grid.innerHTML = "";

  CERTIFICATES.forEach((cert, index) => {
    const card = document.createElement("article");
    card.className = "cert-card";

    const hasImage = Boolean(cert.image && cert.image.trim());
    const hasPdf = Boolean(cert.pdf && cert.pdf.trim());

    const thumbEl = document.createElement("div");
    thumbEl.className = "cert-thumb";

    if (!hasImage) {
      thumbEl.innerHTML = `<span class="cert-coming-soon"><span aria-hidden="true">✦</span> Coming soon</span>`;
    } else {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "cert-thumb-btn";
      thumbBtn.setAttribute("aria-label", `View ${cert.title} certificate`);

      const img = document.createElement("img");
      img.className = "cert-thumb-img";
      img.src = cert.image;
      img.alt = `${cert.title} certificate`;
      img.loading = "lazy";
      img.addEventListener("error", () => markComingSoon(card));

      const hint = document.createElement("span");
      hint.className = "cert-thumb-hint";
      hint.textContent = "View";

      thumbBtn.append(img, hint);
      thumbBtn.addEventListener("click", () => lightbox.open(index, thumbBtn));
      thumbEl.appendChild(thumbBtn);
    }

    const bodyEl = document.createElement("div");
    bodyEl.className = "cert-body";

    const titleEl = document.createElement("h4");
    titleEl.className = "cert-name";
    titleEl.textContent = cert.title;

    const issuerEl = document.createElement("span");
    issuerEl.className = "cert-issuer";
    issuerEl.textContent = cert.issuer;

    const dateEl = document.createElement("span");
    dateEl.className = "cert-date";
    dateEl.textContent = cert.date;

    bodyEl.append(titleEl, issuerEl, dateEl);

    const actionsEl = document.createElement("div");
    actionsEl.className = "cert-actions";

    if (hasImage) {
      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "cert-btn cert-btn-view";
      viewBtn.setAttribute("aria-label", `View ${cert.title}`);
      viewBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span>View</span>
      `;
      viewBtn.addEventListener("click", () => lightbox.open(index, viewBtn));
      actionsEl.appendChild(viewBtn);
    }

    if (hasPdf) {
      const downloadLink = document.createElement("a");
      downloadLink.className = "cert-btn cert-btn-download";
      downloadLink.href = cert.pdf;
      downloadLink.setAttribute("download", getFileName(cert.pdf));
      downloadLink.setAttribute("aria-label", `Download ${cert.title} PDF`);
      downloadLink.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Download</span>
      `;
      actionsEl.appendChild(downloadLink);
    }

    if (!hasImage && !hasPdf) {
      actionsEl.innerHTML = `<span class="cert-status-pill">Coming soon</span>`;
    }

    card.append(thumbEl, bodyEl, actionsEl);
    grid.appendChild(card);
  });
}

/**
 * Controls the in-page certificate lightbox modal:
 * - Close via X button, Escape key, or clicking outside the dialog
 * - Previous/Next buttons and Left/Right arrow keys
 * - Click-to-zoom image preview
 * - Focus trap while open and focus restoration on close
 */
function setupCertificateLightbox(certificates) {
  const lightbox = document.getElementById("cert-lightbox");
  const dialog = document.getElementById("lightbox-dialog");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const prevMobileBtn = document.getElementById("lightbox-prev-mobile");
  const nextMobileBtn = document.getElementById("lightbox-next-mobile");
  const mediaEl = document.getElementById("lightbox-media");
  const imgEl = document.getElementById("lightbox-img");
  const titleEl = document.getElementById("lightbox-title");
  const metaEl = document.getElementById("lightbox-meta");
  const counterEl = document.getElementById("lightbox-counter");
  const downloadEl = document.getElementById("lightbox-download");

  if (!lightbox || !dialog || !closeBtn || !mediaEl || !imgEl || !titleEl || !metaEl) {
    return { open: () => {} };
  }

  let currentIndex = 0;
  let lastTrigger = null;

  const getFileName = (path) => (path ? path.split("/").pop() : "certificate.pdf");

  const resetZoom = () => {
    mediaEl.classList.remove("is-zoomed");
    mediaEl.scrollTop = 0;
    mediaEl.scrollLeft = 0;
  };

  const renderSlide = (index) => {
    const total = certificates.length;
    if (total === 0) return;

    currentIndex = ((index % total) + total) % total;
    const cert = certificates[currentIndex];

    resetZoom();
    imgEl.src = cert.image || "";
    imgEl.alt = `${cert.title} certificate`;
    titleEl.textContent = cert.title;
    metaEl.textContent = `${cert.issuer} · ${cert.date}`;

    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${total}`;
    }

    if (downloadEl) {
      if (cert.pdf) {
        downloadEl.href = cert.pdf;
        downloadEl.setAttribute("download", getFileName(cert.pdf));
        downloadEl.hidden = false;
      } else {
        downloadEl.hidden = true;
      }
    }
  };

  const getFocusableElements = () =>
    Array.from(
      dialog.querySelectorAll(
        'button:not([disabled]), a[href]:not([hidden]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);

  const close = () => {
    lightbox.hidden = true;
    resetZoom();
    imgEl.src = "";
    imgEl.alt = "";
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const open = (index, triggerEl) => {
    lastTrigger = triggerEl || document.activeElement;
    renderSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  const showPrev = () => renderSlide(currentIndex - 1);
  const showNext = () => renderSlide(currentIndex + 1);

  closeBtn.addEventListener("click", close);
  if (prevBtn) prevBtn.addEventListener("click", showPrev);
  if (nextBtn) nextBtn.addEventListener("click", showNext);
  if (prevMobileBtn) prevMobileBtn.addEventListener("click", showPrev);
  if (nextMobileBtn) nextMobileBtn.addEventListener("click", showNext);

  // Toggle zoom when clicking the certificate image
  imgEl.addEventListener("click", () => {
    mediaEl.classList.toggle("is-zoomed");
  });

  // Close when clicking outside the modal dialog
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      close();
    }
  });

  // Keyboard navigation, Escape close, and Tab focus trap
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPrev();
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showNext();
      return;
    }

    if (event.key === "Tab") {
      const focusable = getFocusableElements();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  return { open, close };
}

/**
 * Animates Education progress bars when scrolled into view.
 * Respects prefers-reduced-motion by filling immediately.
 */
function initEducationProgress(reducedMotionQuery) {
  const bars = Array.from(document.querySelectorAll(".edu-progress-fill"));
  if (bars.length === 0) return;

  const fillBar = (bar) => {
    const target = Number(bar.dataset.progress || 0);
    bar.style.width = `${Math.max(0, Math.min(100, target))}%`;
  };

  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    bars.forEach(fillBar);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fillBar(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.25,
    }
  );

  bars.forEach((bar) => observer.observe(bar));

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", () => {
      if (reducedMotionQuery.matches) {
        bars.forEach(fillBar);
      }
    });
  }
}

/**
 * Tracks pointer position on Bento tiles for a subtle Gemini radial glow.
 */
function initBentoSpotlight(reducedMotionQuery) {
  if (reducedMotionQuery.matches) return;

  const tiles = document.querySelectorAll(".bento-tile");
  tiles.forEach((tile) => {
    tile.addEventListener("pointermove", (event) => {
      const rect = tile.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      tile.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
      tile.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
    });
  });
}

/**
 * Cycles through hero roles with a smooth typing animation.
 * Respects prefers-reduced-motion by keeping static text.
 */
function initTypingAnimation(reducedMotionQuery) {
  const target = document.getElementById("typed-role");
  if (!target) return;

  const roles = [
    "AI & ML Student",
    "Hackathon Participant",
    "Aspiring Software Developer",
  ];

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = true;
  let timerId = null;

  const clearTimer = () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  };

  const step = () => {
    if (reducedMotionQuery.matches || document.visibilityState === "hidden") {
      return;
    }

    const currentRole = roles[roleIndex];

    if (!isDeleting) {
      charIndex += 1;
      target.textContent = currentRole.slice(0, charIndex);

      if (charIndex === currentRole.length) {
        isDeleting = true;
        timerId = window.setTimeout(step, 1800);
        return;
      }
      timerId = window.setTimeout(step, 68);
    } else {
      charIndex -= 1;
      target.textContent = currentRole.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        timerId = window.setTimeout(step, 340);
        return;
      }
      timerId = window.setTimeout(step, 38);
    }
  };

  const syncMotionPreference = () => {
    clearTimer();
    if (reducedMotionQuery.matches) {
      target.textContent = roles[0];
    } else if (document.visibilityState === "visible") {
      timerId = window.setTimeout(step, 1600);
    }
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      clearTimer();
    } else {
      syncMotionPreference();
    }
  });

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", syncMotionPreference);
  }

  syncMotionPreference();
}

/**
 * Renders a lightweight glowing particle network on <canvas>.
 * - ~60 particles on desktop, fewer (~26) on mobile
 * - Connects nearby particles with faint lines
 * - Pauses automatically when the browser tab is hidden
 * - Disables animation when prefers-reduced-motion is enabled
 */
function initParticleCanvas(reducedMotionQuery) {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const palette = [
    "rgba(66, 133, 244, 0.85)",  // Gemini Blue
    "rgba(155, 114, 203, 0.85)", // Gemini Purple
    "rgba(217, 101, 112, 0.8)",  // Gemini Pink
  ];

  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrameId = null;
  let resizeTimer = null;

  const getConfig = () => {
    const isMobile = window.innerWidth < 768;
    return {
      count: isMobile ? 26 : 60,
      linkDistance: isMobile ? 95 : 130,
      maxSpeed: isMobile ? 0.25 : 0.34,
    };
  };

  const createParticles = () => {
    const { count, maxSpeed } = getConfig();
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * maxSpeed * 2,
      vy: (Math.random() - 0.5) * maxSpeed * 2,
      radius: 1.4 + Math.random() * 1.8,
      color: palette[idx % palette.length],
    }));
  };

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  };

  const stopAnimation = () => {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };

  const clearCanvas = () => {
    ctx.clearRect(0, 0, width, height);
  };

  const drawFrame = () => {
    if (reducedMotionQuery.matches || document.visibilityState === "hidden") {
      stopAnimation();
      return;
    }

    const { linkDistance } = getConfig();
    const maxDistSq = linkDistance * linkDistance;

    clearCanvas();

    // Update positions and draw glowing dots
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      // Wrap smoothly around viewport edges
      if (p.x < -10) p.x = width + 10;
      else if (p.x > width + 10) p.x = -10;

      if (p.y < -10) p.y = height + 10;
      else if (p.y > height + 10) p.y = -10;

      // Connect nearby particles with faint lines
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < maxDistSq) {
          const alpha = (1 - Math.sqrt(distSq) / linkDistance) * 0.18;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(155, 114, 203, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      // Draw glowing particle dot
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();
    }

    animationFrameId = window.requestAnimationFrame(drawFrame);
  };

  const updateParticleState = () => {
    stopAnimation();
    if (reducedMotionQuery.matches) {
      clearCanvas();
      return;
    }
    if (document.visibilityState === "visible") {
      animationFrameId = window.requestAnimationFrame(drawFrame);
    }
  };

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeCanvas();
      if (reducedMotionQuery.matches) {
        clearCanvas();
      }
    }, 150);
  });

  document.addEventListener("visibilitychange", updateParticleState);

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", updateParticleState);
  }

  resizeCanvas();
  updateParticleState();
}

/**
 * Validates and submits the Netlify contact form via fetch without reloading.
 */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("contact-submit");
  const statusEl = document.getElementById("form-status");
  if (!form || !submitBtn || !statusEl) return;

  const submitLabel = submitBtn.querySelector(".submit-label");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const fields = [
    {
      input: document.getElementById("first-name"),
      error: document.getElementById("first-name-error"),
      validate: (val) => (val ? "" : "Please enter your first name."),
    },
    {
      input: document.getElementById("last-name"),
      error: document.getElementById("last-name-error"),
      validate: (val) => (val ? "" : "Please enter your last name."),
    },
    {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate: (val) => {
        if (!val) return "Please enter your email address.";
        if (!emailPattern.test(val)) return "Please enter a valid email address.";
        return "";
      },
    },
    {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate: (val) => (val ? "" : "Please enter a message."),
    },
  ];

  const setFieldError = (field, message) => {
    if (!field.input || !field.error) return;
    field.error.textContent = message;
    if (message) {
      field.input.setAttribute("aria-invalid", "true");
    } else {
      field.input.removeAttribute("aria-invalid");
    }
  };

  // Clear inline error as soon as the user corrects a field
  fields.forEach((field) => {
    if (!field.input) return;
    field.input.addEventListener("input", () => {
      if (field.input.getAttribute("aria-invalid") === "true") {
        const msg = field.validate(field.input.value.trim());
        setFieldError(field, msg);
      }
    });
  });

  const showStatus = (type, message, includeEmailLink = false) => {
    statusEl.className = `form-status ${type === "success" ? "is-success" : "is-error"}`;
    statusEl.textContent = message;
    if (includeEmailLink) {
      statusEl.append(" ");
      const link = document.createElement("a");
      link.href = "mailto:prajwalchandru03@gmail.com";
      link.className = "direct-email-link";
      link.textContent = "prajwalchandru03@gmail.com";
      statusEl.appendChild(link);
    }
    statusEl.hidden = false;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusEl.hidden = true;

    let firstInvalid = null;
    fields.forEach((field) => {
      if (!field.input) return;
      const err = field.validate(field.input.value.trim());
      setFieldError(field, err);
      if (err && !firstInvalid) {
        firstInvalid = field.input;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const firstName = fields[0].input ? fields[0].input.value.trim() : "there";
    const encodedBody = new URLSearchParams(new FormData(form)).toString();

    submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = "Sending...";

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encodedBody,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      form.reset();
      fields.forEach((field) => setFieldError(field, ""));
      showStatus("success", `Thank you, ${firstName}! Your message has been sent.`);
    } catch (_err) {
      showStatus(
        "error",
        "Something went wrong while sending your message. Please try again or email me directly at",
        true
      );
    } finally {
      submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = "Submit Inquiry";
    }
  });
}

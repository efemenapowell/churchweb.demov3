/* ============================================================
   BLESSED TANSI CATHOLIC CHURCH — main.js
   Anime.js-powered animations: hero entrance, scroll reveals,
   staggered pillars, side slide-ins, navbar shrink, gallery
   crossfade on scroll.
   ============================================================ */

(function () {
  "use strict";

  /* If Anime.js failed to load (CDN blocked/offline), every hidden element
     must still become visible — never ship a blank page. */
  var hasAnime = typeof window.anime === "function";

  /* ---------- Helpers ---------- */
  function onReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  /* Force-reveal everything if anime is unavailable */
  function forceRevealAll() {
    var hidden = document.querySelectorAll("[data-reveal], .hero-logo, .hero-eyebrow, .hero-title, .hero-sub, .hero-ctas, .hero-scroll, .hero-bg, .pillar, .gallery-item");
    hidden.forEach(function (el) {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  if (!hasAnime) {
    onReady(function () {
      forceRevealAll();
      /* still keep navbar behavior + form demo working */
      updateNavbar();
      document.body.classList.add("page-ready");
    });
    /* expose later functions after this branch anyway */
  }

  /* ---------- Navbar: sticky shrink + shadow on scroll ---------- */
  var navbar = document.getElementById("navbar");

  function updateNavbar() {
    if (!navbar) return;
    if (window.scrollY > 24) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  /* Debounced scroll handler for smoothness */
  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      updateNavbar();
      scrollTicking = false;
    });
  }

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  function closeMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Active nav link by current page (multi-page site) ---------- */
  function updateActiveLink() {
    var path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-link, .footer-col a").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split("#")[0] || "index.html";
      a.classList.toggle("current", href === path || (href === "index.html" && path === ""));
    });
  }

  /* ---------- Scroll progress bar ---------- */
  var progressBar = document.querySelector(".scroll-progress");
  function updateProgress() {
    if (!progressBar) return;
    var h = document.documentElement;
    var scrollable = h.scrollHeight - h.clientHeight;
    var pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = pct + "%";
  }

  /* ---------- Drifting light motes (hero / page-hero ambience) ---------- */
  function spawnMotes() {
    document.querySelectorAll(".motes").forEach(function (host) {
      var count = window.innerWidth < 700 ? 10 : 18;
      for (var i = 0; i < count; i++) {
        var m = document.createElement("span");
        m.className = "mote";
        var size = (Math.random() * 3.5 + 2).toFixed(1);
        m.style.setProperty("--mote-size", size + "px");
        m.style.setProperty("--mote-duration", (10 + Math.random() * 10).toFixed(1) + "s");
        m.style.setProperty("--mote-delay", (Math.random() * -18).toFixed(1) + "s");
        m.style.setProperty("--mote-drift", (Math.random() * 60 - 30).toFixed(0) + "px");
        m.style.setProperty("--mote-opacity", (0.35 + Math.random() * 0.45).toFixed(2));
        m.style.left = (Math.random() * 100).toFixed(1) + "%";
        host.appendChild(m);
      }
    });
  }

  /* ---------- Ornamental dividers: draw stroke when scrolled into view ---------- */
  var dividers = Array.prototype.slice.call(document.querySelectorAll(".divider"));
  function revealDividers() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    dividers.forEach(function (d) {
      if (d.classList.contains("in-view")) return;
      var rect = d.getBoundingClientRect();
      if (rect.top < vh * 0.9 && rect.bottom > 0) d.classList.add("in-view");
    });
  }

  /* ---------- Animated counters (About "facts") ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count-to]"));
  var countersDone = {};
  function revealCounters() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    counters.forEach(function (el, i) {
      if (countersDone[i]) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.9 && rect.bottom > 0) {
        countersDone[i] = true;
        var target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
        if (!hasAnime) { el.textContent = target; return; }
        var obj = { val: 0 };
        anime({
          targets: obj,
          val: target,
          duration: 1100,
          easing: "easeOutCubic",
          round: 1,
          update: function () { el.textContent = obj.val; }
        });
      }
    });
  }

  /* ---------- Gallery lightbox ---------- */
  function initLightbox() {
    var lb = document.getElementById("lightbox");
    if (!lb) return;
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector(".lightbox-caption");
    var closeBtn = lb.querySelector(".lightbox-close");

    function open(src, alt, caption) {
      lbImg.setAttribute("src", src);
      lbImg.setAttribute("alt", alt || "");
      if (lbCap) lbCap.textContent = caption || "";
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }

    document.querySelectorAll(".gallery-item").forEach(function (item) {
      item.addEventListener("click", function () {
        var baseImg = item.querySelector(".gallery-img img:not(.img-hover)");
        var caption = item.querySelector("figcaption");
        if (baseImg) open(baseImg.getAttribute("src"), baseImg.getAttribute("alt"), caption ? caption.textContent : "");
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* ---------- Scroll reveal with Anime.js ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  function animateReveal(el) {
    var dir = el.getAttribute("data-reveal") || "up";
    var dist = 36;
    var from = {};

    if (dir === "left") {
      from = { translateX: dist, opacity: 0 };
    } else if (dir === "right") {
      from = { translateX: -dist, opacity: 0 };
    } else {
      from = { translateY: dist, opacity: 0 };
    }

    if (!hasAnime) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    /* Let CSS keep the element hidden until animation runs */
    el.style.opacity = "0";

    anime({
      targets: el,
      ...from,
      translateX: 0,
      translateY: 0,
      opacity: 1,
      duration: 900,
      easing: "easeOutCubic",
      begin: function () {
        /* remove the CSS-hidden state so anime takes over cleanly */
        el.style.opacity = "";
      }
    });
  }

  var revealed = {};

  function revealOnScroll() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      if (revealed[el.dataset.revealId]) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.9 && rect.bottom > 0) {
        revealed[el.dataset.revealId] = true;
        animateReveal(el);
      }
    });
  }

  /* Assign stable ids to reveal elements for the `revealed` map */
  revealEls.forEach(function (el, i) {
    el.dataset.revealId = "r" + i;
  });

  /* ---------- Staggered groups (pillars, gallery items) ---------- */
  var staggerGroups = [];

  function groupStagger() {
    document.querySelectorAll("[data-stagger]").forEach(function (el) {
      if (revealed[el.dataset.revealId]) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < (window.innerHeight || document.documentElement.clientHeight) * 0.9 && rect.bottom > 0) {
        revealed[el.dataset.revealId] = true;
        staggerGroups.push(el);
      }
    });

    if (staggerGroups.length) {
      var targets = staggerGroups.slice();
      staggerGroups = [];
      anime({
        targets: targets,
        translateY: 40,
        opacity: [0, 1],
        duration: 800,
        delay: anime.stagger(110),
        easing: "easeOutCubic",
        begin: function () {
          targets.forEach(function (el) {
            el.style.opacity = "";
          });
        }
      });
    }
  }

  /* ---------- Hero entrance sequence ---------- */
  function playHero() {
    var heroBg = document.getElementById("heroBg");
    var heroLogo = document.getElementById("heroLogo");
    var heroEyebrow = document.getElementById("heroEyebrow");
    var heroTitle = document.getElementById("heroTitle");
    var heroSub = document.getElementById("heroSub");
    var heroCtas = document.getElementById("heroCtas");
    var heroScroll = document.getElementById("heroScroll");

    if (!hasAnime) {
      [heroBg, heroLogo, heroEyebrow, heroTitle, heroSub, heroCtas, heroScroll].forEach(function (el) {
        if (el) el.style.opacity = "1";
      });
      return;
    }

    var tl = anime.timeline({
      easing: "easeOutCubic",
      autoplay: true
    });

    /* 1. Background photo slowly fades in with a gentle scale settle */
    tl.add({
      targets: heroBg,
      opacity: [0, 1],
      scale: [1.08, 1.0],
      duration: 1800,
      easing: "easeOutQuart"
    }, 0);

    /* 2. Logo: subtle fade + scale entrance (NO rotation) */
    tl.add({
      targets: heroLogo,
      opacity: [0, 1],
      scale: [0.86, 1],
      duration: 900,
      easing: "easeOutCubic"
    }, 350);

    /* 3. Eyebrow + title rise into place */
    tl.add({
      targets: heroEyebrow,
      opacity: [0, 1],
      translateY: [18, 0],
      duration: 800,
      easing: "easeOutCubic"
    }, 550);

    tl.add({
      targets: heroTitle,
      opacity: [0, 1],
      translateY: [26, 0],
      duration: 1000,
      easing: "easeOutCubic"
    }, 700);

    tl.add({
      targets: heroSub,
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 900,
      easing: "easeOutCubic"
    }, 950);

    /* 4. CTA buttons + scroll hint */
    tl.add({
      targets: heroCtas,
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 800,
      easing: "easeOutCubic"
    }, 1150);

    tl.add({
      targets: heroScroll,
      opacity: [0, 1],
      duration: 900,
      easing: "easeOutCubic"
    }, 1500);
  }

  /* ---------- Gallery crossfade on scroll ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var galleryDone = {};

  function crossfadeGallery() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    galleryItems.forEach(function (item) {
      if (galleryDone[item.dataset.revealId]) return;
      var rect = item.getBoundingClientRect();
      if (rect.top < vh * 0.92 && rect.bottom > 0) {
        galleryDone[item.dataset.revealId] = true;
        /* Gentle crossfade-in of the figure once visible */
        anime({
          targets: item,
          opacity: [0, 1],
          translateY: [24, 0],
          duration: 900,
          delay: galleryItems.indexOf(item) * 90,
          easing: "easeOutCubic",
          begin: function () {
            item.style.opacity = "";
          }
        });
      }
    });
  }

  /* ---------- Demo contact form ---------- */
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = contactForm.querySelector('button[type="submit"]');
      var note = contactForm.querySelector(".form-note");
      var original = btn ? btn.textContent : "";

      if (btn) {
        btn.textContent = "Message sent ✓ (demo)";
        btn.disabled = true;
        btn.style.opacity = "0.85";
      }
      if (note) note.textContent = "Thanks for reaching out! This is a demo site — no message was actually sent.";

      setTimeout(function () {
        if (btn) {
          btn.textContent = original;
          btn.disabled = false;
          btn.style.opacity = "";
        }
        if (note) note.textContent = "This is a demo form — messages are not sent.";
        contactForm.reset();
      }, 3200);
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Boot ---------- */
  onReady(function () {
    playHero();
    updateNavbar();
    updateActiveLink();
    spawnMotes();
    initLightbox();

    /* Fade the page in once markup + fonts have settled */
    requestAnimationFrame(function () {
      document.body.classList.add("page-ready");
    });

    function onScrollExtra() {
      updateProgress();
      revealDividers();
      revealCounters();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", revealOnScroll, { passive: true });
    window.addEventListener("scroll", groupStagger, { passive: true });
    window.addEventListener("scroll", crossfadeGallery, { passive: true });
    window.addEventListener("scroll", onScrollExtra, { passive: true });
    window.addEventListener("resize", updateNavbar, { passive: true });

    revealOnScroll();
    groupStagger();
    crossfadeGallery();
    updateActiveLink();
    onScrollExtra();

    /* Safety net: a few seconds after load, force-reveal anything that is
       IN the viewport but still hidden (missed reveal, blocked CDN).
       Below-fold content keeps its scroll-reveal effect. */
    setTimeout(function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      function inView(el) {
        var r = el.getBoundingClientRect();
        return r.top < vh * 0.95 && r.bottom > 0;
      }
      function reveal(el) {
        if (inView(el) && (el.style.opacity === "0" || parseFloat(getComputedStyle(el).opacity) === 0)) {
          el.style.opacity = "1";
          el.style.transform = "none";
        }
      }
      revealEls.forEach(reveal);
      galleryItems.forEach(reveal);
      [heroEl("heroLogo"), heroEl("heroEyebrow"), heroEl("heroTitle"), heroEl("heroSub"), heroEl("heroCtas"), heroEl("heroScroll"), heroEl("heroBg")].forEach(function (el) {
        if (el) reveal(el);
      });
    }, 3000);
  });

  function heroEl(id) {
    return document.getElementById(id);
  }
})();
/* Sauradeep Paul — Lightweight interactions, scroll progress & parallax (zero deps) */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sticky header state + hairline scroll progress rail
  var header = document.querySelector(".site-header");
  var updateScrollChrome = function () {
    var scrollY = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 12);
    }
    var doc = document.documentElement;
    var maxScroll = doc.scrollHeight - window.innerHeight;
    var progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    doc.style.setProperty("--scroll-progress", progress.toFixed(4));
  };

  // GPU-accelerated multi-plane parallax engine
  var parallaxNodes = Array.prototype.slice.call(
    document.querySelectorAll("[data-parallax-speed]")
  );
  var updateParallax = function () {
    if (prefersReduced || !parallaxNodes.length) return;
    var vh = window.innerHeight || 800;
    var wideScreen = window.innerWidth > 820;

    parallaxNodes.forEach(function (el) {
      var mode = el.getAttribute("data-parallax-mode") || "scroll";
      var speed = parseFloat(el.getAttribute("data-parallax-speed") || "0");
      var cssVar = el.getAttribute("data-parallax-var");

      if (el.hasAttribute("data-parallax-desktop-only") && !wideScreen) {
        if (cssVar) {
          el.style.removeProperty(cssVar);
        } else {
          el.style.transform = "";
        }
        return;
      }

      var offset = 0;
      if (mode === "hero") {
        offset = (window.scrollY || 0) * speed;
      } else {
        var rect = el.getBoundingClientRect();
        var center = rect.top + rect.height * 0.5;
        offset = (center - vh * 0.5) * speed;
      }

      // Clamp subtle drift so layers never collide unpredictably
      offset = Math.max(-72, Math.min(72, offset));

      if (cssVar) {
        el.style.setProperty(cssVar, offset.toFixed(2) + "px");
      } else {
        el.style.transform = "translate3d(0, " + offset.toFixed(2) + "px, 0)";
      }
    });
  };

  var rafPending = false;
  var onScrollOrResize = function () {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(function () {
      updateScrollChrome();
      updateParallax();
      rafPending = false;
    });
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  updateScrollChrome();
  updateParallax();

  // Cursor-tracking radial sheen on bento cards
  var bentoCards = document.querySelectorAll(".bento-card");
  if (!prefersReduced && bentoCards.length) {
    bentoCards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - rect.left + "px");
        card.style.setProperty("--my", e.clientY - rect.top + "px");
      });
    });
  }

  // Mobile navigation drawer
  var menuBtn = document.getElementById("menu-toggle");
  var mobileNav = document.getElementById("nav-mobile");
  if (menuBtn && mobileNav) {
    var iconMenu = menuBtn.querySelector(".icon-menu");
    var iconClose = menuBtn.querySelector(".icon-close");

    var setMenuOpen = function (open) {
      mobileNav.classList.toggle("is-open", open);
      mobileNav.setAttribute("aria-hidden", String(!open));
      menuBtn.setAttribute("aria-expanded", String(open));
      if (iconMenu) iconMenu.style.display = open ? "none" : "block";
      if (iconClose) iconClose.style.display = open ? "block" : "none";
    };

    menuBtn.addEventListener("click", function () {
      var expanded = menuBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // Gentle scroll reveal
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length && !prefersReduced) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Artwork Lightbox (Creative Showcase)
  var galleryItems = Array.prototype.slice
    .call(document.querySelectorAll("[data-lightbox-index]"))
    .sort(function (a, b) {
      return (
        parseInt(a.getAttribute("data-lightbox-index"), 10) -
        parseInt(b.getAttribute("data-lightbox-index"), 10)
      );
    });
  var lightbox = document.getElementById("lightbox");
  if (galleryItems.length && lightbox) {
    var lbImg = document.getElementById("lightbox-img");
    var lbCounter = document.getElementById("lightbox-counter");
    var lbClose = document.getElementById("lightbox-close");
    var lbPrev = document.getElementById("lightbox-prev");
    var lbNext = document.getElementById("lightbox-next");
    var currentIndex = 0;
    var lastFocused = null;

    var showSlide = function (index) {
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[currentIndex];
      var src = item.getAttribute("data-full-src");
      var alt = item.getAttribute("data-alt") || "";
      lbImg.src = src;
      lbImg.alt = alt;
      lbCounter.textContent = currentIndex + 1 + " / " + galleryItems.length;
    };

    var openLightbox = function (index) {
      lastFocused = document.activeElement;
      showSlide(index);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (lbClose) lbClose.focus();
    };

    var closeLightbox = function () {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    galleryItems.forEach(function (btn) {
      var idx = parseInt(btn.getAttribute("data-lightbox-index"), 10);
      btn.addEventListener("click", function () {
        openLightbox(isNaN(idx) ? 0 : idx);
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { showSlide(currentIndex - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { showSlide(currentIndex + 1); });

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
      if (e.key === "ArrowRight") showSlide(currentIndex + 1);
    });
  }

  // Copy email button (Contact page)
  var copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    var defaultLabel = copyBtn.textContent;
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      if (!email) return;
      var confirmCopy = function () {
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () {
          copyBtn.textContent = defaultLabel;
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(confirmCopy).catch(function () {});
      }
    });
  }
})();

/* Sauradeep Paul — Lightweight interactions (no dependencies) */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  // Sticky header border state
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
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
  if ("IntersectionObserver" in window && reveals.length) {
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
  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll("[data-lightbox-index]")
  );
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

    galleryItems.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        openLightbox(idx);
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () {
            copyBtn.textContent = defaultLabel;
          }, 1800);
        });
      }
    });
  }

  // Dismissible cookie banner (persisted in localStorage)
  var cookieBanner = document.getElementById("cookie-banner");
  var cookieAccept = document.getElementById("cookie-accept");
  if (cookieBanner && cookieAccept) {
    var key = "sauradeep_cookie_accepted";
    try {
      if (!window.localStorage.getItem(key)) {
        cookieBanner.classList.add("is-visible");
      }
      cookieAccept.addEventListener("click", function () {
        window.localStorage.setItem(key, "1");
        cookieBanner.classList.remove("is-visible");
      });
    } catch (_err) {
      cookieBanner.classList.add("is-visible");
      cookieAccept.addEventListener("click", function () {
        cookieBanner.classList.remove("is-visible");
      });
    }
  }
})();

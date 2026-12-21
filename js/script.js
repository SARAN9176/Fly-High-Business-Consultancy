document.documentElement.classList.add('js');

/* ============================================================
   FLY HIGH — SITE CONFIGURATION (edit these before launch)
   ------------------------------------------------------------
   whatsappNumber : country code + number, digits only.
                    e.g. "919876543210" for India.
                    Leave "" until the real number is ready —
                    the site will prompt visitors to use the form.
   email / phone / address : shown in Contact + footer.
                    Leave "" to keep the "to be added" text.
   ============================================================ */
var SITE_CONFIG = {
  whatsappNumber: "",
  email: "",
  phone: "",
  address: ""
};

(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Apply config text where provided */
  ["email", "phone", "address"].forEach(function (key) {
    if (SITE_CONFIG[key]) {
      document.querySelectorAll('[data-config="' + key + '"]').forEach(function (el) {
        el.textContent = SITE_CONFIG[key];
      });
    }
  });
  if (SITE_CONFIG.whatsappNumber) {
    var note = document.getElementById("whatsappNote");
    if (note) note.textContent = "Opens WhatsApp with your enquiry pre-filled.";
  }
  document.getElementById("year").textContent = new Date().getFullYear();

  /* Toast */
  var toast = document.getElementById("toast"), toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4200);
  }

  /* Header state + mobile menu */
  var header = document.getElementById("siteHeader");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = document.getElementById("menuBtn");
  var mobileMenu = document.getElementById("mobileMenu");
  menuBtn.addEventListener("click", function () {
    var open = mobileMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) header.classList.add("scrolled");
  });
  mobileMenu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      mobileMenu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Open menu");
    });
  });

  /* Apple-style mega menus: hover / focus to open, leave / Escape to close */
  var megaItems = document.querySelectorAll(".nav-links > li.has-mega");
  var megaCloseTimer = null;
  var suppressMegaFocus = false;
  function closeMegas(except) {
    megaItems.forEach(function (li) {
      if (li !== except) {
        li.classList.remove("mega-open");
        li.querySelector(":scope > a").setAttribute("aria-expanded", "false");
      }
    });
    if (!except) header.classList.remove("mega-active");
  }
  function openMega(li) {
    clearTimeout(megaCloseTimer);
    closeMegas(li);
    li.classList.add("mega-open");
    li.querySelector(":scope > a").setAttribute("aria-expanded", "true");
    header.classList.add("mega-active");
  }
  function scheduleClose(li) {
    clearTimeout(megaCloseTimer);
    megaCloseTimer = setTimeout(function () {
      if (!li.contains(document.activeElement)) {
        li.classList.remove("mega-open");
        li.querySelector(":scope > a").setAttribute("aria-expanded", "false");
        if (!document.querySelector(".nav-links > li.mega-open")) header.classList.remove("mega-active");
      }
    }, 140);
  }
  megaItems.forEach(function (li) {
    var trigger = li.querySelector(":scope > a");
    li.addEventListener("mouseenter", function () { openMega(li); });
    li.addEventListener("mouseleave", function () { scheduleClose(li); });
    li.addEventListener("focusin", function () { if (suppressMegaFocus) { suppressMegaFocus = false; return; } openMega(li); });
    li.addEventListener("focusout", function (e) {
      if (!li.contains(e.relatedTarget)) scheduleClose(li);
    });
    trigger.addEventListener("click", function () { closeMegas(null); });
    li.querySelectorAll(".mega a").forEach(function (a) {
      a.addEventListener("click", function () { closeMegas(null); });
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = document.querySelector(".nav-links > li.mega-open");
    if (open) {
      closeMegas(null);
      suppressMegaFocus = true;
      open.querySelector(":scope > a").focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (!header.contains(e.target)) closeMegas(null);
  });

  /* Mega menu service / category shortcuts */
  document.querySelectorAll("[data-mega-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeMegas(null);
      var f = btn.getAttribute("data-mega-filter");
      var target = document.querySelector('.filter-btn[data-filter="' + f + '"]');
      if (target) target.click();
      document.getElementById("services").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });
  document.querySelectorAll("[data-mega-service]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeMegas(null);
      var name = btn.getAttribute("data-mega-service");
      var allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) allBtn.click();
      var card = null;
      document.querySelectorAll(".service-card .enquire-btn").forEach(function (b) {
        if (b.getAttribute("data-service") === name) card = b.closest(".service-card");
      });
      if (card) {
        card.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
        card.classList.add("mega-highlight");
        setTimeout(function () { card.classList.remove("mega-highlight"); }, 2400);
      } else {
        document.getElementById("services").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      }
    });
  });

  /* No parallax: calm, Apple-style motion only. */

  /* Active nav link */
  var sections = ["home", "about", "services", "approach", "faq", "contact"];
  var navLinks = document.querySelectorAll(".nav-links > li > a");
  if ("IntersectionObserver" in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navObs.observe(el);
    });
  }

  /* Reveal on scroll + counters */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduced || !target) { el.textContent = target; return; }
    var start = null, dur = 1300;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window && !reduced) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          e.target.querySelectorAll("[data-count]").forEach(animateCount);
          revealObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll(".reveal").forEach(function (el) { revealObs.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    document.querySelectorAll("[data-count]").forEach(animateCount);
  }

  /* Service filter */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".service-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", "true");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-cat") === f;
        card.hidden = !show;
        if (show) card.classList.add("in");
      });
    });
  });

  /* FAQ accordion */
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (i) {
        i.classList.remove("open");
        i.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Enquiry form */
  var form = document.getElementById("enquiryForm");
  var serviceSelect = document.getElementById("fService");
  var enquiryCard = document.getElementById("enquiryCard");
  var successPanel = document.getElementById("successPanel");
  var summaryEl = document.getElementById("enquirySummary");
  var lastEnquiryText = "";

  function goToForm(service) {
    if (service) {
      for (var i = 0; i < serviceSelect.options.length; i++) {
        if (serviceSelect.options[i].text === service) { serviceSelect.selectedIndex = i; break; }
      }
      clearError("service");
    }
    form.style.display = "";
    successPanel.classList.remove("show");
    document.getElementById("contact").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    enquiryCard.classList.add("highlight");
    setTimeout(function () { enquiryCard.classList.remove("highlight"); }, 2200);
    if (service) showToast(service + " selected — complete the form to enquire.");
    setTimeout(function () {
      var nameInput = document.getElementById("fName");
      if (nameInput && !nameInput.value) nameInput.focus({ preventScroll: true });
    }, reduced ? 60 : 750);
  }
  document.querySelectorAll(".enquire-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { goToForm(btn.getAttribute("data-service")); });
  });

  function setError(field, bad) {
    var wrap = form.querySelector('[data-field="' + field + '"]');
    if (!wrap) return;
    wrap.classList.toggle("invalid", bad);
    var input = wrap.querySelector("input,select,textarea");
    if (input) input.setAttribute("aria-invalid", bad ? "true" : "false");
  }
  function clearError(field) { setError(field, false); }

  function validate() {
    var name = document.getElementById("fName").value.trim();
    var email = document.getElementById("fEmail").value.trim();
    var phone = document.getElementById("fPhone").value.trim();
    var service = serviceSelect.value;
    var message = document.getElementById("fMessage").value.trim();
    var checks = [
      ["name", name.length >= 2],
      ["email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)],
      ["phone", phone === "" || /^[+()\-.\s\d]{7,18}$/.test(phone)],
      ["service", service !== ""],
      ["message", message.length >= 10]
    ];
    var firstBad = null;
    checks.forEach(function (c) {
      setError(c[0], !c[1]);
      if (!c[1] && !firstBad) firstBad = c[0];
    });
    if (firstBad) {
      var el = form.querySelector('[data-field="' + firstBad + '"] input, [data-field="' + firstBad + '"] select, [data-field="' + firstBad + '"] textarea');
      if (el) el.focus();
      showToast("Please check the highlighted fields and try again.");
      return null;
    }
    return {
      name: name,
      company: document.getElementById("fCompany").value.trim(),
      email: email, phone: phone, service: service,
      pref: document.getElementById("fContactPref").value,
      message: message
    };
  }
  ["fName", "fEmail", "fPhone", "fService", "fMessage"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      var wrap = this.closest(".field");
      if (wrap) wrap.classList.remove("invalid");
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = validate();
    if (!d) return;
    lastEnquiryText =
      "Hello Fly High Business Consultancy,\n\n" +
      "I would like to enquire about: " + d.service + "\n\n" +
      "Name: " + d.name + "\n" +
      (d.company ? "Company: " + d.company + "\n" : "") +
      "Email: " + d.email + "\n" +
      (d.phone ? "Phone: " + d.phone + "\n" : "") +
      "Preferred contact: " + d.pref + "\n\n" +
      "My requirement:\n" + d.message;
    summaryEl.textContent = lastEnquiryText;
    form.style.display = "none";
    successPanel.classList.add("show");
    successPanel.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    showToast("Enquiry ready — send it via WhatsApp or copy it.");
  });

  document.getElementById("sendAnother").addEventListener("click", function () {
    successPanel.classList.remove("show");
    form.style.display = "";
    document.getElementById("fName").focus();
  });

  function copyText(text, doneMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); showToast(doneMsg); }
      catch (err) { showToast("Copy failed — please select the text manually."); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(doneMsg); }, fallback);
    } else { fallback(); }
  }
  document.getElementById("copyEnquiry").addEventListener("click", function () {
    if (lastEnquiryText) copyText(lastEnquiryText, "Enquiry copied — paste it into an email or chat.");
  });

  /* WhatsApp integration */
  function openWhatsApp(text) {
    if (!SITE_CONFIG.whatsappNumber) {
      document.getElementById("whatsappCard").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      showToast("WhatsApp number is not configured yet — please use the enquiry form for now.");
      if (text) copyText(text, "WhatsApp not configured yet — your enquiry was copied instead.");
      return;
    }
    var message = text || "Hello Fly High Business Consultancy, I would like to enquire about your services.";
    var url = "https://wa.me/" + SITE_CONFIG.whatsappNumber.replace(/\D/g, "") +
      "?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener");
  }
  document.getElementById("whatsappBtn").addEventListener("click", function () {
    openWhatsApp(lastEnquiryText);
  });
  document.getElementById("successWhatsapp").addEventListener("click", function () {
    openWhatsApp(lastEnquiryText);
  });
  document.getElementById("waFloat").addEventListener("click", function () {
    openWhatsApp(lastEnquiryText);
  });
  document.getElementById("footerWhatsapp").addEventListener("click", function () {
    openWhatsApp(lastEnquiryText);
  });
})();

(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.getElementById("siteHeader");
  var dim = document.getElementById("pageDim");

  /* Dim/blur sync + mega-menu morph timing */
  function syncDim() {
    dim.classList.toggle("show",
      header.classList.contains("mega-active") || header.classList.contains("search-open"));
  }
  if ("MutationObserver" in window) {
    new MutationObserver(syncDim).observe(header, { attributes: true, attributeFilter: ["class"] });
  }
  document.querySelectorAll(".nav-links > li.has-mega").forEach(function (li) {
    function morph() {
      var open = document.querySelector(".nav-links > li.mega-open");
      if (open && open !== li) {
        header.classList.add("mega-morph");
        setTimeout(function () { header.classList.remove("mega-morph"); }, 330);
      }
    }
    li.addEventListener("mouseenter", morph);
    li.addEventListener("focusin", morph);
  });
  function closeMegas() {
    document.querySelectorAll(".nav-links > li.mega-open").forEach(function (li) {
      li.classList.remove("mega-open");
      li.querySelector(":scope > a").setAttribute("aria-expanded", "false");
    });
    header.classList.remove("mega-active");
  }

  /* Closed overlays are inert so their controls are not tabbable */
  document.querySelectorAll(".nav-links > li.has-mega").forEach(function (li) {
    var panel = li.querySelector(".mega");
    if (!panel) return;
    panel.inert = true;
    if ("MutationObserver" in window) {
      new MutationObserver(function () {
        panel.inert = !li.classList.contains("mega-open");
      }).observe(li, { attributes: true, attributeFilter: ["class"] });
    }
  });

  /* Search overlay */
  var searchBtn = document.getElementById("searchBtn");
  var searchInput = document.getElementById("searchInput");
  var searchItems = document.querySelectorAll("#searchLinks li");
  var searchEmpty = document.getElementById("searchEmpty");
  var searchPanel = document.getElementById("searchPanel");
  function setSearch(open) {
    header.classList.toggle("search-open", open);
    searchPanel.inert = !open;
    searchPanel.setAttribute("aria-hidden", open ? "false" : "true");
    searchBtn.setAttribute("aria-expanded", open ? "true" : "false");
    searchBtn.setAttribute("aria-label", open ? "Close search" : "Search services");
    if (open) {
      closeMegas();
      var mm = document.getElementById("mobileMenu");
      if (mm) mm.classList.remove("open");
      setTimeout(function () { searchInput.focus(); }, reduced ? 0 : 120);
    }
    syncDim();
  }
  searchBtn.addEventListener("click", function () {
    setSearch(!header.classList.contains("search-open"));
  });
  function filterSearch() {
    var q = searchInput.value.trim().toLowerCase();
    var visible = 0;
    searchItems.forEach(function (li) {
      var hay = (li.textContent + " " + (li.getAttribute("data-keywords") || "")).toLowerCase();
      var show = !q || q.split(/\s+/).every(function (t) { return hay.indexOf(t) !== -1; });
      li.hidden = !show;
      if (show) visible++;
    });
    searchEmpty.hidden = visible !== 0;
  }
  searchInput.addEventListener("input", filterSearch);
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      var first = document.querySelector("#searchLinks li:not([hidden]) button, #searchLinks li:not([hidden]) a");
      if (first) first.click();
    }
  });
  document.querySelectorAll("#searchLinks a, #searchLinks button").forEach(function (el) {
    el.addEventListener("click", function () { setSearch(false); });
  });
  document.getElementById("menuBtn").addEventListener("click", function () { setSearch(false); });
  dim.addEventListener("click", function () { setSearch(false); closeMegas(); syncDim(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && header.classList.contains("search-open")) {
      setSearch(false);
      searchBtn.focus();
    }
  });

  /* Approach peek carousel — Apple scale, endless loop.
     Clones of the last and first slides sit at both ends
     so a neighbour always peeks in on each side and the
     wrap from step 4 back to step 1 slides forward one
     step like every other move, then snaps invisibly to
     the real slide. No pause control: autoplay advances
     every 5s and keeps going after a dot, side-peek or
     swipe. */
  var carousel = document.getElementById("approachCarousel");
  if (!carousel) return;
  var track = document.getElementById("carouselTrack");
  var realSlides = Array.prototype.slice.call(track.querySelectorAll(".step"));
  var dots = carousel.querySelectorAll(".carousel-dot");
  var DURATION = 5000;
  var SLIDE_MS = 750;
  var count = realSlides.length;
  var pos = 1; /* track position; real slides live at 1..count */
  var timer = null, snapTimer = null;

  function makeClone(slide) {
    var clone = slide.cloneNode(true);
    clone.classList.remove("reveal", "in", "is-active");
    clone.removeAttribute("style");
    clone.setAttribute("aria-hidden", "true");
    return clone;
  }
  track.insertBefore(makeClone(realSlides[count - 1]), realSlides[0]);
  track.appendChild(makeClone(realSlides[0]));
  var slides = Array.prototype.slice.call(track.children);

  function logicalIndex() {
    return ((pos - 1) % count + count) % count;
  }
  function layout(animate) {
    var vp = carousel.querySelector(".carousel-viewport").clientWidth;
    var slide = slides[pos];
    var x = (vp - slide.offsetWidth) / 2 - (slide.offsetLeft - track.offsetLeft);
    if (!animate) track.classList.add("no-anim");
    track.style.transform = "translateX(" + x + "px)";
    if (!animate) {
      void track.offsetWidth;
      track.classList.remove("no-anim");
    }
  }
  function paint() {
    var index = logicalIndex();
    slides.forEach(function (s, si) { s.classList.toggle("is-active", si === pos); });
    dots.forEach(function (d, di) {
      d.classList.toggle("active", di === index);
      if (di === index) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
  }
  function restartProgress() {
    carousel.classList.remove("playing");
    void carousel.offsetWidth;
    if (!reduced) carousel.classList.add("playing");
  }
  function schedule() {
    clearTimeout(timer); timer = null;
    if (!reduced) {
      timer = setTimeout(function () { goToPos(pos + 1); }, DURATION);
    }
  }
  /* If we are resting on a clone, jump to its real twin
     without animation before the next move. */
  function normalize() {
    if (pos >= 1 && pos <= count) return;
    clearTimeout(snapTimer); snapTimer = null;
    pos = pos === 0 ? count : 1;
    paint();
    layout(false);
  }
  function goToPos(next, absolute) {
    /* A move requested mid-wrap is re-based onto the real
       twin first, so direction and distance stay correct. */
    if (!absolute && pos === 0) next += count;
    else if (!absolute && pos === count + 1) next -= count;
    normalize();
    pos = Math.max(0, Math.min(count + 1, next));
    paint();
    layout(true);
    restartProgress();
    schedule();
    if (pos === 0 || pos === count + 1) {
      clearTimeout(snapTimer);
      snapTimer = setTimeout(normalize, reduced ? 0 : SLIDE_MS + 30);
    }
  }
  dots.forEach(function (d) {
    d.addEventListener("click", function () {
      goToPos(parseInt(d.getAttribute("data-slide"), 10) + 1, true);
    });
  });
  /* Side peeks are clickable: tap the visible slice of a
     neighbour to slide to it. */
  slides.forEach(function (s, si) {
    s.addEventListener("click", function () {
      if (si !== pos) goToPos(si);
    });
  });
  var touchX = null;
  carousel.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 40) goToPos(pos + (dx < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener("resize", function () { layout(false); });
  requestAnimationFrame(function () { paint(); layout(false); restartProgress(); schedule(); });
  window.addEventListener("load", function () { layout(false); });
})();

// Tadi Praveen portfolio: navigation, reveal motion, gallery filters, enquiry form.
(function () {
  "use strict";

  var CONTACT = {
    whatsapp: "919618597379",
    email: "praveen.tadi33@gmail.com"
  };

  // ---- Sticky nav background
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---- Mobile menu
  var toggle = document.querySelector(".nav__toggle");
  var links = document.getElementById("nav-links");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // ---- Active section in nav
  var navLinks = Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);

  // ---- Reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.remove("is-pending"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    // Only elements below the first screen wait to animate in; the first view is complete at rest.
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reveals.forEach(function (el) {
      if (reduce || el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("is-pending");
      io.observe(el);
    });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // ---- Creative gallery filters
  var filters = document.querySelectorAll(".filter");
  var works = document.querySelectorAll("#gallery .work:not(.is-placeholder)");
  // Hide filter buttons that have no finished work yet.
  filters.forEach(function (btn) {
    var cat = btn.dataset.filter;
    if (cat === "all") return;
    var has = Array.prototype.some.call(works, function (w) { return w.dataset.cat === cat; });
    btn.classList.toggle("is-empty", !has);
  });
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      works.forEach(function (w) {
        w.hidden = !(cat === "all" || w.dataset.cat === cat);
        if (!w.hidden) w.classList.remove("is-pending");
      });
    });
  });

  // ---- Enquiry form: validate, then open WhatsApp or email with the message filled in.
  // There is no server. To collect submissions on the site itself, connect a form
  // service such as Formspree or Web3Forms (see README).
  // ---- Tracking helpers (GTM: GTM-MHM82XWP). Every lead event carries a unique
  // event_id so the browser Pixel event and the server (Stape CAPI) event can be
  // deduplicated by Meta. GTM must pass this same value as "Event ID" in the
  // Meta Pixel tag and as the event_id parameter to the server container.
  window.dataLayer = window.dataLayer || [];
  function newEventId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
  // Pushes an event and calls done() once GTM has fired its tags, or after
  // timeoutMs if GTM is slow or blocked (ad blockers), so the visitor is never stuck.
  function track(data, done, timeoutMs) {
    var called = false;
    function finish() { if (!called) { called = true; if (done) done(); } }
    data.eventCallback = function (containerId) {
      if (!containerId || containerId === "GTM-MHM82XWP") finish();
    };
    data.eventTimeout = timeoutMs || 1200;
    window.dataLayer.push(data);
    setTimeout(finish, (timeoutMs || 1200) + 300);
  }

  // Direct WhatsApp / email links in the contact section (not the form).
  document.querySelectorAll("a[data-track]").forEach(function (a) {
    a.addEventListener("click", function () {
      window.dataLayer.push({
        event: "contact_click",
        contact_method: a.dataset.track,
        event_id: newEventId()
      });
      // WhatsApp link opens a new tab, so this page stays alive and tags finish.
    });
  });

  var form = document.getElementById("enquiry");
  var status = document.getElementById("form-status");
  var sendVia = "whatsapp";
  form.querySelectorAll("[data-send]").forEach(function (b) {
    b.addEventListener("click", function () { sendVia = b.dataset.send; });
  });

  function setError(field, msg) {
    var err = document.getElementById(field.getAttribute("aria-describedby"));
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg || "";
  }

  function validate() {
    var ok = true, first = null;
    var name = form.elements.name, type = form.elements.type, msg = form.elements.message;
    [[name, name.value.trim().length >= 2, "Please enter your name."],
     [type, type.value !== "", "Please choose an option."],
     [msg, msg.value.trim().length >= 20, "Please add a little more detail (at least 20 characters)."]
    ].forEach(function (c) {
      setError(c[0], c[1] ? "" : c[2]);
      if (!c[1]) { ok = false; first = first || c[0]; }
    });
    if (first) first.focus();
    return ok;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = "";
    if (!validate()) return;
    var f = form.elements;
    var body = [
      "Hi Praveen, I found your portfolio.",
      "",
      "Name: " + f.name.value.trim(),
      f.company.value.trim() ? "Business: " + f.company.value.trim() : null,
      "I am: " + f.type.value,
      "Looking for: " + f.need.value,
      "Monthly ad budget: " + f.budget.value,
      "",
      f.message.value.trim()
    ].filter(function (l) { return l !== null; }).join("\n");

    var url = sendVia === "email"
      ? "mailto:" + CONTACT.email + "?subject=" + encodeURIComponent("Project enquiry from " + f.name.value.trim()) + "&body=" + encodeURIComponent(body)
      : "https://wa.me/" + CONTACT.whatsapp + "?text=" + encodeURIComponent(body);

    var leadData = {
      event: "generate_lead",
      lead_method: sendVia,            // "whatsapp" or "email"
      lead_type: f.type.value,
      lead_service: f.need.value,
      lead_budget: f.budget.value,
      event_id: newEventId()
    };

    if (sendVia === "email") {
      // mailto can cancel in-flight requests in some browsers, so wait for GTM
      // (max ~1.5 s) before handing over to the email app.
      track(leadData, function () { window.location.href = url; }, 1200);
    } else {
      // Push first, then open WhatsApp in a new tab straight away. Opening must
      // happen inside the click, or pop-up blockers stop it. This page stays open
      // behind the new tab, so the GTM tags still finish sending.
      window.dataLayer.push(leadData);
      window.open(url, "_blank", "noopener");
    }
    status.textContent = sendVia === "email"
      ? "Your email app should open with the message ready. Press send there to deliver it."
      : "WhatsApp should open with your message ready. Press send there to deliver it.";
  });

  form.querySelectorAll("input, select, textarea").forEach(function (el) {
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") setError(el, ""); });
  });

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();

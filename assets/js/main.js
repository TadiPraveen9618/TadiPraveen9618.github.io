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

    if (sendVia === "email") { window.location.href = url; }
    else { window.open(url, "_blank", "noopener"); }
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

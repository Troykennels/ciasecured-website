/* CIASecured website behaviour. Every block checks that its elements exist,
   so a page without a form, directory or screenshot never throws. */
"use strict";
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const CONTACT_EMAIL = "famojuroadeyemi@gmail.com";
  const WHATSAPP = "447900046798";
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  /* ---------- Navigation ---------- */
  const nav = $("#main-nav");
  const menu = $(".menu-toggle");
  const triggers = $$(".nav-trigger");
  const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls"));

  function closeDropdowns(except) {
    triggers.forEach((t) => {
      if (t === except) return;
      t.setAttribute("aria-expanded", "false");
      const p = panelOf(t);
      if (p) p.hidden = true;
    });
  }
  function closeMenu() {
    if (!nav || !menu) return;
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.textContent = "Menu";
    closeDropdowns();
  }
  if (nav && menu) {
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      nav.classList.toggle("open", open);
      menu.setAttribute("aria-expanded", String(open));
      menu.textContent = open ? "Close" : "Menu";
      if (!open) closeDropdowns();
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", closeMenu));
    addEventListener("resize", () => { if (innerWidth > 980) closeMenu(); });
  }
  triggers.forEach((t) => {
    t.addEventListener("click", () => {
      const open = t.getAttribute("aria-expanded") !== "true";
      closeDropdowns(t);
      t.setAttribute("aria-expanded", String(open));
      const p = panelOf(t);
      if (p) p.hidden = !open;
    });
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown") return;
      e.preventDefault();
      closeDropdowns(t);
      t.setAttribute("aria-expanded", "true");
      const p = panelOf(t);
      if (p) { p.hidden = false; $("a", p)?.focus(); }
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-shell")) closeMenu();
    else if (!e.target.closest(".nav-item")) closeDropdowns();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    const open = triggers.find((t) => t.getAttribute("aria-expanded") === "true");
    if (open) { closeDropdowns(); open.focus(); }
    else if (nav?.classList.contains("open")) { closeMenu(); menu.focus(); }
  });

  /* ---------- Dialog helpers ---------- */
  function wireDialog(dialog, closeButton, onClose) {
    if (!dialog) return;
    closeButton?.addEventListener("click", () => dialog.close());
    // A search field uses Escape to clear itself, so close the dialog explicitly.
    dialog.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      dialog.close();
    });
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) document.body.classList.remove("dialog-open");
      onClose?.();
    });
  }

  /* ---------- Screenshot tabs + enlarge ---------- */
  const tabs = $$("[data-showcase]");
  const showcase = $("#showcase-panel");
  function chooseScreen(tab) {
    if (!showcase) return;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    showcase.setAttribute("aria-labelledby", tab.id);
    const img = $("img", showcase);
    const title = tab.dataset.title;
    img.src = tab.dataset.showcase;
    img.alt = "CIASecured " + title.toLowerCase() + " screen with sample records";
    const label = $(".screen-title", showcase);
    if (label) label.textContent = title;
    const cap = $(".screen-caption", showcase);
    if (cap && tab.dataset.caption) cap.textContent = tab.dataset.caption;
    const zoom = $(".screen-zoom", showcase);
    if (zoom) { zoom.dataset.screen = tab.dataset.showcase; zoom.dataset.title = title; zoom.setAttribute("aria-label", "Enlarge the " + title + " screenshot"); }
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => chooseScreen(t));
    t.addEventListener("keydown", (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let next;
      if (e.key in keys) next = (i + keys[e.key] + tabs.length) % tabs.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = tabs.length - 1;
      if (next === undefined) return;
      e.preventDefault();
      chooseScreen(tabs[next]);
      tabs[next].focus();
    });
  });

  const screenDialog = $("#screen-dialog");
  let lastZoom = null;
  wireDialog(screenDialog, $("#screen-dialog .dialog-close"), () => lastZoom?.focus());
  $$(".screen-zoom").forEach((b) => b.addEventListener("click", () => {
    if (!screenDialog) return;
    lastZoom = b;
    $("#screen-dialog-title").textContent = b.dataset.title;
    const img = $("#screen-dialog-image");
    img.src = b.dataset.screen;
    img.alt = "CIASecured " + b.dataset.title.toLowerCase() + " screen with sample records";
    $("#screen-full").href = b.dataset.screen;
    screenDialog.showModal();
    document.body.classList.add("dialog-open");
  }));

  /* ---------- Framework directory ---------- */
  const fwSearch = $("#framework-search");
  if (fwSearch) {
    const filters = $$("[data-filter]");
    const cards = $$(".framework-card");
    const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "").replace(/isoiec/g, "iso");
    let group = "All";
    const apply = () => {
      const q = norm(fwSearch.value.trim());
      let count = 0;
      cards.forEach((c) => {
        const show = (group === "All" || c.dataset.group === group) && norm(c.dataset.search).includes(q);
        c.hidden = !show;
        if (show) count++;
      });
      const counter = $("#framework-count");
      if (counter) counter.textContent = count + (count === 1 ? " framework" : " frameworks");
      const empty = $("#framework-empty");
      if (empty) empty.hidden = count > 0;
      const url = new URL(location.href);
      if (fwSearch.value.trim()) url.searchParams.set("q", fwSearch.value.trim()); else url.searchParams.delete("q");
      if (group !== "All") url.searchParams.set("area", group); else url.searchParams.delete("area");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    };
    const press = () => filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === group)));
    const params = new URLSearchParams(location.search);
    fwSearch.value = (params.get("q") || "").slice(0, 80);
    if (filters.some((b) => b.dataset.filter === params.get("area"))) group = params.get("area");
    press();
    apply();
    fwSearch.addEventListener("input", apply);
    filters.forEach((b) => b.addEventListener("click", () => { group = b.dataset.filter; press(); apply(); }));
    $(".clear-frameworks")?.addEventListener("click", () => { fwSearch.value = ""; group = "All"; press(); apply(); fwSearch.focus(); });
  }

  /* ---------- Enquiry forms: prepare a draft the visitor sends themselves ---------- */
  const form = $(".business-form");
  if (form) {
    const panel = form.closest(".form-panel");
    const review = $(".enquiry-review", panel);
    const note = $(".selected-interest", form);
    const labels = { first: "First name", last: "Last name", email: "Email", company: "Company name", partnership: "Partnership area", interest: "Engagement interest", info: "About your company" };
    const subject = form.dataset.kind === "partnership" ? "CIASecured partnership enquiry"
      : form.dataset.kind === "pricing" ? "CIASecured proposal request" : "CIASecured project enquiry";
    let draft = "";
    const setInterest = (value) => {
      const input = form.elements.namedItem("interest");
      if (input) input.value = value;
      if (note) { note.textContent = "You're asking about: " + value; note.hidden = !value; }
    };
    $$("input,textarea,select", form).forEach((el) => el.addEventListener("input", () => el.setCustomValidity("")));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      for (const name of ["first", "last", "email", "company"]) {
        const input = form.elements.namedItem(name);
        if (!input) continue;
        if (!input.value.trim()) {
          input.setCustomValidity("Please enter your " + labels[name].toLowerCase() + ".");
          input.reportValidity();
          return;
        }
        if (!input.checkValidity()) { input.reportValidity(); return; }
      }
      const data = new FormData(form);
      const nodes = [];
      const lines = [];
      Object.entries(labels).forEach(([name, label]) => {
        const value = String(data.get(name) || "").trim();
        if (!value) return;
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        nodes.push(dt, dd);
        lines.push(label + ": " + value);
      });
      draft = lines.join("\n\n");
      $("dl", review).replaceChildren(...nodes);
      $(".email-draft", review).href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\r\n\r\n"));
      $(".whatsapp-draft", review).href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(subject + "\n\n" + draft);
      $(".copy-status", review).textContent = "";
      form.hidden = true;
      review.hidden = false;
      review.focus();
    });
    $(".edit-enquiry", review)?.addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      form.elements.namedItem("first")?.focus();
    });
    $(".copy-enquiry", review)?.addEventListener("click", async () => {
      const out = $(".copy-status", review);
      try {
        if (!navigator.clipboard?.writeText) throw new Error("unavailable");
        await navigator.clipboard.writeText(draft);
        out.textContent = "Copied. Paste it into any email or message.";
      } catch {
        out.textContent = "Copying isn't available in this browser. Select the details above and copy them instead.";
      }
    });
    const reveal = () => { review.hidden = true; form.hidden = false; };
    const goToForm = () => {
      panel.scrollIntoView({ behavior: smooth(), block: "start" });
      form.elements.namedItem("first")?.focus({ preventScroll: true });
    };
    $$("[data-plan]").forEach((b) => b.addEventListener("click", () => { reveal(); setInterest(b.dataset.plan); goToForm(); }));
    $$("[data-partner]").forEach((b) => b.addEventListener("click", () => {
      reveal();
      const sel = form.elements.namedItem("partnership");
      if (sel) sel.value = b.dataset.partner;
      goToForm();
    }));
    const params = new URLSearchParams(location.hash.slice(1));
    const email = params.get("email");
    const interest = params.get("interest");
    if (email && email.length <= 160 && form.elements.namedItem("email")) form.elements.namedItem("email").value = email;
    if (interest && interest.length <= 200) setInterest(interest);
    if (email || interest) history.replaceState(null, "", location.pathname + location.search + "#enquiry");
  }

  /* ---------- Home hero slideshow ---------- */
  const slides = $$(".hero-slides img");
  const dots = $$(".hero-dots button");
  if (slides.length > 1) {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let timer = null;
    const show = (i) => {
      current = (i + slides.length) % slides.length;
      slides.forEach((img, n) => img.classList.toggle("active", n === current));
      dots.forEach((d, n) => d.setAttribute("aria-pressed", String(n === current)));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { if (!still && !timer && !document.hidden) timer = setInterval(() => show(current + 1), 7000); };
    dots.forEach((d, n) => d.addEventListener("click", () => { stop(); show(n); start(); }));
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  }

  /* ---------- Reveal sections as they scroll into view ---------- */
  const reveal = $$("[data-reveal]");
  if (reveal.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.remove("pending");
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px" });
    reveal.forEach((el) => {
      // Only hide what is still below the screen, so nothing visible ever flickers.
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pending"); io.observe(el); }
    });
  }

  /* ---------- Site search ---------- */
  const searchDialog = $("#site-search-dialog");
  if (searchDialog) {
    const query = $("#site-query", searchDialog);
    const results = $(".site-search-results", searchDialog);
    const count = $(".search-count", searchDialog);
    const fallback = $(".search-fallback", searchDialog);
    let index = null;
    let loading = null;
    let opener = null;
    const normal = (t) => String(t).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\biso\s+iec\b/g, "iso").trim();
    const render = () => {
      if (!index) return;
      const terms = normal(query.value).split(" ").filter(Boolean);
      const hits = index.filter((item) => terms.every((term) => normal(item.title + " " + item.description).replace(/\s+/g, "").includes(term))).slice(0, 12);
      results.replaceChildren(...hits.map((item) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        const strong = document.createElement("strong");
        const span = document.createElement("span");
        a.href = item.url;
        strong.textContent = item.title;
        span.textContent = item.description;
        a.append(strong, span);
        li.append(a);
        return li;
      }));
      count.textContent = hits.length ? (query.value.trim() ? hits.length + (hits.length === 1 ? " page matches" : " pages match") : "Good places to start") : "Nothing matches that. Try a framework name or a broader word.";
      fallback.hidden = hits.length > 0;
    };
    const load = () => {
      if (index) return Promise.resolve();
      if (!loading) {
        loading = fetch("assets/site-index.json")
          .then((r) => { if (!r.ok) throw new Error("search unavailable"); return r.json(); })
          .then((data) => { if (!Array.isArray(data)) throw new Error("bad index"); index = data; })
          .catch(() => { count.textContent = "Search isn't available right now."; fallback.hidden = false; loading = null; });
      }
      return loading;
    };
    const open = async (trigger) => {
      opener = trigger || document.activeElement;
      closeMenu();
      query.value = "";
      results.replaceChildren();
      count.textContent = "Loading…";
      fallback.hidden = true;
      searchDialog.showModal();
      document.body.classList.add("dialog-open");
      query.focus();
      await load();
      if (searchDialog.open) render();
    };
    wireDialog(searchDialog, $(".dialog-close", searchDialog), () => { if (opener?.isConnected) opener.focus(); });
    $$("[data-site-search]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => open(b)); });
    query.addEventListener("input", render);
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        open(document.activeElement);
      }
    });
  }
})();

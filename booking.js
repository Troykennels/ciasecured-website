/* Book a call: calendar, times, details and confirmation. Talks to /api/booking. */
(() => {
  "use strict";
  const root = document.querySelector("[data-booker]");
  if (!root) return;

  const $ = (sel, el = root) => el.querySelector(sel);
  const $$ = (sel, el = root) => Array.from(el.querySelectorAll(sel));
  const steps = { pick: $('[data-step="pick"]'), details: $('[data-step="details"]'), done: $('[data-step="done"]') };
  const calTitle = $(".cal-title");
  const calBody = $(".cal-body");
  const tbody = $(".cal-grid tbody");
  const prev = $(".cal-prev");
  const next = $(".cal-next");
  const timesTitle = $(".times-title");
  const timesHint = $(".times-hint");
  const timesList = $(".times-list");
  const zoneSelect = $("#booking-zone");
  const zoneText = $("[data-zone-text]");
  const pickedItem = $(".booker-picked");
  const pickedText = $("[data-picked-text]");
  const problem = $(".booker-problem");
  const form = $(".booking-form");
  const status = $(".form-status", form);
  const submit = $('button[type="submit"]', form);

  const GUIDES = {
    "ISO/IEC 27001": ["iso-27001-guide.html", "ISO/IEC 27001 guide", "What the standard asks for, step by step."],
    "ISO/IEC 42001": ["iso-42001-guide.html", "ISO/IEC 42001 guide", "Governing AI, explained in plain English."],
    "ISO/IEC 27701": ["iso-27701-guide.html", "ISO/IEC 27701 guide", "Privacy information management, step by step."],
  };
  const DEFAULT_PREP = [
    ["certification-process.html", "How certification works", "From choosing a certification body to Stage 2."],
    ["implementation-techniques.html", "Implementation techniques", "What makes a management system stick."],
    ["resources.html", "All free guides", "Plain-English guides to the standards we cover."],
  ];

  const detected = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London"; } catch { return "Europe/London"; } })();
  let zone = detected;
  let slots = [];          // ms timestamps
  let mode = "request";    // "meet" when Google Calendar is connected
  let byDay = new Map();   // "YYYY-MM-DD" in the chosen zone -> [ms]
  let months = [];         // ["YYYY-MM", ...] that have free times
  let monthIndex = 0;
  let selectedDay = "";
  let selectedSlot = 0;
  let pendingSlot = 0;     // a time handed over from the homepage (#slot=...)

  /* ---------- Formatting ---------- */
  const fmt = (options) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, ...options });
  const dayKey = (ms) => fmt({ year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(ms).reduce((o, p) => ((o[p.type] = p.value), o), {});
  const keyOf = (ms) => { const p = dayKey(ms); return `${p.year}-${p.month}-${p.day}`; };
  const timeOf = (ms) => fmt({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
  const zoneName = (z) => (z === "Europe/London" ? "UK time" : z.replace(/_/g, " ").replace(/\//g, " / "));
  const keyDate = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
  const longDay = (key) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(keyDate(key));
  const longSlot = (ms) => `${fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(ms)}, ${timeOf(ms)} to ${timeOf(ms + 30 * 60000)}`;

  /* ---------- Steps ---------- */
  function go(step) {
    Object.entries(steps).forEach(([name, el]) => { el.hidden = name !== step; });
    $$("[data-step-dot]").forEach((dot) => {
      const order = ["pick", "details", "done"];
      const here = order.indexOf(step);
      const mine = order.indexOf(dot.dataset.stepDot);
      if (mine === here) dot.setAttribute("aria-current", "step"); else dot.removeAttribute("aria-current");
      dot.classList.toggle("is-done", mine < here);
    });
    root.dataset.stage = step;
    const title = $(".step-title", steps[step]);
    if (title) title.focus({ preventScroll: true });
    const anchor = matchMedia("(max-width: 999px)").matches ? $(".booker-main") : root;
    const top = anchor.getBoundingClientRect().top + window.scrollY - 90;
    if (window.scrollY > top) window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  /* ---------- Time zones ---------- */
  function fillZones() {
    let zones = [];
    try { zones = Intl.supportedValuesOf("timeZone"); } catch { zones = []; }
    if (!zones.length) zones = ["Europe/London", "Europe/Dublin", "Europe/Paris", "Africa/Lagos", "Africa/Johannesburg", "Asia/Dubai", "Asia/Riyadh", "Asia/Kolkata", "Asia/Singapore", "America/New_York", "America/Chicago", "America/Los_Angeles", "Australia/Sydney"];
    if (!zones.includes(zone)) zones.unshift(zone);
    if (!zones.includes("Europe/London")) zones.unshift("Europe/London");
    const options = zones.map((z) => `<option value="${z}">${zoneName(z)}</option>`);
    zoneSelect.innerHTML = options.join("");
    zoneSelect.value = zone;
    zoneSelect.addEventListener("change", () => {
      zone = zoneSelect.value;
      group();
      render();
    });
  }
  function updateZoneText() {
    zoneText.textContent = `${zoneName(zone)} (${timeOf(Date.now())} now)`;
  }

  /* ---------- Data ---------- */
  function group() {
    byDay = new Map();
    for (const ms of slots) {
      const key = keyOf(ms);
      if (!byDay.has(key)) byDay.set(key, []);
      byDay.get(key).push(ms);
    }
    months = [...new Set([...byDay.keys()].map((k) => k.slice(0, 7)))];
    if (selectedDay && !byDay.has(selectedDay)) selectedDay = "";
    if (selectedSlot && !slots.includes(selectedSlot)) selectedSlot = 0;
    if (selectedSlot) selectedDay = keyOf(selectedSlot);
    const target = (selectedDay || [...byDay.keys()][0] || "").slice(0, 7);
    monthIndex = Math.max(0, months.indexOf(target));
    updateZoneText();
  }

  async function load() {
    problem.hidden = true;
    calBody.setAttribute("aria-busy", "true");
    try {
      const response = await fetch("/api/booking", { headers: { Accept: "application/json" } });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.slots)) throw new Error(data.error || "unavailable");
      slots = data.slots.map((s) => Date.parse(s)).filter(Number.isFinite);
      mode = data.mode === "meet" ? "meet" : "request";
      root.dataset.mode = mode;
      if (pendingSlot && slots.includes(pendingSlot)) { selectedSlot = pendingSlot; }
      pendingSlot = 0;
      group();
      render();
      if (!slots.length) showProblem("There are no free times in the next few weeks. Please email us and we will find a time.", false);
    } catch {
      showProblem("We couldn't load the available times. Check your connection and try again, or email us to arrange a call.", true);
    } finally {
      calBody.setAttribute("aria-busy", "false");
    }
  }

  function showProblem(text, retry) {
    problem.hidden = false;
    $("p", problem).textContent = text;
    $("[data-retry]", problem).hidden = !retry;
  }
  $("[data-retry]", problem).addEventListener("click", load);

  /* ---------- Calendar ---------- */
  function render() {
    const month = months[monthIndex];
    prev.disabled = monthIndex <= 0;
    next.disabled = monthIndex >= months.length - 1;
    if (!month) {
      calTitle.textContent = "No free times";
      tbody.innerHTML = "";
      renderTimes();
      return;
    }
    const [y, m] = month.split("-").map(Number);
    calTitle.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(Date.UTC(y, m - 1, 1, 12)));
    const first = new Date(Date.UTC(y, m - 1, 1));
    const lead = (first.getUTCDay() + 6) % 7; // Monday first
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const today = keyOf(Date.now());
    const cells = [];
    for (let i = 0; i < lead; i += 1) cells.push("<td></td>");
    for (let d = 1; d <= days; d += 1) {
      const key = `${month}-${String(d).padStart(2, "0")}`;
      const free = byDay.get(key);
      const classes = [key === today ? "is-today" : ""].filter(Boolean).join(" ");
      if (free) {
        const label = `${longDay(key)}, ${free.length} ${free.length === 1 ? "time" : "times"} free`;
        cells.push(`<td><button type="button" class="cal-day ${classes}" data-day="${key}" aria-label="${label}" aria-pressed="${key === selectedDay}" tabindex="-1"><span>${d}</span></button></td>`);
      } else {
        cells.push(`<td><span class="cal-off ${classes}">${d}</span></td>`);
      }
    }
    while (cells.length % 7) cells.push("<td></td>");
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join("")}</tr>`);
    tbody.innerHTML = rows.join("");
    const buttons = $$(".cal-day", tbody);
    const focusable = buttons.find((b) => b.dataset.day === selectedDay) || buttons[0];
    if (focusable) focusable.tabIndex = 0;
    renderTimes();
  }

  tbody.addEventListener("click", (e) => {
    const button = e.target.closest(".cal-day");
    if (!button) return;
    selectDay(button.dataset.day);
  });
  tbody.addEventListener("keydown", (e) => {
    const buttons = $$(".cal-day", tbody);
    const i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    const day = (b) => keyDate(b.dataset.day).getTime();
    let target = null;
    if (e.key === "ArrowRight") target = buttons[i + 1];
    else if (e.key === "ArrowLeft") target = buttons[i - 1];
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const want = day(buttons[i]) + (e.key === "ArrowDown" ? 7 : -7) * 86400000;
      target = buttons.reduce((best, b) => (Math.abs(day(b) - want) < Math.abs(day(best) - want) ? b : best), buttons[i]);
    } else if (e.key === "Home") target = buttons[0];
    else if (e.key === "End") target = buttons[buttons.length - 1];
    if (target && target !== buttons[i]) {
      e.preventDefault();
      buttons.forEach((b) => { b.tabIndex = -1; });
      target.tabIndex = 0;
      target.focus();
    }
  });
  prev.addEventListener("click", () => { monthIndex = Math.max(0, monthIndex - 1); render(); });
  next.addEventListener("click", () => { monthIndex = Math.min(months.length - 1, monthIndex + 1); render(); });

  function selectDay(key) {
    selectedDay = key;
    selectedSlot = 0;
    $$(".cal-day", tbody).forEach((b) => {
      const on = b.dataset.day === key;
      b.setAttribute("aria-pressed", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    renderTimes();
    if (matchMedia("(max-width: 899px)").matches) $(".times").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Times ---------- */
  function renderTimes() {
    const free = byDay.get(selectedDay) || [];
    if (!selectedDay) {
      timesTitle.textContent = slots.length ? "Pick a day" : "No free times";
      timesHint.hidden = false;
      timesList.innerHTML = "";
      return;
    }
    timesTitle.textContent = longDay(selectedDay);
    timesHint.hidden = true;
    timesList.innerHTML = free.map((ms) => `<div class="time-row${ms === selectedSlot ? " is-picked" : ""}"><button type="button" class="time" data-slot="${ms}" aria-pressed="${ms === selectedSlot}">${timeOf(ms)}</button><button type="button" class="time-next" data-next="${ms}"${ms === selectedSlot ? "" : " hidden"}>Next</button></div>`).join("");
  }
  timesList.addEventListener("click", (e) => {
    const time = e.target.closest(".time");
    const confirm = e.target.closest(".time-next");
    if (time) {
      selectedSlot = Number(time.dataset.slot);
      renderTimes();
      const nextButton = $(`.time-next[data-next="${selectedSlot}"]`, timesList);
      if (nextButton) nextButton.focus();
    } else if (confirm) {
      selectedSlot = Number(confirm.dataset.next);
      toDetails();
    }
  });

  function toDetails() {
    const text = `${longSlot(selectedSlot)} (${zoneName(zone)})`;
    pickedItem.hidden = false;
    pickedText.textContent = text;
    $("[data-picked-long]").textContent = text;
    status.hidden = true;
    go("details");
  }
  $(".booker-back").addEventListener("click", () => {
    pickedItem.hidden = true;
    go("pick");
    render();
  });

  /* ---------- Booking ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.hidden = true;
    const data = Object.fromEntries(new FormData(form).entries());
    const missing = ["first", "last", "email", "company"].filter((k) => !String(data[k] || "").trim());
    const emailOk = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(String(data.email || "").trim());
    if (missing.length || !emailOk) {
      status.textContent = "Please enter your first name, last name, a valid work email and your organisation.";
      status.hidden = false;
      const firstBad = missing.length ? form.elements[missing[0]] : form.elements.email;
      firstBad.focus();
      return;
    }
    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = "Booking…";
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, start: new Date(selectedSlot).toISOString(), timeZone: zone }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409) {
        status.textContent = result.error || "That time has just been taken. Please choose another.";
        status.hidden = false;
        await load();
        setTimeout(() => { $(".booker-back").click(); }, 1800);
        return;
      }
      if (!response.ok || result.ok !== true) throw new Error(result.error || "We couldn't book the call just now. Please try again or email us.");
      done(result, data);
    } catch (error) {
      status.textContent = error.message || "We couldn't book the call just now. Please try again or email us.";
      status.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });

  function done(result, data) {
    const booked = result.mode === "meet";
    $("[data-done-title]").textContent = booked ? "You are booked" : "Request received";
    $("[data-done-when]").textContent = `${longSlot(selectedSlot)} (${zoneName(zone)})`;
    const box = $(".meet-box");
    const link = /^https:\/\/meet\.google\.com\//.test(result.meetLink || "") ? result.meetLink : "";
    box.hidden = !link;
    if (link) {
      const a = $(".meet-link", box);
      a.href = link;
      a.textContent = link.replace("https://", "");
      $("[data-join-meet]", box).href = link;
    }
    const email = String(data.email || "").trim();
    $("[data-done-note]").textContent = booked
      ? `We have emailed ${email} with the details, and Google Calendar is sending an invitation with the same link. Need to change the time? Just reply to the email.`
      : `We have received your request and will confirm by email to ${email} with a Google Meet link. If the time no longer works for us, we will suggest the nearest alternatives.`;
    const topical = GUIDES[data.topic];
    const cards = (topical ? [topical, ...DEFAULT_PREP.slice(0, 2)] : DEFAULT_PREP);
    $("[data-prep]").innerHTML = cards.map(([href, title, text]) => `<a class="prep-card" href="${href}"><strong>${title}</strong><span>${text}</span></a>`).join("");
    form.reset();
    slots = slots.filter((s) => s !== selectedSlot);
    group();
    go("done");
  }

  $(".booker-again").addEventListener("click", () => {
    selectedSlot = 0;
    pickedItem.hidden = true;
    render();
    go("pick");
  });
  $("[data-copy-meet]").addEventListener("click", async (e) => {
    const button = e.currentTarget;
    try {
      await navigator.clipboard.writeText($(".meet-link").href);
      button.textContent = "Copied";
      setTimeout(() => { button.textContent = "Copy link"; }, 2000);
    } catch {
      button.textContent = "Select the link to copy";
    }
  });

  /* ---------- Start ---------- */
  const handed = /(?:^|[#&])slot=([^&]+)/.exec(location.hash);
  if (handed) {
    const ms = Date.parse(decodeURIComponent(handed[1]));
    if (Number.isFinite(ms)) pendingSlot = ms;
  }
  fillZones();
  updateZoneText();
  load();
})();

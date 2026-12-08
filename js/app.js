/* ==========================================================================
   Apeksha & Ashan — Wedding Invitation · app logic
   ========================================================================== */
(function () {
  "use strict";

  const W = window.WEDDING || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ICONS = ["heart", "church", "camera", "glass", "ring", "music", "dinner"];

  function el(tag, attrs = {}, ...children) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    }
    children.flat().forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  }
  function icon(name, cls = "") {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    if (cls) svg.setAttribute("class", cls);
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#" + name);
    svg.appendChild(use);
    return svg;
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-show"), 3200);
  }

  /* ==========================================================================
     Fill couple details from config
     ========================================================================== */
  function fillDetails() {
    const set = (id, v) => { const n = document.getElementById(id); if (n && v) n.textContent = v; };
    if (W.bride) {
      set("brideName", W.bride.name); set("brideFather", W.bride.father); set("brideMother", W.bride.mother);
      const bm = $("#bridePhoto .monogram");
      if (bm && W.bride.firstName) bm.textContent = W.bride.firstName.trim()[0].toUpperCase();
      setPhoto("bridePhoto", W.bride.photo, W.bride.name);
    }
    if (W.groom) {
      set("groomName", W.groom.name); set("groomFather", W.groom.father); set("groomMother", W.groom.mother);
      const gm = $("#groomPhoto .monogram");
      if (gm && W.groom.firstName) gm.textContent = W.groom.firstName.trim()[0].toUpperCase();
      setPhoto("groomPhoto", W.groom.photo, W.groom.name);
    }
  }
  function setPhoto(id, src, alt) {
    if (!src) return;
    const box = document.getElementById(id);
    const img = new Image();
    img.onload = () => { box.innerHTML = ""; box.appendChild(img); box.classList.add("has-img"); };
    img.alt = alt || "";
    img.src = src;
  }

  /* ---------- Personal greeting: ?to=Name ---------- */
  function greeting() {
    const p = new URLSearchParams(location.search);
    const name = (p.get("to") || p.get("guest") || "").trim().slice(0, 60);
    if (name) $("#guestGreeting").textContent = "Dear " + name + ",";
  }

  /* ==========================================================================
     Opener
     ========================================================================== */
  function initOpener() {
    const opener = $("#opener"), env = $("#envelope");
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      opener.classList.add("is-opening");
      env.classList.add("is-open");
      Music.play();
      setTimeout(() => {
        opener.classList.add("is-gone");
        document.body.classList.remove("is-locked");
        $("#nav").classList.add("is-visible");
        Petals.burst();
        $$(".hero .reveal").forEach((n, i) => setTimeout(() => n.classList.add("is-in"), 140 * i));
      }, reduceMotion ? 100 : 2100);
      setTimeout(() => opener.remove(), 3300);
    };
    $("#openBtn").addEventListener("click", open);
    env.addEventListener("click", open);
  }

  /* ==========================================================================
     Countdown & calendar
     ========================================================================== */
  function initCountdown() {
    const target = new Date(W.date || "2027-05-20T10:00:00+05:30").getTime();
    const d = $("#cd-days"), h = $("#cd-hours"), m = $("#cd-mins"), s = $("#cd-secs");
    const pad = n => String(n).padStart(2, "0");
    let timer;
    const tick = () => {
      let diff = target - Date.now();
      if (diff <= 0) {
        clearInterval(timer);
        const box = $("#countdown");
        box.classList.add("is-done");
        box.textContent = diff > -86400000 ? "Today is the day!" : "Just Married";
        return;
      }
      const days = Math.floor(diff / 86400000); diff %= 86400000;
      const hrs = Math.floor(diff / 3600000); diff %= 3600000;
      const mins = Math.floor(diff / 60000); diff %= 60000;
      d.textContent = days; h.textContent = pad(hrs); m.textContent = pad(mins); s.textContent = pad(Math.floor(diff / 1000));
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  function initCalendar() {
    const start = new Date(W.date), end = new Date(W.endDate || W.date);
    const fmt = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const title = `Wedding of ${W.bride.firstName} & ${W.groom.firstName}`;
    const venues = W.venues || [];
    const place = venues[0] ? `${venues[0].name}, ${venues[0].area}` : "";
    const pageUrl = /^https?:/.test(window.location.href) ? window.location.href.split("?")[0] : "";
    const details =
      venues.map(v => `${v.label}: ${v.name}, ${v.area}${v.time ? " – " + v.time : ""}\n${v.link}`).join("\n\n") +
      (pageUrl ? `\n\nInvitation: ${pageUrl}` : "");

    const g = new URL("https://calendar.google.com/calendar/render");
    g.searchParams.set("action", "TEMPLATE");
    g.searchParams.set("text", title);
    g.searchParams.set("dates", `${fmt(start)}/${fmt(end)}`);
    g.searchParams.set("details", details);
    g.searchParams.set("location", place);
    $("#gcalBtn").href = g.toString();

    $("#icsBtn").addEventListener("click", () => {
      const esc = s => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
      const ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Apeksha & Ashan//Wedding//EN", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:apeksha-ashan-20270520@wedding",
        "DTSTAMP:" + fmt(new Date()),
        "DTSTART:" + fmt(start), "DTEND:" + fmt(end),
        "SUMMARY:" + esc(title),
        "LOCATION:" + esc(place),
        "DESCRIPTION:" + esc(details),
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + esc(title + " is tomorrow"), "END:VALARM",
        "END:VEVENT", "END:VCALENDAR"
      ].join("\r\n");
      const blobUrl = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      const a = el("a", { href: blobUrl, download: "Apeksha-Ashan-Wedding.ics" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      toast("Calendar file downloaded ♡");
    });
  }

  /* ==========================================================================
     Schedule
     ========================================================================== */
  function renderSchedule() {
    const list = $("#timeline");
    (W.schedule || []).forEach(item => {
      const ic = ICONS.includes(item.icon) ? item.icon : "heart";
      list.appendChild(
        el("li", { class: "tl-item reveal" },
          el("div", { class: "tl-item__icon" }, icon("i-" + ic)),
          el("div", { class: "tl-item__card" },
            el("span", { class: "tl-item__time", text: item.time }),
            el("h3", { class: "tl-item__title", text: item.title }),
            item.place ? el("p", { class: "tl-item__place", text: item.place }) : null
          )
        )
      );
    });
  }

  /* ==========================================================================
     Memories slider
     ========================================================================== */
  function initSlider() {
    const items = W.memories || [];
    const track = $("#sliderTrack"), dots = $("#sliderDots"), bar = $("#sliderProgress"), slider = $("#slider");
    if (!items.length) { $("#memories").remove(); return; }

    const DURATION = 5500;
    let idx = 0, timer, startTime, paused = false, raf;

    items.forEach((m, i) => {
      const slide = el("figure", { class: "slide", "aria-roledescription": "slide", "aria-label": `${i + 1} of ${items.length}` });
      const img = new Image();
      img.alt = m.caption || "Memory " + (i + 1);
      img.loading = i === 0 ? "eager" : "lazy";
      img.decoding = "async";
      img.onerror = () => {
        img.replaceWith(el("div", { class: "slide__placeholder" },
          el("div", {}, icon("lily"), el("p", { text: "Add your photo: " + m.src }))));
      };
      img.src = m.src;
      slide.append(img);
      if (m.caption) slide.append(el("figcaption", { class: "slide__caption", text: m.caption }));
      track.append(slide);

      const dot = el("button", { type: "button", role: "tab", "aria-label": "Show photo " + (i + 1) });
      dot.addEventListener("click", () => go(i, true));
      dots.append(dot);
    });

    const slides = $$(".slide", track), dotBtns = $$("button", dots);

    function go(n, user) {
      idx = (n + items.length) % items.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      dotBtns.forEach((d, i) => { d.classList.toggle("is-active", i === idx); d.setAttribute("aria-selected", i === idx); });
      // force Ken Burns restart
      const img = $("img", slides[idx]);
      if (img) { img.style.animation = "none"; void img.offsetWidth; img.style.animation = ""; }
      restart();
      if (user) paused = false;
    }
    function restart() {
      clearTimeout(timer); cancelAnimationFrame(raf);
      startTime = performance.now();
      if (items.length < 2) return;
      const step = now => {
        if (!paused) {
          const p = Math.min(1, (now - startTime) / DURATION);
          bar.style.width = p * 100 + "%";
          if (p >= 1) return go(idx + 1);
        } else {
          startTime = now - (parseFloat(bar.style.width) || 0) / 100 * DURATION;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    $("#prevSlide").addEventListener("click", () => go(idx - 1, true));
    $("#nextSlide").addEventListener("click", () => go(idx + 1, true));
    slider.addEventListener("mouseenter", () => paused = true);
    slider.addEventListener("mouseleave", () => paused = false);
    slider.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") go(idx - 1, true);
      if (e.key === "ArrowRight") go(idx + 1, true);
    });

    // swipe
    let x0 = null, y0 = null;
    slider.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; paused = true; }, { passive: true });
    slider.addEventListener("touchend", e => {
      paused = false;
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1), true);
      x0 = null;
    });
    document.addEventListener("visibilitychange", () => { paused = document.hidden; });

    go(0);
  }

  /* ==========================================================================
     Venues
     ========================================================================== */
  function renderVenues() {
    const grid = $("#venueGrid");
    (W.venues || []).forEach(v => {
      const q = encodeURIComponent(v.mapQuery || `${v.name} ${v.area}`);
      const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
      const card = el("article", { class: "venue-card reveal" },
        el("div", { class: "venue-card__body" },
          el("div", { class: "venue-card__icon" }, icon(v.key === "church" ? "i-church" : "i-glass")),
          el("p", { class: "venue-card__label", text: v.label }),
          el("h3", { class: "venue-card__name", text: v.name }),
          el("p", { class: "venue-card__area", text: v.area }),
          v.time ? el("p", { class: "venue-card__time", text: v.time }) : null,
          el("div", { class: "btn-row" },
            el("a", { class: "btn btn--gold btn--small", href: v.link, target: "_blank", rel: "noopener" }, icon("i-pin"), "View on Map"),
            el("a", { class: "btn btn--ghost btn--small", href: dirUrl, target: "_blank", rel: "noopener" }, icon("i-nav"), "Directions")
          )
        ),
        el("div", { class: "venue-card__map" })
      );
      grid.append(card);

      // lazy-load the map when it comes near the viewport
      const mapBox = $(".venue-card__map", card);
      const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          io.disconnect();
          mapBox.append(el("iframe", {
            src: `https://maps.google.com/maps?q=${q}&z=15&output=embed`,
            title: `Map of ${v.name}, ${v.area}`,
            loading: "lazy",
            referrerpolicy: "no-referrer-when-downgrade",
            allowfullscreen: ""
          }));
        }
      }, { rootMargin: "300px" });
      io.observe(mapBox);
    });
  }

  /* ==========================================================================
     Reveal on scroll & active nav
     ========================================================================== */
  function initObservers() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && !e.target.closest(".hero")) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(n => io.observe(n));

    const links = $$(".nav__link");
    const map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
    const sio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          let id = e.target.id === "invite" ? "home" : e.target.id;
          links.forEach(a => a.classList.toggle("is-active", a === map.get(id)));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(s => sio.observe(s));
  }

  /* ==========================================================================
     Falling lily petals
     ========================================================================== */
  const Petals = (() => {
    const c = $("#petals"), ctx = c.getContext("2d");
    let w, h, dpr, petals = [], running = false, last = 0;
    const BASE = window.innerWidth < 700 ? 10 : 16;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    }
    function make(top) {
      const s = (10 + Math.random() * 14) * dpr;
      return {
        x: Math.random() * w, y: top ? -s * 2 - Math.random() * h * .5 : Math.random() * h,
        s, vy: (.35 + Math.random() * .6) * dpr, vx: (Math.random() - .5) * .4 * dpr,
        r: Math.random() * Math.PI * 2, vr: (Math.random() - .5) * .02,
        sway: Math.random() * Math.PI * 2, flip: Math.random() * Math.PI * 2, a: .55 + Math.random() * .4
      };
    }
    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.scale(Math.max(.25, Math.abs(Math.cos(p.flip))), 1);
      ctx.globalAlpha = p.a;
      const s = p.s;
      const g = ctx.createLinearGradient(0, -s, 0, s);
      g.addColorStop(0, "#ffffff"); g.addColorStop(.6, "#fbf8f1"); g.addColorStop(1, "#e9eedd");
      ctx.fillStyle = g;
      ctx.strokeStyle = "rgba(184,151,95,.35)";
      ctx.lineWidth = .8 * dpr;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(s * .55, s * .4, s * .45, -s * .6, 0, -s);
      ctx.bezierCurveTo(-s * .45, -s * .6, -s * .55, s * .4, 0, s);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, s * .8); ctx.lineTo(0, -s * .7);
      ctx.strokeStyle = "rgba(184,151,95,.18)";
      ctx.stroke();
      ctx.restore();
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;
      ctx.clearRect(0, 0, w, h);
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.sway += .015 * dt; p.flip += .02 * dt;
        p.x += (p.vx + Math.sin(p.sway) * .5 * dpr) * dt;
        p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.y > h + p.s * 2) {
          if (petals.length > BASE) petals.splice(i, 1);
          else Object.assign(p, make(true));
          continue;
        }
        drawPetal(p);
      }
      requestAnimationFrame(frame);
    }
    function start() {
      if (reduceMotion || running) return;
      running = true; last = performance.now();
      requestAnimationFrame(frame);
    }
    function burst() {
      if (reduceMotion) return;
      for (let i = 0; i < 26; i++) petals.push(make(true));
      start();
    }
    resize();
    addEventListener("resize", resize);
    for (let i = 0; i < BASE; i++) petals.push(make(false));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) running = false; else start();
    });
    return { start, burst };
  })();

  /* ==========================================================================
     Music (optional)
     ========================================================================== */
  const Music = (() => {
    const btn = $("#musicBtn");
    if (!W.music) return { play() {} };
    const audio = new Audio(W.music);
    audio.loop = true; audio.volume = .5;
    btn.hidden = false;
    const sync = () => { btn.classList.toggle("is-playing", !audio.paused); btn.setAttribute("aria-label", audio.paused ? "Play music" : "Pause music"); };
    btn.addEventListener("click", () => { audio.paused ? audio.play().catch(() => {}) : audio.pause(); });
    audio.addEventListener("play", sync); audio.addEventListener("pause", sync);
    return { play() { audio.play().catch(() => {}); } };
  })();

  /* ==========================================================================
     Guest Wishes Book
     ========================================================================== */
  const FB_VER = "10.12.2";
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }
  const hasFirebase = () => !!(W.firebase && W.firebase.apiKey && W.firebase.projectId);
  const isLocalServer = () => /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);

  /* Shared local/API store — used when served via local preview server or W.wishesApi */
  function ApiStore(baseUrl) {
    let timer = null;
    let listener = null;
    let lastJson = "";
    async function fetchAll(onErr) {
      try {
        const res = await fetch(baseUrl, { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const raw = await res.text();
        if (raw !== lastJson) {
          lastJson = raw;
          const items = JSON.parse(raw);
          if (Array.isArray(items) && listener) listener(items);
        }
      } catch (err) {
        if (onErr) onErr(err);
      }
    }
    return {
      online: true,
      async init() {
        const res = await fetch(baseUrl, { cache: "no-store" });
        if (!res.ok) throw new Error("API unavailable");
        const items = await res.json();
        if (!Array.isArray(items)) throw new Error("Invalid wishes payload");
        lastJson = JSON.stringify(items);
      },
      subscribe(cb, onErr) {
        listener = cb;
        try { cb(JSON.parse(lastJson || "[]")); } catch {}
        timer = setInterval(() => { if (!document.hidden) fetchAll(onErr); }, 5000);
        return () => clearInterval(timer);
      },
      async add(w) {
        const res = await fetch(baseUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(w)
        });
        if (!res.ok) throw new Error("Failed to save wish");
        await fetchAll();
      }
    };
  }

  /* Online store — Firebase Firestore (shared with everyone) */
  function FirebaseStore() {
    let col;
    return {
      online: true,
      async init() {
        await loadScript(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app-compat.js`);
        await loadScript(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore-compat.js`);
        const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(W.firebase);
        col = app.firestore().collection("wishes");
      },
      subscribe(cb, onErr) {
        return col.orderBy("createdAt", "desc").limit(500).onSnapshot(snap => {
          cb(snap.docs.map(d => {
            const x = d.data({ serverTimestamps: "estimate" });
            return { id: d.id, name: x.name, relation: x.relation, message: x.message, time: x.createdAt ? x.createdAt.toMillis() : Date.now() };
          }));
        }, onErr);
      },
      add(w) {
        return col.add({ name: w.name, relation: w.relation, message: w.message, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      }
    };
  }

  /* Preview store — this device only (used until Firebase is configured) */
  function LocalStore() {
    const KEY = "aa-wedding-wishes";
    let listener;
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
    return {
      online: false,
      async init() {},
      subscribe(cb) { listener = cb; cb(read()); return () => {}; },
      async add(w) {
        const all = read();
        all.unshift({ id: "l" + Date.now(), ...w, time: Date.now() });
        localStorage.setItem(KEY, JSON.stringify(all.slice(0, 500)));
        listener && listener(read());
      }
    };
  }

  function timeAgo(ms) {
    const s = Math.max(0, (Date.now() - ms) / 1000);
    if (s < 60) return "Just now";
    if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " hr ago";
    if (s < 86400 * 7) { const d = Math.floor(s / 86400); return d + (d === 1 ? " day ago" : " days ago"); }
    return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase() || "♡";
  }

  async function initWishes() {
    const form = $("#wishForm"), list = $("#wishList"), empty = $("#wishEmpty");
    const nameI = $("#wishName"), relI = $("#wishRelation"), msgI = $("#wishMessage"), hp = $("#wishHp");
    const status = $("#wishStatus"), submit = $("#wishSubmit"), count = $("#wishCount"), note = $("#wishNote");
    const COOLDOWN = 5000, LAST_KEY = "aa-wish-last";
    let seen = new Set(), firstRender = true;

    msgI.addEventListener("input", () => { count.textContent = msgI.value.length; });
    // remember the guest's name for convenience
    nameI.value = localStorage.getItem("aa-wish-name") || "";

    let store;
    if (hasFirebase()) {
      store = FirebaseStore();
    } else if (W.wishesApi || isLocalServer()) {
      store = ApiStore(W.wishesApi || "/api/wishes");
    } else {
      store = LocalStore();
    }
    try { await store.init(); }
    catch (err) {
      console.warn("Online guest book unavailable, using preview mode.", err);
      store = LocalStore(); await store.init();
    }
    if (!store.online) {
      note.hidden = false;
      note.textContent = "Preview mode – wishes are stored on this device only. Connect Firebase (see README) or run the local preview server to share them with all guests.";
    }

    let timeNodes = [];
    function render(wishes) {
      $("#wishTotal").textContent = wishes.length;
      $("#wishWord").textContent = wishes.length === 1 ? "Wish" : "Wishes";
      empty.hidden = wishes.length > 0;
      $$(".wish", list).forEach(n => n.remove());
      timeNodes = [];
      const frag = document.createDocumentFragment();
      wishes.forEach((w) => {
        const isNew = !firstRender && !seen.has(w.id);
        const subEl = el("div", { class: "wish__sub", text: [w.relation, timeAgo(w.time)].filter(Boolean).join(" · ") });
        timeNodes.push({ el: subEl, relation: w.relation, time: w.time });
        const card = el("article", { class: "wish" + (isNew ? " is-new" : "") },
          icon("i-quote", "wish__quote"),
          el("p", { class: "wish__msg", text: w.message }),
          el("div", { class: "wish__meta" },
            el("span", { class: "wish__avatar", text: initials(w.name || "") }),
            el("div", {},
              el("div", { class: "wish__name", text: w.name }),
              subEl
            )
          )
        );
        frag.append(card);
      });
      list.append(frag);
      wishes.forEach(w => seen.add(w.id));
      firstRender = false;
    }

    store.subscribe(render, err => {
      console.error(err);
      note.hidden = false;
      note.textContent = "Couldn't load wishes right now. Please refresh the page.";
    });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (hp.value) return; // bot
      const name = nameI.value.trim().replace(/\s+/g, " ");
      const message = msgI.value.trim();
      const relation = relI.value;
      $$(".field", form).forEach(f => f.classList.remove("is-error"));
      if (!name) { nameI.parentElement.classList.add("is-error"); nameI.focus(); status.textContent = "Please enter your name."; return; }
      if (message.length < 2) { msgI.parentElement.classList.add("is-error"); msgI.focus(); status.textContent = "Please write a few words for the couple."; return; }
      const last = +localStorage.getItem(LAST_KEY) || 0;
      if (Date.now() - last < COOLDOWN) { status.textContent = "Thank you! Please wait a moment before sending another wish."; return; }

      submit.disabled = true;
      status.textContent = "Sending your wishes…";
      try {
        await store.add({ name: name.slice(0, 60), relation: relation.slice(0, 40), message: message.slice(0, 500) });
        localStorage.setItem(LAST_KEY, Date.now());
        localStorage.setItem("aa-wish-name", name);
        msgI.value = ""; count.textContent = "0";
        status.textContent = "";
        toast("Thank you, " + name.split(" ")[0] + "! Your wishes were added ♡");
        Petals.burst();
        list.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        console.error(err);
        status.textContent = "Sorry, your wish couldn't be sent. Please check your connection and try again.";
      } finally {
        submit.disabled = false;
      }
    });

    // keep "x min ago" labels fresh without rebuilding DOM
    setInterval(() => {
      timeNodes.forEach(item => {
        item.el.textContent = [item.relation, timeAgo(item.time)].filter(Boolean).join(" · ");
      });
    }, 60000);
  }

  /* ==========================================================================
     Share
     ========================================================================== */
  function initShare() {
    $("#shareBtn").addEventListener("click", async () => {
      const url = location.origin && location.origin !== "null" ? location.href.split("?")[0] : location.href;
      const data = { title: "Apeksha & Ashan – Wedding Invitation", text: "You're invited to the wedding of Apeksha & Ashan · 20.05.2027", url };
      if (navigator.share) { try { await navigator.share(data); } catch {} return; }
      try { await navigator.clipboard.writeText(url); toast("Invitation link copied ♡"); }
      catch { prompt("Copy this link:", url); }
    });
  }

  /* ==========================================================================
     Boot
     ========================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    greeting();
    fillDetails();
    renderSchedule();
    renderVenues();
    initSlider();
    initCountdown();
    initCalendar();
    initObservers();
    initOpener();
    initShare();
    initWishes();
    Petals.start();
  });
})();

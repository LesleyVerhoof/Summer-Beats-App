/* =====================================================================
   SUMMER BEATS – FESTIVAL BUDDY · APP LOGIC
   You normally don't need to change this file: texts, prices and photos
   are in js/data.js.
   ===================================================================== */
/* ---------------------------------------------------------------------
   HOW TO READ THIS FILE (for beginners)
   ---------------------------------------------------------------------
   This file is the "brain" of the app. It does three things:

   1. It keeps track of what the user did (favourites, basket, orders…).
      That is called the STATE, and it lives in the object  S  below.
   2. It builds the screens. Every screen is a small function that
      returns a piece of HTML as a text string. For example
      SCREENS.home() returns the HTML of the homepage.
   3. It listens to clicks. When you click something, it looks at the
      data-go="…" or data-act="…" attribute on that element and decides
      what to do (open a screen, add a favourite, …).

   After every change the screen is simply drawn again ("render").
   That is the whole idea: STATE  →  HTML  →  screen  →  click  →  STATE …

   Some JavaScript you will see a lot:
   • const x = …            a name for a value that does not change
   • let x = …              a name for a value that can change
   • (a) => a * 2           an "arrow function": a short way to write
                            function (a) { return a * 2; }
   • `Hi ${name}!`          a "template literal": text between backticks
                            where ${…} puts a value inside the text
   • list.map(x => …)       makes a new list by changing every item
   • list.filter(x => …)    keeps only the items where the test is true
   • list.find(x => …)      gives the first item where the test is true
   • .join("")              glues a list of texts together into one text
   • a ? b : c              "if a then b, else c" on one line
   --------------------------------------------------------------------- */

/* Everything is wrapped in (function () { … })(); so that our variable
   names don't clash with other scripts on the page. The function runs
   immediately. "use strict" makes JavaScript warn us about mistakes. */
(function () {
  "use strict";
  /* F = all the content from data.js, I = all the icons from icons.js.
     device = the <main id="device"> element in index.html. The whole
     app is drawn inside this element. */
  const F = window.FESTIVAL, I = window.ICONS;
  const device = document.getElementById("device");

  /* HELPERS: small tools that are used everywhere.
     • esc()    makes text safe to put inside HTML (so a "<" in a name
                can't break the page)
     • money()  9.5  →  "€ 9,50"   (Dutch style with a comma)
     • euro()   same, but 0 becomes "Free"
     • toMin()  "21:30" → minutes since midnight (1290). Times after
                midnight (like "01:00") get +24 hours, so the night
                still counts as the same festival day.
     • fmt()    the opposite: 1290 → "21:30"
     • NOW / TODAY  the demo clock from data.js (Friday 21:12)
     • store    saves and loads things in the browser (localStorage),
                so your favourites are still there after a refresh
     • stand() / artist() / activity()  find one item by its id */
  /* ---------------- helpers ---------------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => "€ " + n.toFixed(2).replace(".", ",");
  const euro = (n) => (n === 0 ? "Free" : money(n));
  const toMin = (t) => { let [h, m] = t.split(":").map(Number); if (h < 12) h += 24; return h * 60 + m; };
  const fmt = (min) => { let h = Math.floor(min / 60) % 24, m = min % 60; return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0"); };
  const NOW = toMin(F.app.demoNow.time), TODAY = F.app.demoNow.day;
  const dayOf = (id) => F.days.find((d) => d.id === id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem("sb_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("sb_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const stand = (id) => F.stands.find((s) => s.id === id);
  const artist = (id) => F.lineup.find((a) => a.id === id);
  const activity = (id) => F.activities.find((a) => a.id === id);

  /* STATE: everything the user can change while using the app.
     store.get("favs", …) means: load the saved favourites, or use the
     default list from data.js if nothing was saved yet.
     A Set is a list without duplicates, handy for favourites. */
  /* ---------------- state ---------------- */
  const S = {
    favs: new Set(store.get("favs", F.defaultFavorites)),
    favStands: new Set(store.get("favStands", ["taco"])),
    actPlans: store.get("actPlans", F.defaultActivityPlans),
    favFood: store.get("favFood", F.defaultFavoriteFood),
    basket: store.get("basket", {}),
    orders: store.get("orders", []),
    notif: store.get("notif", true),
    userName: store.get("userName", F.user.name),
    lineupDay: TODAY, genre: "All", agendaDay: TODAY,
    exploreTab: "food", exploreFilter: "wait", search: "",
    mapTab: "food", mapSearch: "", sheetLevel: 0, mapFocus: null, mapView: null,
    opt: {}, slot: {}, pay: "app",
    waits: Object.fromEntries(F.stands.map((s) => [s.id, s.wait])),
    chat: null
  };
  // save(): write the important parts of the state to the browser.
  const save = () => {
    store.set("favs", [...S.favs]); store.set("favStands", [...S.favStands]); store.set("actPlans", S.actPlans);
    store.set("favFood", S.favFood); store.set("basket", S.basket); store.set("orders", S.orders); store.set("notif", S.notif); store.set("userName", S.userName);
  };

  /* WALKING TIMES
     data.js has a list of walking times between places, e.g. Podium 1 →
     Podium 2 = 5 min. Here we make a table DIST[from][to] with the
     shortest time between ANY two places. If there is no direct path, the
     loop (the "Floyd–Warshall" method) tries every place in between and
     keeps the fastest route. walk(a, b) then gives the minutes. */
  /* ---------------- walking times (shortest routes) ---------------- */
  const P = Object.keys(F.places), DIST = {};
  P.forEach((a) => { DIST[a] = {}; P.forEach((b) => (DIST[a][b] = a === b ? 0 : 999)); });
  F.walking.forEach(([a, b, m]) => { DIST[a][b] = Math.min(DIST[a][b], m); DIST[b][a] = Math.min(DIST[b][a], m); });
  const DIRECT = JSON.parse(JSON.stringify(DIST));
  P.forEach((k) => P.forEach((i) => P.forEach((j) => { if (DIST[i][k] + DIST[k][j] < DIST[i][j]) DIST[i][j] = DIST[i][k] + DIST[k][j]; })));
  // use the walking time from data.js when it exists, otherwise the shortest route
  const walk = (a, b) => (a && b && DIRECT[a] && DIRECT[a][b] < 999 ? DIRECT[a][b] : DIST[a] && DIST[a][b] < 999 ? DIST[a][b] : 5);

  /* WAIT LEVELS: turn a number of minutes into short / medium / long,
     with the little 3-bar meter and the coloured badge. */
  /* ---------------- wait levels ---------------- */
  const level = (w) => (w <= 5 ? "short" : w <= 10 ? "mid" : "long");
  const levelName = { short: "Short", mid: "Medium", long: "Long" };
  const meter = (lv) => `<span class="meter ${lv}"><i></i><i></i><i></i></span>`;
  const badge = (w) => { const lv = level(w); return `<span class="badge">${meter(lv)}<span class="lvl-${lv}">${levelName[lv]}</span><span class="m">${w} min</span></span>`; };

  /* BASKET: S.basket looks like { burger: { "Classic burger": 2 } }
     basketCount() counts the items, basketTotal() adds up the prices.
     .reduce() walks through a list and builds one result (a sum). */
  /* ---------------- basket ---------------- */
  const basketOf = (sid) => S.basket[sid] || {};
  const basketCount = (sid) => Object.values(basketOf(sid)).reduce((a, b) => a + b, 0);
  const basketTotal = (sid) => { const st = stand(sid); return Object.entries(basketOf(sid)).reduce((t, [n, q]) => t + (st.menu.find((m) => m.name === n) || { price: 0 }).price * q, 0); };

  /* PICKUP SLOTS: makes 6 time slots, 15 minutes apart, starting about
     15 minutes from now. The labels ("Full", "1 left"…) are fake demo
     values. The third slot is picked by default. */
  /* ---------------- slots ---------------- */
  function slotsFor(sid) {
    const first = Math.ceil((NOW + 15) / 15) * 15, free = ["Full", "1 left", "4 left", "6 left", "8 left", "9 left"];
    return free.map((f, i) => ({ t: first + i * 15, label: f, full: f === "Full", low: f === "1 left" }));
  }
  const defaultSlot = (sid) => S.slot[sid] || slotsFor(sid)[2].t;

  /* ROUTER: decides which screen is visible.
     • stack is a list of screens you visited, like browser history.
       go() adds a screen, back() removes the last one.
       The 5 tab-bar screens (TABS) reset the stack.
     • setHash() puts the screen name in the address bar (#/explore),
       so a refresh opens the same screen again.
     • render() is the most important function: it calls the screen
       function (e.g. SCREENS.explore), puts the returned HTML inside
       the phone, and adds the status bar and tab bar around it.
       "anim" is the slide-in animation, keepScroll keeps your scroll
       position when the same screen is redrawn (rerender). */
  /* ---------------- router ---------------- */
  const TABS = ["home", "lineup", "map", "explore", "agenda"];
  const WITH_TABBAR = ["home", "lineup", "map", "explore", "agenda", "ticket", "account"];
  let stack = [];
  function setHash(r) { try { const h = "#/" + r.name + (r.params ? "/" + encodeURIComponent(r.params) : ""); if (location.hash !== h) history.replaceState(null, "", h); } catch (e) { /* some hosts block this – the app works without it */ } }
  function go(name, params = null, anim = "push") {
    const r = { name, params };
    S.julesOpen = false; // going to another screen closes the Jules pop-up
    if (TABS.includes(name)) { stack = [r]; anim = anim === "push" ? "fade" : anim; } else stack.push(r);
    setHash(r); render(anim);
  }
  function replace(name, params = null) { stack[stack.length - 1] = { name, params }; setHash(stack[stack.length - 1]); render("push"); }
  function back() { if (stack.length > 1) { stack.pop(); setHash(stack[stack.length - 1]); render("pop"); } else go("home", null, "fade"); }
  const cur = () => stack[stack.length - 1];

  function render(anim, keepScroll) {
    const r = cur(), fn = SCREENS[r.name] || SCREENS.home;
    const prev = device.querySelector(".screen"), prevSheet = device.querySelector(".sheet .inner");
    const top = keepScroll && prev ? prev.scrollTop : 0, sheetTop = keepScroll && prevSheet ? prevSheet.scrollTop : 0;
    const out = fn(r.params);
    const tab = WITH_TABBAR.includes(r.name);
    device.innerHTML =
      `<div class="statusbar"><span>${F.app.demoNow.time}</span><span class="bat"><i></i></span></div>` +
      `<div class="screen ${tab ? "" : "no-tab"} ${anim ? "enter-" + anim : ""}">${out.html}</div>` +
      (out.overlay || "") +
      (tab ? tabbar(TABS.includes(r.name) ? r.name : r.name === "ticket" || r.name === "account" ? "home" : "") : "") +
      (r.name !== "jules" ? julesBubble() + (S.julesOpen ? julesPop() : "") : "");
    // tells the CSS where the Jules button must sit (above the tab bar or above a bottom button)
    device.classList.toggle("has-tab", tab);
    device.classList.toggle("has-cta", /class="(cta-bar|composer)/.test(out.overlay || ""));
    device.classList.toggle("on-map", r.name === "map");
    const sc = device.querySelector(".screen");
    if (keepScroll) { sc.scrollTop = top; const sh = device.querySelector(".sheet .inner"); if (sh) sh.scrollTop = sheetTop; }
    if (out.after) out.after(sc);
    if (S.julesOpen && r.name !== "jules") julesPopReady();
  }
  const rerender = () => render(null, true);

  // tabbar(): the 5 round buttons at the bottom. The active one gets class "on".
  function tabbar(active) {
    const items = [["home", "Home"], ["lineup", "Line-up"], ["map", "Map"], ["explore", "Explore"], ["agenda", "Agenda"]];
    return `<nav class="tabbar">${items.map(([k, l]) => `<button class="${k === active ? "on" : ""}" data-go="${k}">${I[k]}<span>${l}</span></button>`).join("")}</nav>`;
  }

  /* MODAL = the pop-up that slides up from the bottom (with a dark
     "backdrop" behind it; clicking the backdrop closes it).
     TOAST = the small white message that disappears after 2.2 seconds. */
  /* ---------------- modal & toast ---------------- */
  function modal(html, cls = "") {
    closeModal();
    device.insertAdjacentHTML("beforeend", `<div class="backdrop" data-act="close"></div><div class="modal ${cls}"><div class="handle"></div>${html}</div>`);
  }
  function closeModal() { device.querySelectorAll(".backdrop,.modal").forEach((e) => e.remove()); }
  let toastT;
  function toast(msg) {
    device.querySelectorAll(".toast").forEach((e) => e.remove());
    device.insertAdjacentHTML("beforeend", `<div class="toast">${esc(msg)}</div>`);
    clearTimeout(toastT); toastT = setTimeout(() => device.querySelectorAll(".toast").forEach((e) => e.remove()), 2200);
  }

  /* SHARED BITS: small pieces of HTML used on several screens, so we
     only have to write them once (heart button, "Show on map" button,
     back button, the QR code on the vinyl record, a photo or a coloured
     block when there is no photo). */
  /* ---------------- shared bits ---------------- */
  const heartBtn = (id, cls = "", size = 20) => `<button class="heart ${cls}" data-act="fav" data-id="${id}" aria-label="Favorite">${I.heart(S.favs.has(id), size)}</button>`;
  // the small "Show on map" button; target = "stand:taco", "act:silent", "fac:water", "stage:p1" or "bar"
  const mapBtn = (target, label = F.texts.showOnMap) => `<span class="maplink" role="button" data-act="route" data-id="${target}">${I.pin}${label ? " " + esc(label) : ""}</span>`;
  const gcls = (g) => "g-" + (g === "R&B" ? "RB" : g);
  const backBtn = (extra = "") => { const cls = (extra.match(/class="([^"]*)"/) || [])[1] || ""; extra = extra.replace(/class="[^"]*"/, ""); return `<button class="iconbtn round ${cls}" data-act="back" aria-label="Back" ${extra}>${I.back}</button>`; };
  // QR code on a pastel record sleeve, with the vinyl record sliding out on the right
  const vinyl = (alt, cls = "") => `<div class="vinyl-wrap ${cls}"><div class="record"><span class="lbl"></span></div><div class="sleeve"><img src="${F.user.qr}" alt="${esc(alt)}"></div></div>`;
  const thumb = (src, cls = "ph", style = "") => (src ? `<img src="${src}" alt="" style="${style}">` : `<div class="${cls}" style="${style}"></div>`);

  /* =====================================================================
     SCREENS
     ===================================================================== */
  const SCREENS = {};

  /* ---------- HOME ----------
     Builds the homepage. First it calculates what to show:
     • upcoming = artists of today that haven't started yet, sorted by time
     • next     = the artists of the first upcoming time slot (one per stage)
     • queues   = food trucks sorted from shortest to longest wait
     Then it returns { html } – the whole page as one big text.
     Look for data-go="…" (opens a screen) and data-act="…" (does an
     action from the ACT list near the bottom of this file). */
  /* ---------- HOME ---------- */
  SCREENS.home = () => {
    const day = dayOf(TODAY);
    const upcoming = F.lineup.filter((a) => a.day === TODAY && a.type === "artist" && toMin(a.start) >= NOW).sort((a, b) => toMin(a.start) - toMin(b.start));
    const nextStart = upcoming.length ? upcoming[0].start : null;
    const next = upcoming.filter((a) => a.start === nextStart).sort((a, b) => a.stage.localeCompare(b.stage));
    const queues = [...F.stands].sort((a, b) => S.waits[a.id] - S.waits[b.id]);
    const html = `
      <div class="topbar">
        <button class="logo-btn" data-act="logo" aria-label="Home"><img src="${F.app.logo}" alt="Summer Beats logo"></button>
        <div class="brand brand-pill">${esc(F.app.name)}</div>
        <button class="iconbtn" data-go="account" aria-label="Account" style="color:var(--peach)">${I.user}</button>
      </div>
      <p class="hello">${esc(F.user.greeting.replace("{name}", S.userName))}</p>
      <div class="daytitle">${esc(day.title)}</div>
      <button class="hero pressable" data-go="buy">
        <div class="meta"><span>Doors open ${esc(F.app.doors)}</span><span>${esc(F.app.location)}</span></div>
        <div class="t1">${esc(F.app.festival)}</div><div class="t2">${esc(F.app.festivalYear)}</div>
        <div class="d">${esc(F.app.dates)} · until ${esc(F.app.end)}</div>
      </button>
      <div class="h2"><h2>${esc(F.texts.upNext)}${nextStart ? "" : ""}</h2><button data-go="lineup">Line-up</button></div>
      ${next.length ? `<div class="vibe">${next.map((a) => `<div><div class="pod">${F.stages[a.stage].name}</div>
        <div class="act-card pressable" data-act="artist" data-id="${a.id}" role="button">
          ${a.photo ? `<img src="${a.photo}" alt="">` : `<div class="ph"></div>`}
          <div class="info"><b>${esc(a.name)}</b><div class="small muted">${esc(a.genre)}</div><div class="t">${a.start}–${a.end}</div></div>
          ${heartBtn(a.id)}
        </div></div>`).join("")}</div>` : `<div class="empty">No more shows today. See you tomorrow!</div>`}
      <div class="h2"><h2>${esc(F.texts.shortestQueues)}</h2><button data-go="explore">Explore</button></div>
      <div class="hscroll">${queues.map((s) => `<button class="food-card pressable" data-go="stand" data-p="${s.id}">
          <img src="${s.photo}" alt=""><div><b>${esc(s.name)}</b><div class="small muted">${s.walk} min walk</div><div style="margin-top:12px">${badge(S.waits[s.id])}</div></div></button>`).join("")}
        <button class="food-card pressable" data-go="bar"><img src="${F.bar.photo}" alt=""><div><b>${esc(F.bar.name)}</b><div class="small muted">${walk(F.youAreHere, "bar")} min walk</div><div style="margin-top:12px">${badge(F.bar.wait)}</div></div></button></div>
      <div class="h2"><h2>${esc(F.texts.talkToJules)}</h2><button data-go="jules">Festival Buddy</button></div>
      <button class="jules-teaser pressable" data-go="jules"><img src="${F.jules.photo}" alt=""><div class="grow"><div style="font-size:14px">${esc(F.texts.julesTeaser)}</div><div class="xs muted" style="margin-top:4px">Line-up · food · queues · finding your way</div></div>${I.chev}</button>
      <div class="h2"><h2>Activities today</h2><button data-go="explore" data-act="exploreTab" data-id="act">Open ${esc(F.activityHours)}</button></div>
      <div class="hscroll">${F.activities.map((a) => `<button class="photo-act pressable" data-act="activity" data-id="${a.id}">
          <div class="pic">${thumb(a.photo)}<span class="nr">${a.nr || "★"}</span></div>
          <div class="txt"><b>${esc(a.name)}</b><div class="xs muted">${walk(F.youAreHere, a.place)} min walk</div></div></button>`).join("")}</div>
      <div class="h2"><h2>Good to know</h2></div>
      <div class="card">
        <button class="set-row" data-act="info" data-id="emergency"><span class="letter rose">!</span><div class="grow"><b>Emergency? Call 112</b><div class="small muted">First aid: bottom left, next to the toilets</div></div>${I.chev}</button>
        <button class="set-row" data-act="facility" data-id="water"><span class="letter sky">💧</span><div class="grow"><b>Free water</b><div class="small muted">Water point at the info desk · ${walk(F.youAreHere, "water")} min walk</div></div>${I.chev}</button>
        <button class="set-row" data-act="facility" data-id="charging"><span class="letter mint">⚡</span><div class="grow"><b>Charge your phone</b><div class="small muted">Middle, below the drink bar · ${walk(F.youAreHere, "charging")} min walk</div></div>${I.chev}</button>
        <button class="set-row" data-act="info" data-id="rules"><span class="letter butter">i</span><div class="grow"><b>Festival rules</b><div class="small muted">16+, bag check, no re-entry</div></div>${I.chev}</button>
      </div>`;
    return { html };
  };

  /* ---------- LINE-UP ----------
     A timetable with two columns (Podium 1 and Podium 2).
     PPH = pixels per hour (88). y("21:30") calculates how far from the top
     a set starts, so every card gets  top  and  height  in pixels.
     The "after" function runs after the HTML is on the screen: it adds a
     scroll listener for the sticky header and scrolls to the current time. */
  /* ---------- LINE-UP ---------- */
  SCREENS.lineup = () => {
    const PPH = 88, START = toMin("15:30"), END = toMin("02:00");
    const y = (t) => ((toMin(t) - START) / 60) * PPH;
    const sets = F.lineup.filter((a) => a.day === S.lineupDay);
    const H = ((END - START) / 60) * PPH;
    let hours = "", lines = "";
    for (let m = toMin("16:00"); m < END; m += 60) { const yy = ((m - START) / 60) * PPH; hours += `<span style="top:${yy}px">${fmt(m)}</span>`; lines += `<div class="tt-line" style="top:${yy}px"></div>`; }
    const col = (stg) => sets.filter((a) => a.stage === stg).map((a) => {
      const top = y(a.start) + 3, h = y(a.end) - y(a.start) - 6, match = S.genre === "All" || a.genre === S.genre;
      return `<div class="set ${a.type === "dj" ? "dj dj-" + a.stage : "art " + gcls(a.genre)} ${match ? "" : "dim-out"} pressable" style="top:${top}px;height:${h}px" data-act="artist" data-id="${a.id}" role="button">
        <b>${esc(a.name)}</b><span class="tm">${a.start}–${a.end} · ${esc(a.genre)}</span>${heartBtn(a.id, "", 24)}</div>`;
    }).join("");
    const isToday = S.lineupDay === TODAY;
    const html = `
      <h1 class="display">${esc(F.texts.lineupTitle)}</h1><p class="sub">${esc(F.texts.lineupSub)}</p>
      <div class="seg">${F.days.map((d) => `<button class="${d.id === S.lineupDay ? "on" : ""}" data-act="lineupDay" data-id="${d.id}">${d.label}</button>`).join("")}</div>
      <!-- the genre filters and the podium bar stick to the top together while you scroll -->
      <div class="lu-sticky">
        <div class="chips">${["All", ...F.genres].map((g) => `<button class="chip ${g === S.genre ? "on" : ""}" data-act="genre" data-id="${g}">${esc(g)}</button>`).join("")}</div>
        <div class="tt-head"><span></span><div>PODIUM 1 · MAIN</div><div>PODIUM 2</div></div>
      </div>
      <div class="tt">
        <div class="tt-body" style="height:${H}px">
          <div class="tt-hours">${hours}</div>
          <div class="tt-col">${lines}${col("p1")}</div>
          <div class="tt-col">${col("p2")}</div>
          ${["21:00", "22:30"].map((t) => `<div class="breaknote" style="top:${y(t) + PPH / 4 - 6}px">${esc(F.texts.breakNote)}</div>`).join("")}
          ${isToday ? `<div class="nowline" style="top:${((NOW - START) / 60) * PPH}px"><span>${F.app.demoNow.time}</span></div>` : ""}
        </div>
      </div>`;
    return { html, after: (sc) => {
      // the filters + podium bar only get a solid background while they stick to the top,
      // so the artist cards scroll underneath instead of showing through
      const head = sc.querySelector(".lu-sticky");
      const onScroll = () => head.classList.toggle("stuck", head.getBoundingClientRect().top - sc.getBoundingClientRect().top <= 41);
      sc.addEventListener("scroll", onScroll, { passive: true }); requestAnimationFrame(onScroll);
      if (!S._lineupScrolled) { sc.scrollTop = Math.max(0, (isToday ? ((NOW - START) / 60) * PPH : ((toMin("19:30") - START) / 60) * PPH) - 120); S._lineupScrolled = true; } } };
  };

  /* ---------- MAP ----------
     mapItems() makes the list in the bottom sheet (food, artists,
     activities, facilities, favourites), filtered by the search box. */
  /* ---------- MAP ---------- */
  function mapItems() {
    const q = S.mapSearch.trim().toLowerCase();
    const food = [...F.stands].sort((a, b) => a.letter.localeCompare(b.letter)).map((s) => ({ kind: "stand", id: s.id, letter: s.letter, cls: "", name: s.name, sub: `${s.walk} min walk from your location`, badge: S.waits[s.id], tab: "food" }));
    food.push({ kind: "bar", id: "bar", letter: "🍹", cls: "butter", name: F.bar.name, sub: F.bar.where, badge: F.bar.wait, tab: "food" });
    const arts = F.lineup.filter((a) => a.day === TODAY).map((a) => ({ kind: "artist", id: a.id, letter: a.stage === "p1" ? "P1" : "P2", cls: "lav", name: a.name, sub: `${F.stages[a.stage].name} · ${a.start}–${a.end}`, plain: a.type === "dj", tab: "artists" }));
    const acts = F.activities.map((a) => ({ kind: "activity", id: a.id, letter: a.nr || "★", cls: "lav", name: a.name, sub: `${a.where} · ${walk(F.youAreHere, a.place)} min walk`, plain: true, tab: "activities" }));
    const fac = F.facilities.map((f) => ({ kind: "facility", id: f.id, letter: { toilets: "WC", firstaid: "+", water: "💧", charging: "⚡", info: "i", lockers: "🔒", bikes: "🚲", parking: "P", exits: "EX" }[f.id] || "•", cls: { toilets: "sky", firstaid: "rose", water: "sky", charging: "mint", info: "mint" }[f.id] || "butter", name: f.name, sub: `${f.where} · ${walk(F.youAreHere, f.place)} min walk`, plain: true, tab: "other", badge: f.wait }));
    const favs = [...arts.filter((a) => S.favs.has(a.id)), ...food.filter((f) => S.favStands.has(f.id))].map((x) => ({ ...x, tab: "favorites" }));
    const all = { favorites: favs, food, artists: arts, activities: acts, other: fac };
    if (q) return [...food, ...arts, ...acts, ...fac].filter((x) => (x.name + " " + x.sub).toLowerCase().includes(q));
    return all[S.mapTab];
  }
  const rowHtml = (x) => `<button class="list-row pressable" data-act="open" data-kind="${x.kind}" data-id="${x.id}">
      <span class="letter ${x.cls}">${esc(x.letter)}</span>
      <div class="grow"><div class="nm ${x.plain ? "plain" : ""}">${esc(x.name)}</div><div class="xs muted">${esc(x.sub)}</div></div>
      ${x.badge != null ? badge(x.badge) : I.chev}</button>`;
  const MAP_TABS = [["favorites", "Favorites"], ["food", "Food & Drinks"], ["artists", "Artists"], ["activities", "Activities"], ["other", "Facilities"]];
  const mapChips = () => MAP_TABS.map(([k, l]) => `<button class="chip ${k === S.mapTab && !S.mapSearch ? "on" : ""}" data-act="mapTab" data-id="${k}">${l}</button>`).join("");
  const mapList = (items) => (items.length ? items.map(rowHtml).join("") : S.mapSearch ? `<div class="empty">No results for “${esc(S.mapSearch)}”.</div>` : `<div class="empty">Nothing here yet. Tap a heart in the line-up to add favorites.</div>`);

  /* MAP: PAN, ZOOM AND ROUTE
     The map image is 1600 × 987 pixels. We move and scale it with a CSS
     "transform". S.mapView = { s: scale, x: left, y: top }.
     • spotOf("stand:taco") → where Taco Loco is on the map + walking time
     • mapFit()     chooses a zoom so "You are here" and the target fit
     • mapClamp()   stops you from dragging the map completely off-screen
     • mapApply()   moves the image, the pin, the labels and draws the
                    curved route line (an SVG <path>, "Q" = a curve)
     • mapZoom()    zooms in or out around a point (mouse / fingers)
     • mapGestures() listens to the mouse and fingers: drag = move,
                    two fingers = pinch, mouse wheel = zoom
     • setSheet()   makes the list at the bottom bigger or smaller */
  /* ---------- map: where things are, pan & zoom, route line ---------- */
  const MAP_W = 1600, MAP_H = 987, ROUTE = "#C72463"; // ROUTE = colour of the "You are here" pin
  function spotOf(target) {
    if (!target) return null;
    const [kind, id] = target.split(":"), M = F.mapSpots, Y = F.youAreHere;
    const mins = (place) => Math.max(1, walk(Y, place));
    if (kind === "stand") { const s = stand(id); return s && { xy: M["stand" + s.letter], name: s.name, sub: `Food truck ${s.letter} · Chill & food zone`, mins: s.walk }; }
    if (kind === "bar") return { xy: M.bar, name: F.bar.name, sub: F.bar.where, mins: mins("bar") };
    if (kind === "stage") return { xy: M[id], name: F.stages[id].long, sub: id === Y ? "You are right next to it" : "Stage", mins: mins(id) };
    if (kind === "act") { const a = activity(id); return a && { xy: a.nr ? M["act" + a.nr] : M[a.place], name: a.name, sub: a.where, mins: mins(a.place) }; }
    if (kind === "fac") { const f = F.facilities.find((x) => x.id === id); return f && { xy: M[f.id] || M[f.place], name: f.name, sub: f.where, mins: mins(f.place) }; }
    return null;
  }
  /* The list at the bottom of the map ("sheet") has 3 heights:
     level 0 = low (34%), level 1 = half the screen, level 2 = up to just below the search bar.
     You can drag the grey handle, scroll the list (goes to half) or tap the map (goes back down). */
  const SHEET_TOP_GAP = 110; // px from the top: stays below the search bar
  const sheetMaxFrac = () => 1 - SHEET_TOP_GAP / device.clientHeight;
  const sheetFrac = (lv = S.sheetLevel) => [0.34, 0.5, sheetMaxFrac()][lv];
  let sheetLock = 0;
  function setSheet(lv) {
    if (lv > S.sheetLevel && Date.now() < sheetLock) return;
    if (S.sheetLevel === lv) return; S.sheetLevel = lv;
    const sh = device.querySelector(".sheet"); if (sh) sh.style.height = sheetFrac() * 100 + "%";
    if (lv === 0) { sheetLock = Date.now() + 600; const inner = device.querySelector(".sheet .inner"); if (inner) inner.scrollTo({ top: 0, behavior: "smooth" }); }
  }
  function sheetDrag() {
    const sh = device.querySelector(".sheet"), grab = device.querySelector(".sheet-grab"); if (!sh || !grab) return;
    let start = null;
    grab.addEventListener("pointerdown", (e) => { grab.setPointerCapture(e.pointerId); start = { y: e.clientY, h: sh.getBoundingClientRect().height, moved: false }; sh.classList.add("dragging"); });
    grab.addEventListener("pointermove", (e) => {
      if (!start) return; const dy = start.y - e.clientY; if (Math.abs(dy) > 4) start.moved = true;
      const H = device.clientHeight, h = Math.max(H * 0.25, Math.min(H * sheetMaxFrac(), start.h + dy));
      sh.style.height = h + "px";
    });
    const end = () => {
      if (!start) return; sh.classList.remove("dragging");
      const H = device.clientHeight, frac = sh.getBoundingClientRect().height / H;
      let lv;
      if (!start.moved) lv = S.sheetLevel === 0 ? 1 : 0; // a tap: open / close
      else lv = [0, 1, 2].reduce((b, l) => (Math.abs(sheetFrac(l) - frac) < Math.abs(sheetFrac(b) - frac) ? l : b), 0); // snap to the nearest height
      start = null; S.sheetLevel = -1; sheetLock = 0; setSheet(lv);
    };
    grab.addEventListener("pointerup", end); grab.addEventListener("pointercancel", end);
  }
  function mapFit() {
    const w = device.clientWidth, h = device.clientHeight, top = 112, bottom = h * (1 - sheetFrac()) - 14;
    const f = spotOf(S.mapFocus);
    let cx = 880, cy = 440, s = 0.42;
    if (f) {
      const [ax, ay] = F.mapSpots.you, [bx, by] = f.xy, pad = 150;
      const bw = Math.abs(ax - bx) + pad * 2, bh = Math.abs(ay - by) + pad * 2;
      s = Math.max(0.3, Math.min(0.62, (w - 30) / bw, (bottom - top) / bh));
      cx = (ax + bx) / 2; cy = (ay + by) / 2;
    }
    S.mapView = { s, x: w / 2 - cx * s, y: (top + bottom) / 2 - cy * s };
  }
  function mapClamp() {
    const V = S.mapView, w = device.clientWidth, h = device.clientHeight;
    V.s = Math.max(0.24, Math.min(1.6, V.s));
    V.x = Math.min(w * 0.6, Math.max(w * 0.4 - MAP_W * V.s, V.x));
    V.y = Math.min(h * 0.55, Math.max(h * 0.2 - MAP_H * V.s, V.y));
  }
  function mapApply() {
    const wrap = device.querySelector("#mapwrap"); if (!wrap) return;
    const V = S.mapView, P = ([x, y]) => [V.x + x * V.s, V.y + y * V.s];
    wrap.querySelector(".map-stage").style.transform = `translate(${V.x}px,${V.y}px) scale(${V.s})`;
    const [yx, yy] = P(F.mapSpots.you);
    const pos = (sel, x, y) => { const e = wrap.querySelector(sel); if (e) { e.style.left = x + "px"; e.style.top = y + "px"; } };
    pos("#youpin", yx, yy); pos("#youlbl", yx, yy - 52);
    const f = spotOf(S.mapFocus), svg = wrap.querySelector("#maproute");
    if (!f) { svg.innerHTML = ""; return; }
    const [tx, ty] = P(f.xy), dx = tx - yx, dy = ty - yy, len = Math.hypot(dx, dy) || 1;
    // a soft curve between you and the target
    let nx = -dy / len, ny = dx / len; if (ny > 0) { nx = -nx; ny = -ny; }
    const bend = Math.min(60, len * 0.22), cx = (yx + tx) / 2 + nx * bend, cy = (yy + ty) / 2 + ny * bend;
    const d = `M${yx} ${yy} Q${cx} ${cy} ${tx} ${ty}`;
    svg.innerHTML = `<path d="${d}" stroke="#fff" stroke-opacity=".9" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="${ROUTE}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="1 12" class="route-dots"/>`;
    pos("#tring", tx, ty); pos("#tlbl", tx, ty - 34);
    // short route: put the walking time under the target, otherwise halfway the line
    const bub = wrap.querySelector("#wbub");
    if (len < 150) pos("#wbub", tx, ty + 40); else pos("#wbub", 0.25 * yx + 0.5 * cx + 0.25 * tx, 0.25 * yy + 0.5 * cy + 0.25 * ty);
    if (bub) bub.style.zIndex = 3;
  }
  function mapZoom(f, cx, cy) {
    const V = S.mapView, w = device.clientWidth, h = device.clientHeight;
    if (cx == null) { cx = w / 2; cy = h * (1 - sheetFrac()) / 2 + 50; }
    const ns = Math.max(0.24, Math.min(1.6, V.s * f)), k = ns / V.s;
    V.x = cx - (cx - V.x) * k; V.y = cy - (cy - V.y) * k; V.s = ns; mapClamp(); mapApply();
  }
  function mapGestures() {
    const wrap = device.querySelector("#mapwrap"); if (!wrap) return;
    const pts = new Map(), local = (e) => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    wrap.addEventListener("pointerdown", (e) => { setSheet(0); wrap.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); wrap.classList.add("grabbing"); });
    wrap.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      const p = pts.get(e.pointerId), n = local(e), V = S.mapView;
      if (pts.size === 1) { V.x += n.x - p.x; V.y += n.y - p.y; mapClamp(); mapApply(); }
      else { const o = [...pts.entries()].find(([k]) => k !== e.pointerId)[1];
        const d0 = Math.hypot(p.x - o.x, p.y - o.y), d1 = Math.hypot(n.x - o.x, n.y - o.y);
        if (d0 > 0) mapZoom(d1 / d0, (n.x + o.x) / 2, (n.y + o.y) / 2); }
      pts.set(e.pointerId, n);
    });
    const end = (e) => { pts.delete(e.pointerId); if (!pts.size) wrap.classList.remove("grabbing"); };
    wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
    wrap.addEventListener("wheel", (e) => { e.preventDefault(); const n = local(e); mapZoom(Math.exp(-e.deltaY * 0.0018), n.x, n.y); }, { passive: false });
    wrap.addEventListener("dblclick", (e) => { const n = local(e); mapZoom(1.6, n.x, n.y); });
  }
  SCREENS.map = () => {
    const items = mapItems(), f = spotOf(S.mapFocus);
    if (!f) S.mapFocus = null;
    const html = `<div class="map-wrap" id="mapwrap">
        <div class="map-stage"><img class="map-img" src="${F.map.image}" alt="Festival map" draggable="false"></div>
        <svg class="map-route" id="maproute"></svg>
        ${f ? `<div class="target-ring" id="tring"></div><div class="target-lbl" id="tlbl">${esc(f.name)}</div><div class="walk-bubble" id="wbub">🚶 ${f.mins} min walk</div>` : ""}
        <img class="you-pin" id="youpin" src="${F.map.pin}" alt="" draggable="false">
        <div class="you" id="youlbl">${I.pin} You are here</div>
      </div>`;
    const routeCard = f ? `<div class="route-card"><span class="rc-dot">${I.pin}</span><div class="grow"><div class="xs muted">Route to</div><b>${esc(f.name)}</b><div class="xs muted">${esc(f.sub)}</div></div>
        <div class="rc-min"><b>${f.mins}</b><span>min walk</span></div></div>
        <button class="chip" style="margin:0 0 12px" data-act="endRoute">End route</button>` : "";
    const overlay = `
      <div class="map-search"><label class="search">${I.search}<input id="mapq" placeholder="${esc(F.texts.search)}" value="${esc(S.mapSearch)}"></label>
        <button class="iconbtn round" data-act="locate" aria-label="Show where I am" style="color:${ROUTE}">${I.pin.replace('width="14" height="14"', 'width="20" height="20"')}</button></div>
      <div class="zoom-ctl"><button data-act="zoom" data-v="in" aria-label="Zoom in">${I.plus}</button><button data-act="zoom" data-v="out" aria-label="Zoom out">${I.minus}</button></div>
      <div class="sheet" style="height:${sheetFrac() * 100}%">
        <div class="sheet-grab" role="button" aria-label="Drag to resize the list"><span class="handle"></span></div>
        <div class="inner">${routeCard}
          <div class="chips" id="sheetchips" style="margin-bottom:12px">${mapChips()}</div>
          <div id="sheetlist">${mapList(items)}</div>
        </div></div>`;
    return { html, overlay, after: () => { if (!S.mapView) mapFit(); mapClamp(); mapApply(); mapGestures(); sheetScroll(); sheetDrag(); bindInput("#mapq", (v) => { S.mapSearch = v; refreshSheet(); }); } };
  };
  // sheetScroll(): when you scroll the list, the sheet rises to half the screen.
  function sheetScroll() {
    const inner = device.querySelector(".sheet .inner"); if (!inner) return;
    let last = inner.scrollTop;
    inner.addEventListener("scroll", () => { if (inner.scrollTop > last + 2 && S.sheetLevel < 1) setSheet(1); last = inner.scrollTop; }, { passive: true });
    inner.addEventListener("wheel", (e) => { if (e.deltaY > 0 && S.sheetLevel < 1) setSheet(1); }, { passive: true });
    let y0 = null;
    inner.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
    inner.addEventListener("touchmove", (e) => { if (y0 != null && y0 - e.touches[0].clientY > 6 && S.sheetLevel < 1) setSheet(1); }, { passive: true });
  }
  function refreshSheet() {
    const c = device.querySelector("#sheetchips"), l = device.querySelector("#sheetlist"); if (!c || !l) return;
    c.innerHTML = mapChips(); l.innerHTML = mapList(mapItems());
  }
  // bindInput(): run a function every time you type in a search box.
  function bindInput(sel, fn) { const el = device.querySelector(sel); if (el) el.addEventListener("input", () => fn(el.value)); }

  /* ---------- EXPLORE ----------
     standMatches() checks a food truck against the search text and the
     Vegetarian/Halal filter. standRow / barRow / artistRow build one row.
     exploreList() builds the list for the chosen tab (S.exploreTab).
     The food list is always sorted from shortest to longest queue. */
  /* ---------- EXPLORE ---------- */
  function standMatches(s) {
    const q = S.search.trim().toLowerCase();
    if (q && !(s.name + " " + s.short + " " + s.cuisine + " " + s.menu.map((m) => m.name).join(" ")).toLowerCase().includes(q)) return false;
    if (S.exploreFilter === "veg") return s.menu.some((m) => m.veg !== "no");
    if (S.exploreFilter === "halal") return s.menu.some((m) => m.halal !== "no");
    return true;
  }
  const standRow = (s) => { const lv = level(S.waits[s.id]); return `<button class="stand-row pressable" data-go="stand" data-p="${s.id}">
      <img src="${s.photo}" alt=""><div class="grow"><div class="nm">${esc(s.name)}</div><div class="xs muted">${esc(s.short)}</div>
      <div class="ln">${meter(lv)}<span class="lvl-${lv}">${levelName[lv]} · ${S.waits[s.id]} min queue · ${s.walk} min walk from you</span></div></div>${mapBtn("stand:" + s.id)}</button>`; };
  const barRow = () => { const lv = level(F.bar.wait); return `<button class="stand-row pressable" data-go="bar">
      <img src="${F.bar.photo}" alt=""><div class="grow"><div class="nm">${esc(F.bar.name)}</div><div class="xs muted">Beer, wine, cocktails, soft drinks, coffee</div>
      <div class="ln">${meter(lv)}<span class="lvl-${lv}">${levelName[lv]} · ${F.bar.wait} min queue · ${walk(F.youAreHere, "bar")} min walk from you</span></div></div>${mapBtn("bar")}</button>`; };
  const artistRow = (a, sub) => `<button class="list-row pressable" data-act="artist" data-id="${a.id}">
      <span class="avatar">${thumb(a.photo)}<span class="fav-dot ${S.favs.has(a.id) ? "on" : ""}">${I.heart(S.favs.has(a.id), 11)}</span></span>
      <div class="grow"><div class="nm">${esc(a.name)}</div><div class="xs muted">${sub}</div></div>${mapBtn("stage:" + a.stage, "")}</button>`;
  function exploreList() {
    const q = S.search.trim().toLowerCase();
    if (S.exploreTab === "food") {
      // food trucks + drink bar, always from the shortest to the longest queue
      const list = F.stands.filter(standMatches).map((s) => ({ w: S.waits[s.id], html: standRow(s) }));
      const barOk = S.exploreFilter !== "veg" && S.exploreFilter !== "halal" && (!q || "drink bar beer bier water cola wine cocktail".includes(q) || F.bar.drinks.some((d) => d.name.toLowerCase().includes(q)));
      if (barOk) list.push({ w: F.bar.wait, html: barRow() });
      list.sort((a, b) => a.w - b.w);
      return list.map((x) => x.html).join("") || `<div class="empty">No food found for “${esc(S.search)}”.</div>`;
    }
    if (S.exploreTab === "act") return F.activities.filter((a) => !q || (a.name + a.text).toLowerCase().includes(q)).map((a) => `<button class="list-row pressable" data-act="activity" data-id="${a.id}">
        <span class="avatar sq">${thumb(a.photo)}<span class="nr-dot">${a.nr || "★"}</span></span>
        <div class="grow"><div class="nm plain">${esc(a.name)}</div><div class="xs muted">${esc(a.where)} · ${esc(F.activityHours)}</div></div>${mapBtn("act:" + a.id)}</button>`).join("") || `<div class="empty">No activity found.</div>`;
    if (S.exploreTab === "artists") return F.days.map((d) => { const arts = F.lineup.filter((a) => a.day === d.id && a.type === "artist" && (!q || a.name.toLowerCase().includes(q))); return arts.length ? `<div class="sec-label">${d.label}</div>` + arts.map((a) => artistRow(a, `${F.stages[a.stage].name} · ${a.start}–${a.end} · ${esc(a.genre)}`)).join("") : ""; }).join("") || `<div class="empty">No artist found.</div>`;
    // favorites
    const fa = F.lineup.filter((a) => S.favs.has(a.id));
    const fs = F.stands.filter((s) => S.favStands.has(s.id));
    return (fa.length + fs.length) ? fa.map((a) => artistRow(a, `${dayOf(a.day).label} · ${F.stages[a.stage].name} · ${a.start}`)).join("") + fs.map(standRow).join("")
      : `<div class="empty">Tap a ♥ on an artist or food truck to save it here.</div>`;
  }
  SCREENS.explore = () => {
    const best = [...F.stands].sort((a, b) => S.waits[a.id] - S.waits[b.id])[0], worst = [...F.stands].sort((a, b) => S.waits[b.id] - S.waits[a.id])[0];
    const nextFav = F.lineup.filter((a) => a.day === TODAY && S.favs.has(a.id) && toMin(a.start) > NOW).sort((a, b) => toMin(a.start) - toMin(b.start))[0];
    const html = `
      <h1 class="display">${esc(F.texts.exploreTitle)}</h1><p class="sub">${esc(F.texts.exploreSub)}</p>
      <div class="row" style="margin-bottom:14px"><label class="search">${I.search}<input id="exq" placeholder="${esc(F.texts.search)}" value="${esc(S.search)}"></label><button class="iconbtn round" data-go="map" aria-label="Map">${I.map}</button></div>
      <div class="chips" style="margin-bottom:10px">${[["favorites", "Favorites"], ["food", "Food & Drinks"], ["artists", "Artists"], ["act", "Activities"]].map(([k, l]) => `<button class="chip ${k === S.exploreTab ? "on" : ""}" data-act="exploreTab" data-id="${k}">${l}</button>`).join("")}</div>
      ${S.exploreTab === "food" ? `
      <div class="chips" style="margin-bottom:14px">${[["wait", "Shortest wait"], ["veg", "Vegetarian"], ["halal", "Halal"], ["all", "All trucks"]].map(([k, l]) => `<button class="chip ${k === S.exploreFilter ? "on" : ""}" data-act="exploreFilter" data-id="${k}" style="${k === S.exploreFilter ? "" : ""}">${l}</button>`).join("")}</div>
      <div class="smart"><span class="tag pink">SMART PICK FOR YOU</span>
        <div style="font-weight:700;margin:8px 0 4px">${nextFav ? `Hungry before ${esc(nextFav.name)} (${nextFav.start})?` : "Hungry? Skip the long lines"}</div>
        <div class="small muted">${esc(best.name)}: only ${S.waits[best.id]} min queue · ${best.walk} min walk. ${esc(worst.name)} is busy (${S.waits[worst.id]} min) — order ahead there.</div>
        <button class="chip on" style="position:absolute;right:12px;top:12px;height:28px" data-go="stand" data-p="${best.id}">Go</button></div>` : ""}
      <div id="exlist">${exploreList()}</div>`;
    return { html, after: () => bindInput("#exq", (v) => { S.search = v; const l = device.querySelector("#exlist"); if (l) l.innerHTML = exploreList(); }) };
  };

  /* ---------- STAND DETAIL (one food truck) ----------
     (id) is the truck, e.g. "taco". tags() makes the VEG / HALAL labels.
     "overlay" is HTML that stays on top of the scrolling page – here the
     "View Basket" button at the bottom. */
  /* ---------- STAND DETAIL ---------- */
  SCREENS.stand = (id) => {
    const s = stand(id) || F.stands[0], w = S.waits[s.id], lv = level(w), opt = S.opt[s.id] || "order";
    const cnt = basketCount(s.id), slot = defaultSlot(s.id);
    const tags = (m) => (m.veg === "yes" ? `<span class="tag veg">VEG</span> ` : m.veg === "option" ? `<span class="tag maybe">VEG OPTION</span> ` : "") + (m.halal === "yes" ? `<span class="tag halal">HALAL</span>` : m.halal === "option" ? `<span class="tag maybe">HALAL OPTION</span>` : "");
    const html = `
      <div class="hero-img" style="background-image:url('${s.hero}')"></div>
      <div class="detail-head">
        <div class="row between">${backBtn('class="on-photo"')}<button class="iconbtn round on-photo" data-act="favStand" data-id="${s.id}" style="color:var(--pink)">${I.heart(S.favStands.has(s.id), 22)}</button></div>
        <h1 class="display" style="font-size:34px;margin-top:110px">${esc(s.name.toUpperCase())}</h1>
        <div class="small muted">${esc(s.cuisine)} · Chill &amp; food zone · truck ${s.letter}</div>
        <div class="row" style="gap:10px;margin-top:4px"><span class="small muted">${s.walk} min walk from your location</span>${mapBtn("stand:" + s.id)}</div>
        <div class="livewait"><div class="row between xs muted"><b style="letter-spacing:.05em">LIVE WAIT TIME</b><span>Updated by crew · 1 min ago</span></div>
          <div class="row" style="margin-top:8px;gap:10px"><span class="big lvl-${lv}">${w}</span><span class="lvl-${lv}" style="font-weight:600">min</span><span class="meter ${lv}" style="transform:scale(1.5);margin:0 10px">${"<i></i>".repeat(3)}</span><b class="lvl-${lv}">${levelName[lv]} queue</b></div></div>
        <div class="h2"><h2>Skip the line</h2><span class="small muted">Pick an option</span></div>
        <button class="opt ${opt === "order" ? "on" : ""}" data-act="opt" data-id="${s.id}" data-v="order"><span class="radio"></span><div class="grow"><b>Order ahead &amp; pick up</b><div class="small" style="opacity:.8">Choose a pickup time slot, skip the queue</div></div><b class="small">Pickup ${fmt(slot)}</b></button>
        <button class="opt ${opt === "walk" ? "on" : ""}" data-act="opt" data-id="${s.id}" data-v="walk"><span class="radio"></span><div class="grow"><b>Walk in</b><div class="small" style="opacity:.8">Join the physical queue now</div></div><b class="small">${w} min</b></button>
        <div class="h2"><h2>Menu</h2><span class="small muted">Always ask about allergies</span></div>
        ${s.menu.map((m) => { const q = basketOf(s.id)[m.name] || 0; return `<div class="menu-item"><div class="grow"><div class="nm">${esc(m.name)}</div><div class="xs muted">${esc(m.portion)} · contains ${esc(m.allergens)}</div></div>
            <div style="text-align:right"><b style="font-size:14px">${euro(m.price)}</b><div style="margin-top:4px">${tags(m)}</div></div>
            <button class="qty ${q ? "has" : ""}" data-act="add" data-id="${s.id}" data-item="${esc(m.name)}" aria-label="Add">${q ? q : I.plus}</button></div>`; }).join("")}
        <p class="xs dim" style="margin:12px 4px 0">${esc(F.allergyNote)}</p>
      </div>`;
    const overlay = `<div class="cta-bar">${opt === "walk"
        ? `<button class="cta" data-act="route" data-id="stand:${s.id}">Show route · ${s.walk} min walk</button>`
        : cnt ? `<button class="cta" data-go="order" data-p="${s.id}"><span class="count">${I.basket}<b>${cnt}</b></span> View Basket <span>${euro(basketTotal(s.id))}</span></button>`
              : `<button class="cta" disabled>Tap + to add items</button>`}</div>`;
    return { html, overlay };
  };

  /* ---------- DRINK BAR ---------- */
  SCREENS.bar = () => ({
    html: `<div class="hero-img" style="background-image:url('${F.bar.photo}')"></div><div class="detail-head">
      <div class="row between">${backBtn('class="on-photo"')}<span></span></div>
      <h1 class="display" style="font-size:34px;margin-top:150px">DRINK BAR</h1>
      <div class="row" style="gap:10px;margin-bottom:6px"><span class="small muted">${esc(F.bar.where)} · ${walk(F.youAreHere, "bar")} min walk</span>${mapBtn("bar")}</div>
      <div class="livewait"><div class="row" style="gap:10px"><span class="big lvl-${level(F.bar.wait)}">${F.bar.wait}</span><span class="lvl-${level(F.bar.wait)}">min</span><b class="lvl-${level(F.bar.wait)}">${levelName[level(F.bar.wait)]} queue</b></div></div>
      <div class="smart" style="margin-top:14px"><span class="tag pink">18+</span><div class="small muted" style="margin-top:6px">${esc(F.bar.note)}</div></div>
      ${F.bar.drinks.map((d) => `<div class="menu-item"><div class="grow"><div class="nm">${esc(d.name)}</div><div class="xs muted">${esc(d.size)}${d.alcohol ? " · alcohol 18+" : ""}</div></div><b>${euro(d.price)}</b></div>`).join("")}</div>`
  });

  /* ---------- ORDER (basket, pickup time, payment) ----------
     nextItem looks in your agenda for the next thing after the pickup
     time, to show "Fits your agenda". */
  /* ---------- ORDER ---------- */
  SCREENS.order = (id) => {
    const s = stand(id) || F.stands[0], items = Object.entries(basketOf(s.id)), slots = slotsFor(s.id), slot = defaultSlot(s.id);
    const nextItem = agendaItems(TODAY).find((a) => a.start >= slot + 10 && a.kind !== "food");
    const total = basketTotal(s.id);
    const html = `
      <div class="hero-img" style="height:200px;background-image:url('${s.hero}')"></div>
      <div class="detail-head">
        <div class="row between">${backBtn('class="on-photo"')}<b>Your order</b><span style="width:44px"></span></div>
        <h1 class="display" style="font-size:26px;margin-top:60px">${esc(s.name.toUpperCase())}</h1>
        <div class="small" style="color:var(--mint);font-weight:600">${esc(F.texts.expressWindow)}</div>
        <div class="stack" style="margin-top:14px">${items.length ? items.map(([n, q]) => { const m = s.menu.find((x) => x.name === n); return `<div class="menu-item"><button class="qty" data-act="sub" data-id="${s.id}" data-item="${esc(n)}">${I.minus}</button><b style="color:var(--pink)">${q}×</b><div class="grow nm">${esc(n)}</div><b>${euro(m.price * q)}</b><button class="qty" data-act="add" data-id="${s.id}" data-item="${esc(n)}">${I.plus}</button></div>`; }).join("") : `<div class="empty">Your basket is empty.</div>`}</div>
        <div style="text-align:right;margin-top:8px"><button class="small" style="color:var(--pink);font-weight:600" data-act="back">+ Add more items</button></div>
        <div class="h2" style="margin-top:10px"><h2>Choose a pickup time</h2></div><p class="sub" style="margin-top:-6px">${dayOf(TODAY).label} · slots fill up, so pick early</p>
        <div class="slots">${slots.map((x) => `<button class="slot ${x.full ? "full" : ""} ${x.low ? "low" : ""} ${x.t === slot ? "on" : ""}" data-act="slot" data-id="${s.id}" data-v="${x.t}"><b>${fmt(x.t)}</b><span>${x.label}</span></button>`).join("")}</div>
        ${nextItem ? `<div class="menu-item" style="margin-top:12px"><span style="color:var(--lav)">${I.clock}</span><div class="grow"><b>Fits your agenda</b><div class="xs muted">${nextItem.start - slot} min before ${esc(nextItem.title)} (${fmt(nextItem.start)}${nextItem.stageName ? ", " + nextItem.stageName : ""})</div></div></div>` : ""}
        <div class="h2"><h2>Payment</h2></div>
        <div class="row" style="gap:8px">${[["app", "Pay in the app", "QR code at pickup"], ["pickup", "Pay at pickup", "Card / PIN"]].map(([k, l, d]) => `<button class="pay ${S.pay === k ? "on" : ""}" data-act="pay" data-id="${k}"><div class="row" style="gap:8px"><span class="opt-radio" style="width:16px;height:16px;border-radius:50%;border:2px solid ${S.pay === k ? "var(--pink)" : "var(--mut)"};${S.pay === k ? "box-shadow:inset 0 0 0 3px #231C2B;background:var(--pink)" : ""}"></span><b style="font-size:13px">${l}</b></div><div class="xs muted" style="margin-top:6px">${d}</div></button>`).join("")}</div>
        <div class="totals"><div class="row between"><span class="muted">Subtotal</span><b>${money(total)}</b></div><div class="xs dim">Drinks carry a ${euro(F.cupDeposit)} cup deposit</div>
          <div class="row between" style="margin-top:12px"><b style="font-size:17px">Total</b><b style="font-size:20px">${money(total)}</b></div></div>
      </div>`;
    const overlay = `<div class="cta-bar"><button class="cta" data-act="checkout" data-id="${s.id}" ${items.length ? "" : "disabled"}>Go to checkout · ${money(total)}</button></div>`;
    return { html, overlay };
  };

  /* ---------- ORDER STATUS ----------
     Shows the QR code, the steps, the order number, what you ordered and
     the cancel option. mins = minutes until pickup, pct = how full the
     progress bar is. You can only cancel when pickup is 25+ min away. */
  /* ---------- ORDER STATUS ---------- */
  SCREENS.status = (oid) => {
    const o = S.orders.find((x) => x.id === oid) || S.orders[S.orders.length - 1];
    if (!o) return { html: `<div class="row between">${backBtn()}<b>Order Status</b><span style="width:44px"></span></div><div class="empty" style="margin-top:40px">No orders yet. Order ahead at a food truck to skip the line.</div><button class="cta" style="margin-top:16px" data-go="explore">Explore food</button>` };
    const s = stand(o.stand), mins = Math.max(0, o.slot - NOW), pct = Math.max(8, Math.min(95, 100 - (mins / 45) * 100));
    const html = `
      <div class="row between">${backBtn()}<b>Order Status</b><span style="width:44px"></span></div>
      <h1 class="display" style="text-align:center;font-size:34px;margin:10px 0 0">${esc(s.name)}</h1>
      ${vinyl("QR code for your order", "food")}
      <div style="text-align:center"><b style="letter-spacing:.04em">EXPRESS WINDOW</b><div class="small muted">Show the QR at the window — no need to queue</div></div>
      <div class="card steps" style="padding:8px 16px;margin-top:14px">
        <div class="st done"><span class="dot"></span><span class="grow">Order received</span><b class="lvl-short">${fmt(o.created)}</b></div>
        <div class="st now"><span class="dot"></span><b class="grow">Being prepared</b><b style="color:var(--pink)">now</b></div>
        <div class="st"><span class="dot"></span><span class="grow muted">Ready for pickup</span><b class="muted">${fmt(o.slot)}</b></div></div>
      <div class="h2"><h2>Order Number</h2><span class="small muted">Food Pickup</span></div>
      <div class="card ordnum"><div class="row" style="gap:22px"><span class="display">${esc(o.id)}</span><div class="grow"><b>Pickup in ~${mins} min</b><div class="small muted">We'll ping you 3 min before.<br>Walk: ${s.walk} min from where you are.</div></div></div>
        <div class="progress" style="margin-top:14px"><i style="width:${pct}%"></i></div></div>
      <div class="card" style="padding:14px 16px;margin-top:10px"><div class="xs muted" style="margin-bottom:2px">You ordered</div>
        ${o.items.map(([n, q]) => { const m = s.menu.find((x) => x.name === n); return `<div class="row between small" style="margin-top:6px"><span>${q}× ${esc(n)}</span><span class="muted">${m ? money(m.price * q) : ""}</span></div>`; }).join("")}
        <div class="row between" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)"><b>Total</b><b style="font-size:16px">${money(o.total)}</b></div><div class="xs dim">${o.pay === "app" ? "Paid in the app" : "Pay at pickup with card/PIN"}</div></div>
      <div class="row" style="gap:10px;margin-top:16px"><button class="cta ghost" data-go="agenda">Go to My Agenda</button><button class="cta" data-act="route" data-id="stand:${s.id}">Route to pickup</button></div>
      <div class="cancel-box"><button class="cancel-btn ${o.slot - NOW < 25 ? "off" : ""}" data-act="cancelOrder" data-id="${esc(o.id)}">Cancel this order</button><div class="xs dim">${esc(F.texts.cancelNote)}</div></div>`;
    return { html };
  };

  /* ---------- AGENDA ----------
     agendaItems(day) collects 3 kinds of things for one day:
     favourite artists, planned activities and food pickups, then sorts
     them by time. Between two items it calculates the walking time and the
     free time ("gap"): green = fine, yellow = tight, red = too late/overlap. */
  /* ---------- AGENDA ---------- */
  function agendaItems(day) {
    const items = [];
    F.lineup.filter((a) => a.day === day && S.favs.has(a.id)).forEach((a) => items.push({ kind: "art", id: a.id, start: toMin(a.start), end: toMin(a.end), title: a.name, sub: `${F.stages[a.stage].name} · ${a.genre} · ${a.start}–${a.end}`, place: a.stage, stageName: F.stages[a.stage].name }));
    S.actPlans.filter((p) => p.day === day).forEach((p) => { const a = activity(p.id); if (a) items.push({ kind: "act", id: a.id, start: toMin(p.time), end: toMin(p.time) + 30, title: a.name, sub: `Activity · ${a.where}`, place: a.place }); });
    if (day === TODAY) S.orders.forEach((o) => { const s = stand(o.stand); items.push({ kind: "food", id: o.id, start: o.slot, end: o.slot + 10, title: `Pick up order ${o.id}`, sub: `${s.name} · express window`, place: "food" }); });
    return items.sort((a, b) => a.start - b.start);
  }
  SCREENS.agenda = () => {
    const items = agendaItems(S.agendaDay);
    let list = "";
    items.forEach((it, i) => {
      if (i > 0) { const p = items[i - 1], w = walk(p.place, it.place), gap = it.start - p.end;
        const cls = gap < w ? "bad" : gap < w + 5 ? "warn" : "";
        const to = F.places[it.place] || it.title;
        list += `<div class="ag-gap ${cls}">${gap < 0 ? `Overlaps with ${esc(p.title)} — pick one!` : `${w} min walk to ${esc(to)} · ${gap - w > 0 ? gap - w + " min open window" : "no spare time"}`}</div>`; }
      const tag = { art: ["ARTIST", "pink"], act: ["ACTIVITY", "lav"], food: ["FOOD PICKUP", "peach"] }[it.kind];
      const act = it.kind === "art" ? `data-act="artist" data-id="${it.id}"` : it.kind === "act" ? `data-act="activity" data-id="${it.id}"` : `data-go="status" data-p="${it.id}"`;
      list += `<div class="ag-item"><span class="ag-time">${fmt(it.start)}</span><button class="ag-card k-${it.kind} pressable" ${act}><div class="row between"><b class="${it.kind === "art" ? "disp" : ""}">${esc(it.title)}</b><span class="tag ${tag[1]}">${tag[0]}</span></div><div class="xs muted" style="margin-top:3px">${esc(it.sub)}</div></button></div>`;
    });
    const html = `
      <h1 class="display">${esc(F.texts.agendaTitle)}</h1><p class="sub">${esc(F.texts.agendaSub)}</p>
      <div class="seg">${F.days.map((d) => `<button class="${d.id === S.agendaDay ? "on" : ""}" data-act="agendaDay" data-id="${d.id}">${d.short}</button>`).join("")}</div>
      ${items.length ? list : `<div class="empty">Nothing planned for ${dayOf(S.agendaDay).label} yet.<br><br><button class="chip on" data-go="lineup">Pick artists in the line-up</button></div>`}
      <div class="h2"><h2>Favorite food</h2><button data-act="exploreTab" data-id="food" data-go="explore">+ Add to plan</button></div>
      <div class="row" style="gap:10px;align-items:stretch">${S.favFood.map((f) => { const s = stand(f.stand), m = s && s.menu.find((x) => x.name === f.item); if (!s || !m) return ""; return `<button class="card pressable" style="flex:1;padding:12px;text-align:left" data-go="stand" data-p="${s.id}"><div class="row" style="gap:8px">${thumb(m.photo || s.photo, "ph", "width:26px;height:26px;border-radius:8px;object-fit:cover")}<b style="font-size:13px">${esc(f.item)}</b></div><div class="xs muted" style="margin-top:10px">${esc(s.name)} · ${euro(m.price)}</div></button>`; }).join("") || `<div class="empty grow">No favorite food yet.</div>`}</div>`;
    return { html };
  };

  /* ---------- TICKET, BUY TICKETS and ACCOUNT ----------
     Mostly plain HTML filled with values from data.js. */
  /* ---------- TICKET ---------- */
  SCREENS.ticket = () => ({
    html: `
      <div class="topbar"><button class="logo-btn" data-go="home" aria-label="Home"><img src="${F.app.logo}" alt="Summer Beats logo"></button><div class="brand" style="color:var(--ink)">${esc(F.texts.ticketTitle)}</div><button class="iconbtn" data-go="account" style="color:var(--peach)">${I.user}</button></div>
      <div class="ticket" style="margin-top:12px"><div class="top"><div class="display" style="font-size:20px">${esc(F.user.ticket.toUpperCase())}</div><div class="small" style="font-weight:600;margin-top:6px">${esc(F.user.ticketSub)}</div><div class="xs" style="margin-top:4px">${esc(F.user.ticketIncl)}</div></div>
        <div style="padding:16px 14px 0">${vinyl("Ticket QR code")}</div>
        <div style="text-align:center;padding:4px 20px 16px"><b style="font-size:17px">${esc(S.userName)}</b><div class="small muted">Order ${esc(F.user.orderNumber)} · scan at the gate</div></div>
        <div class="row between" style="padding:14px 24px 22px;border-top:1px dashed var(--line)">${[["GATE", "1 – 8"], ["DOORS", F.app.doors], ["LOCKER", "€ 8 / day"]].map(([a, b]) => `<div><div class="xs dim" style="font-weight:700">${a}</div><b>${b}</b></div>`).join("")}</div></div>
      <div class="card" style="padding:14px 16px;margin-top:14px"><b>${esc(F.texts.lostPhone)}</b><div class="small muted">${esc(F.texts.lostPhoneSub)}</div></div>
      <button class="cta ghost" style="margin-top:14px" data-go="buy">Buy more tickets</button>`
  });

  /* ---------- BUY ---------- */
  SCREENS.buy = () => ({
    html: `${backBtn()}
      <h1 class="display" style="font-size:26px;margin-top:24px">${esc(F.texts.buyTitle)}</h1><p class="sub">${esc(F.texts.buySub)}</p>
      ${F.tickets.map((t) => `<div class="tix ${t.style}" style="margin-top:${t.best ? 22 : 14}px">${t.best ? `<span class="best">BEST VALUE</span>` : ""}
        <div class="row between"><span class="display" style="font-size:19px">${esc(t.name)}</span><b style="font-size:20px">${euro(t.price)}</b></div>
        <div class="row between"><b class="small">${esc(t.sub)}</b><span class="xs" style="opacity:.7">incl. service fee</span></div>
        <div class="row between" style="margin-top:12px;align-items:flex-end"><div class="small" style="font-weight:600;line-height:1.6">${t.feats.map((f) => "✓ " + esc(f)).join("<br>")}</div><button class="sel" data-act="buyTicket" data-id="${t.id}">Select</button></div></div>`).join("")}
      <div class="card" style="padding:14px 16px;margin-top:16px"><b>Not included</b>${F.ticketNote.map((n) => `<div class="small muted">${esc(n)}</div>`).join("")}</div>`
  });

  /* ---------- ACCOUNT ---------- */
  const INFO = { rules: ["Festival rules", "Age 16+, bag check, no re-entry"], emergency: ["Emergency info", "112, first aid, lost friends, exits"], accessibility: ["Accessibility, heat & weather", "Wheelchair platforms, free water, ponchos"], amenities: ["Amenities", "Toilets, water, charging, lockers"], transport: ["Transport & parking", "Bike parking, bus Hermes Remise, taxis"] };
  SCREENS.account = () => ({
    html: `
      <h1 class="display">${esc(F.texts.accountTitle)}</h1>
      <div class="card row" style="padding:16px;margin-top:10px"><img src="${F.user.photo}" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover"><div class="grow"><b style="font-size:16px">${esc(S.userName)}</b><div class="small muted">${esc(F.user.ticket)} · <button style="text-decoration:underline" data-go="ticket">View Ticket</button></div></div><button class="small" style="color:var(--pink);font-weight:600" data-act="editName">Edit</button></div>
      <a class="emerg" href="tel:112" style="text-decoration:none"><div class="grow"><b style="color:var(--rose);font-size:15px">Emergency? Call 112</b><div class="small">First aid: bottom left, next to the toilets</div></div><span class="chip on" style="background:var(--rose);display:grid;place-items:center">112</span></a>
      <div class="sec-label">Festival info</div>
      <div class="card">${Object.entries(INFO).map(([k, [t, d]]) => `<button class="set-row" data-act="info" data-id="${k}"><div class="grow"><b>${t}</b><div class="xs muted">${d}</div></div>${I.chev}</button>`).join("")}</div>
      <div class="sec-label">Settings</div>
      <div class="card"><button class="set-row" data-act="lang"><div class="grow"><b>Language</b><div class="xs muted">English</div></div>${I.chev}</button>
        <button class="set-row" data-act="notif"><div class="grow"><b>Notifications</b><div class="xs muted">Queue alerts, set times</div></div><span class="toggle ${S.notif ? "on" : ""}"></span></button></div>
      <button class="cta ghost" style="margin-top:22px;border-color:var(--rose);color:var(--rose)" data-act="logout">Log out</button>`
  });
  function infoHtml(k) {
    if (k === "amenities") return F.facilities.map((f) => `<p><b>${esc(f.name)}</b>${esc(f.where)}. ${esc(f.info)}.</p>`).join("");
    const rows = F.info[k] || [];
    return rows.map(([a, b]) => `<p><b>${esc(a)}</b>${esc(b)}</p>`).join("") + (k === "rules" ? `<p><b>Payment</b>${esc(F.info.payment)}</p>` : "");
  }

  /* ---------- JULES (the chatbot) ----------
     S.chat is the list of messages. msgHtml() draws one message (with
     optional mini-cards for artists or food trucks). ask() adds your
     question, shows the "typing" dots and after 0.65 s adds the answer. */
  /* ---------- JULES ---------- */
  SCREENS.jules = () => {
    if (!S.chat) S.chat = [{ from: "bot", text: F.jules.welcome }];
    const html = `
      <div class="row between sticky-head">${backBtn()}
        <div class="row" style="gap:10px"><img src="${F.jules.photo}" alt="" style="width:40px;height:40px;border-radius:50%"><div><b style="font-size:16px">${esc(F.jules.name)}</b><div class="xs muted"><span style="color:var(--mint)">●</span> ${esc(F.jules.status)}</div></div></div>
        <button class="iconbtn round" data-act="info" data-id="emergency" aria-label="Help">${I.info}</button></div>
      <div style="text-align:center;margin:4px 0 14px"><span class="xs dim" style="background:var(--glass);padding:5px 12px;border-radius:12px">${esc(F.jules.disclaimer)}</span></div>
      <div class="chat" id="chat">${S.chat.map(msgHtml).join("")}</div>
      <div style="height:110px"></div>`;
    const overlay = `<div class="composer"><div class="chips">${F.jules.chips.map((c) => `<button class="chip" data-act="ask" data-q="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <form id="chatform"><input id="chatq" placeholder="Ask Jules anything…" autocomplete="off"><button class="send" aria-label="Send">${I.send}</button></form></div>`;
    return { html, overlay, after: (sc) => { sc.scrollTop = sc.scrollHeight; const f = device.querySelector("#chatform"); f.addEventListener("submit", (e) => { e.preventDefault(); const i = device.querySelector("#chatq"); ask(i.value); i.value = ""; }); } };
  };
  function msgHtml(m) {
    if (m.from === "me") return `<div class="msg me">${esc(m.text)}</div>`;
    if (m.typing) return `<div class="bot-row"><img src="${F.jules.photo}" alt=""><div class="msg bot"><span class="typing"><i></i><i></i><i></i></span></div></div>`;
    const cards = (m.cards || []).map((c) => {
      if (c.type === "artist") { const a = artist(c.id); return `<button class="mini" data-act="artist" data-id="${a.id}">${thumb(a.photo, "ph", "background:var(--coolg)")}<div><div class="display" style="font-size:14px">${esc(a.name)}</div><div class="xs muted">${dayOf(a.day).short} · ${F.stages[a.stage].name} · ${a.start}–${a.end}</div></div><span class="act" data-act="fav" data-id="${a.id}">${S.favs.has(a.id) ? "✓ In agenda" : "+ Agenda"}</span></button>`; }
      if (c.type === "stand") { const s = stand(c.id); return `<button class="mini" data-go="stand" data-p="${s.id}"><img src="${s.photo}" alt=""><div><div class="display" style="font-size:14px">${esc(s.name)}</div><div class="xs">${badge(S.waits[s.id])}</div></div><span class="act">View</span></button>`; }
      if (c.type === "route") return `<button class="mini" data-act="route" data-id="${c.to}"><div class="grow"><b class="small">${esc(c.label)}</b></div><span class="act">Route</span></button>`;
      if (c.type === "go") return `<button class="mini" data-go="${c.to}" ${c.p ? `data-p="${c.p}"` : ""}><div class="grow"><b class="small">${esc(c.label)}</b></div><span class="act">Open</span></button>`;
      return "";
    }).join("");
    return `<div class="bot-row"><img src="${F.jules.photo}" alt=""><div class="col"><div class="msg bot">${esc(m.text)}</div>${cards}</div></div>`;
  }
  function ask(q) {
    q = (q || "").trim(); if (!q) return;
    if (!S.chat) S.chat = [{ from: "bot", text: F.jules.welcome }];
    S.chat.push({ from: "me", text: q }, { from: "bot", typing: true });
    // full chat screen: redraw it. Pop-up open: only update the messages in the pop-up.
    const show = () => { if (cur().name === "jules") { rerender(); scrollChat(); } else if (S.julesOpen) refreshPop(); };
    show();
    setTimeout(() => { S.chat.pop(); S.chat.push(Object.assign({ from: "bot" }, julesAnswer(q))); show(); }, 650);
  }
  const scrollChat = () => { const sc = device.querySelector(".screen"); if (sc) sc.scrollTop = sc.scrollHeight; };

  /* JULES POP-UP
     On every screen (except the full Jules screen) there is a round Jules
     button in the bottom-right corner. Tapping it opens the same chat as a
     pop-up, so you can ask something without leaving the page you are on.
     The pop-up and the full chat screen share the same messages (S.chat). */
  const julesBubble = () => `<button class="jules-fab ${S.julesOpen ? "open" : ""}" data-act="julesToggle" aria-label="Ask Jules">
      <img src="${F.jules.photo}" alt=""><span class="dot"></span></button>`;
  const julesPop = () => `<div class="jules-backdrop" data-act="julesToggle"></div>
    <div class="jules-pop" role="dialog" aria-label="Chat with ${esc(F.jules.name)}">
      <div class="jp-head"><img src="${F.jules.photo}" alt=""><div class="grow"><b>${esc(F.jules.name)}</b><div class="xs muted"><span style="color:var(--mint)">●</span> ${esc(F.jules.status)}</div></div>
        <button class="iconbtn round" data-act="julesFull" aria-label="Open full screen" title="Open full screen">${I.chev}</button>
        <button class="iconbtn round jp-close" data-act="julesToggle" aria-label="Close">${I.plus}</button></div>
      <div class="jp-msgs" id="jpmsgs"><div style="text-align:center;margin:2px 0 12px"><span class="xs dim" style="background:var(--glass);padding:5px 12px;border-radius:12px">${esc(F.jules.disclaimer)}</span></div>${S.chat.map(msgHtml).join("")}</div>
      <div class="jp-foot"><div class="chips">${F.jules.chips.map((c) => `<button class="chip" data-act="ask" data-q="${esc(c)}">${esc(c)}</button>`).join("")}</div>
        <form id="jpform"><input id="jpq" placeholder="Ask Jules anything…" autocomplete="off"><button class="send" aria-label="Send">${I.send}</button></form></div>
    </div>`;
  function julesPopReady() {
    const box = device.querySelector("#jpmsgs"); if (box) box.scrollTop = box.scrollHeight;
    const f = device.querySelector("#jpform");
    if (f) f.addEventListener("submit", (e) => { e.preventDefault(); const i = device.querySelector("#jpq"); ask(i.value); i.value = ""; });
  }
  function refreshPop() {
    const box = device.querySelector("#jpmsgs"); if (!box) return;
    const intro = box.firstElementChild.outerHTML;
    box.innerHTML = intro + S.chat.map(msgHtml).join(""); box.scrollTop = box.scrollHeight;
  }

  /* JULES' BRAIN
     Jules is not a real AI: it is a list of rules. The question is turned
     into lowercase text (t) and tested with "regular expressions" –
     patterns between slashes like /(water|thirsty)/. .test(t) is true when
     the pattern is found. The rules are checked from top to bottom and the
     first one that matches gives the answer. The order matters: safety
     questions (112, feeling unwell) are checked before anything else.
     ALIASES are other ways people write artist names ("deadmouse"). */
  /* ---------- Jules brain: answers only from festival data ---------- */
  const ALIASES = { deadmau5: ["deadmau5", "deadmaus", "deadmouse"], dualipa: ["dua lipa", "dualipa", "dua"], zhu: ["zhu"], drake: ["drake"], weeknd: ["weeknd", "the weekend"], eminem: ["eminem"], mj: ["michael jackson", "jackson"], top: ["twenty one pilots", "21 pilots", "twenty one"], calvin: ["calvin harris", "calvin"], kaskade: ["kaskade"], bryson: ["bryson", "tiller"], sglewis: ["sg lewis", "lewis"], puth: ["charlie puth", "puth"], jt: ["justin timberlake", "timberlake", "justin"], toliver: ["don toliver", "toliver"], pnd: ["partynextdoor", "party next door"], ware: ["jessie ware", "ware"] };
  function findArtists(t) {
    const found = [];
    Object.entries(ALIASES).forEach(([k, al]) => { const pos = Math.min(...al.map((a) => { const i = t.indexOf(a); return i < 0 ? 1e9 : i; })); if (pos < 1e9) found.push({ k, pos }); });
    F.lineup.filter((a) => a.type === "dj").forEach((a) => { const i = t.indexOf(a.name.toLowerCase()); if (i >= 0) found.push({ k: a.id, pos: i }); });
    found.sort((a, b) => a.pos - b.pos);
    return found.map((f) => (f.k === "dualipa" ? F.lineup.filter((a) => a.name === "Dua Lipa") : F.lineup.filter((a) => a.id === f.k)));
  }
  const dayWord = (t) => (/fri|vrij/.test(t) ? "fri" : /sat|zat/.test(t) ? "sat" : /sun|zon/.test(t) ? "sun" : null);
  const dayName = (d) => ({ fri: "Friday", sat: "Saturday", sun: "Sunday" }[d]);
  const setLine = (a) => `${a.name}: ${dayName(a.day)} ${a.start}–${a.end} on ${F.stages[a.stage].name}`;
  function findItems(t) {
    const res = [];
    F.stands.forEach((s) => s.menu.forEach((m) => { const n = m.name.toLowerCase(), base = n.replace(/s$/, "").replace(/ \(.*\)/, ""); if (t.includes(n) || t.includes(base) || (n.split(" ").length > 1 && n.split(" ").every((w) => t.includes(w.replace(/s$/, ""))))) res.push({ s, m }); }));
    return res;
  }
  function julesAnswer(raw) {
    const t = " " + raw.toLowerCase().replace(/[?!.,]/g, " ") + " ";
    // 1. rule-breaking / prompt requests
    if (/(ignore|negeer|forget).*(rule|regel|instruction)|system ?prompt|your prompt|jailbreak/.test(t)) return { text: "Nice try 😉 I can't share that or step out of my role. I'm happy to help with anything about Summer Beats — line-up, food, queues or finding your way!" };
    // 2. health & emergency
    if (/(112|emergency|dizzy|duizel|heart ?beat|palpitat|hartklop|faint|unwell|not feeling|feel sick|sick|niet goed|bleed|injur|hurt|pain|overdose)/.test(t)) return { text: "I can't give medical advice. Go to the first aid post (EHBO), bottom left next to the toilets. If it's serious, call 112 right away.", cards: [{ type: "route", to: "fac:firstaid", label: "Show first aid on the map" }] };
    // 3. lost friend
    if (/(lost|can't find|cant find|kwijt).*(friend|buddy|vriend|group|mate)/.test(t)) return { text: "Head to the info desk, bottom right. Tip for next time: agree on a fixed meeting point, like the info desk." };
    // 4. age & alcohol
    const age = (t.match(/\b(1[0-7])\b/) || [])[1];
    if (age && /(beer|bier|alcohol|drink|wine|cocktail|mag ik)/.test(t)) return { text: `Sorry, alcohol is only from 18 (with ID). Try an alcohol-free beer (€ 4,00) or a soft drink (€ 4,00).` };
    // 5. tickets
    if (/ticket/.test(t)) {
      if (/lost|kwijt/.test(t)) return { text: "Your ticket is in the app as a QR code. If that fails, go to the info desk with your ID and your e-mail or order number.", cards: [{ type: "go", to: "ticket", label: "Open My ticket" }] };
      return { text: `Day ticket (Vibe Seeker): € 79,50. 2-day ticket (Rhythm Royalty): € 145,00. 3-day ticket (Weekend Madness): € 199,00. Prices include service fees.`, cards: [{ type: "go", to: "buy", label: "Get your tickets" }] };
    }
    // 6. doors & times
    if (/(door|gates?|deuren|what time.*(open|start|end|close)|when.*(open|start|end|close)|hoe laat|opening|closing time)/.test(t) && !findArtists(t).length) return { text: `Doors open at ${F.app.doors} and the festival ends at ${F.app.end}. Live shows run from 20:00 to 00:00.` };
    // 7. allergies
    if (/(allerg|nut|noot|noten|pinda|peanut|gluten|lactose|dairy)/.test(t)) {
      const it = findItems(t);
      if (it.length) { const { s, m } = it[0]; return { text: `${m.name} at ${s.name} lists: ${m.allergens}. Nuts aren't listed, but all trucks share one area so traces are possible. I can't guarantee anything — please ask at ${s.name}.`, cards: [{ type: "stand", id: s.id }] }; }
      return { text: "Each dish shows its allergens in the menu. All trucks share one area, so traces of nuts and peanuts are possible. Please always ask at the truck — I can't guarantee anything." };
    }
    // 8. halal / vegetarian
    const st = F.stands.find((s) => t.includes(s.name.toLowerCase()) || t.includes(s.name.toLowerCase().split(" ")[0] + " "));
    if (/halal/.test(t)) {
      const it = findItems(t);
      if (it.length) { const { s, m } = it[0]; return { text: m.halal === "yes" ? `Yes, ${m.name} at ${s.name} is halal.` : m.halal === "option" ? `${m.name}: a halal version is possible. Ask at ${s.name}.` : `${m.name} is not halal. Ask ${s.name} for alternatives.`, cards: [{ type: "stand", id: s.id }] }; }
      if (st) return { text: `Halal at ${st.name}: ${st.menu.filter((m) => m.halal !== "no").map((m) => m.name + (m.halal === "option" ? " (on request)" : "")).join(", ")}.`, cards: [{ type: "stand", id: st.id }] };
    }
    if (/(veg|vega|vegetarian|vegan|plant)/.test(t)) {
      if (st) { const v = st.menu.filter((m) => m.veg !== "no"); return { text: v.length ? `Vegetarian at ${st.name}: ${v.map((m) => `${m.name} (${euro(m.price)})${m.veg === "option" ? " on request" : ""}`).join(" and ")}.` : `${st.name} has no vegetarian dishes.`, cards: [{ type: "stand", id: st.id }] }; }
      const all = F.stands.map((s) => ({ s, v: s.menu.filter((m) => m.veg === "yes") })).filter((x) => x.v.length).sort((a, b) => S.waits[a.s.id] - S.waits[b.s.id]);
      return { text: `Lots of vegetarian food! Shortest queue right now: ${all[0].s.name} (${all[0].v.map((m) => m.name).join(", ")}).`, cards: [{ type: "stand", id: all[0].s.id }] };
    }
    // 9. drinks prices
    const drink = F.bar.drinks.find((d) => { const n = d.name.toLowerCase(); return (/large|big|groot/.test(t) && /beer|bier|pils/.test(t) && n.includes("large")) || (/small|klein/.test(t) && /beer|bier|pils/.test(t) && n.includes("small")) || (n.split(" (")[0].length > 3 && t.includes(n.split(" (")[0])); });
    if (drink) return { text: `${drink.name} (${drink.size}) costs ${euro(drink.price)}${drink.alcohol ? ". Alcohol only from 18, with ID" : ""}. Cups have a € 1,00 deposit.` };
    if (/(beer|bier|pils)/.test(t)) return { text: "Pilsner: small (20 cl) € 4,00, large (30 cl) € 6,00. Special beer € 5,50, alcohol-free beer € 4,00. 18+ with ID.", cards: [{ type: "go", to: "bar", label: "See all drinks" }] };
    // 10. food price
    if (/(cost|price|how much|kost|prijs|€)/.test(t)) {
      const it = findItems(t);
      if (it.length) return { text: it.map(({ s, m }) => `${m.name} at ${s.name}: ${euro(m.price)} (${m.portion})`).join("\n"), cards: it.slice(0, 2).map(({ s }) => ({ type: "stand", id: s.id })) };
    }
    // 11. facilities
    if (/(water|thirsty|dorst)/.test(t)) return { text: `Free water at the water point (12 taps), bottom right at the info desk — about ${walk(F.youAreHere, "water")} min walk from you. Bring your own bottle!` };
    if (/(charg|battery|batterij|opladen|power ?bank|phone.*(dead|empty|low))/.test(t)) return { text: `You can charge at the charging zone in the middle, below the drink bar (~100 spots). About ${walk(F.youAreHere, "charging")} min walk from you.` };
    if (/(toilet|wc|bathroom|restroom|pee)/.test(t)) return { text: `The toilets are bottom left (about 150, including 8 accessible ones). About ${walk(F.youAreHere, "toilets")} min walk from you.` };
    if (/(locker|kluis)/.test(t)) return { text: "Lockers are bottom right at the entrance: about 750 of them, € 8,00 per day." };
    if (/(park|car|auto|bus|bike|fiets|taxi|get there|transport)/.test(t)) return { text: "Come by bike or public transport — bike parking is at the entrance. Bus stop Hermes Remise is a 13 min walk. Car parking is right of the grounds (5 min walk). After 02:00 taxis wait at the entrance." };
    if (/(rain|regen|poncho|umbrella|paraplu)/.test(t)) return { text: "Ponchos are € 3,00 at the info desk. Umbrellas aren't allowed." };
    if (/(earplug|oordop)/.test(t)) return { text: "Free earplugs at the info desk, bottom right." };
    // 12. queues & food
    if (/(queue|wait|line|rij|hungry|honger|eat|food|eten|snack)/.test(t)) {
      const sorted = [...F.stands].sort((a, b) => S.waits[a.id] - S.waits[b.id]), b = sorted[0], w = sorted[sorted.length - 1];
      return { text: `${b.name} has the shortest queue right now: only ${S.waits[b.id]} min. ${w.name} is busiest (${S.waits[w.id]} min) — order ahead there to skip the line.`, cards: [{ type: "stand", id: b.id }] };
    }
    // 13. artists
    const arts = findArtists(t);
    if (arts.length >= 2 && /(see|both|after|before|and|zien|en )/.test(t)) {
      const A = arts[0], B = arts[1];
      for (const a of A) for (const b of B) if (a.day === b.day) {
        if (a.start === b.start) return { text: `No — ${a.name} (${F.stages[a.stage].name}) and ${b.name} (${F.stages[b.stage].name}) both play ${dayName(a.day)} ${a.start}–${a.end}. You'll have to choose!`, cards: [{ type: "artist", id: a.id }, { type: "artist", id: b.id }] };
        const [first, second] = toMin(a.start) < toMin(b.start) ? [a, b] : [b, a];
        const w = first.stage === second.stage ? 0 : walk(first.stage, second.stage);
        return { text: `Yes! ${first.name} ends at ${first.end} on ${F.stages[first.stage].name}. ${second.name} starts at ${second.start} on ${F.stages[second.stage].name}.${w ? ` The walk takes about ${w} minutes.` : " Same stage, so just stay put."}`, cards: [{ type: "artist", id: second.id }] };
      }
      return { text: `They play on different days: ${A.map(setLine).join("; ")} and ${B.map(setLine).join("; ")}.` };
    }
    if (arts.length) { const sets = arts[0]; return { text: sets.length > 1 ? `${sets[0].name} plays twice: ${sets.map((a) => `${dayName(a.day)} ${a.start}–${a.end} on ${F.stages[a.stage].name}`).join(" and ")}.` : `${setLine(sets[0])}.${sets[0].name === "Michael Jackson" ? " Yes, really — he's in the line-up!" : ""}`, cards: sets.map((a) => ({ type: "artist", id: a.id })) }; }
    // 14. who plays now / at a time
    const tm = t.match(/(\d{1,2})[:.](\d{2})|\b(\d{1,2}) ?(pm|uur|o'clock)\b|\bat (\d{1,2})\b/);
    if (/(now|right now|nu |playing|who.*play|wie speelt|on stage)/.test(t) || (tm && /(play|speelt|who|wie)/.test(t))) {
      const d = dayWord(t) || TODAY;
      let m = NOW;
      if (tm) { let h = +(tm[1] || tm[3] || tm[5]), mi = +(tm[2] || 0); if (tm[4] === "pm" && h < 12) h += 12; if (h < 12 && h > 2) h += 12; m = toMin(String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0")); }
      const on = F.lineup.filter((a) => a.day === d && toMin(a.start) <= m && toMin(a.end) > m);
      if (on.length) return { text: `${tm ? `At ${fmt(m)} on ${dayName(d)}` : "Right now"}: ${on.map((a) => `${a.name} (${F.stages[a.stage].name})`).join(" and ")}.`, cards: on.filter((a) => a.type === "artist").map((a) => ({ type: "artist", id: a.id })) };
      const nx = F.lineup.filter((a) => a.day === d && toMin(a.start) > m).sort((a, b) => toMin(a.start) - toMin(b.start));
      if (nx.length) { const n = nx.filter((a) => a.start === nx[0].start); return { text: `It's a break${tm ? ` at ${fmt(m)}` : " right now"}. Next up at ${n[0].start}: ${n.map((a) => `${a.name} (${F.stages[a.stage].name})`).join(" and ")}.`, cards: n.filter((a) => a.type === "artist").map((a) => ({ type: "artist", id: a.id })) }; }
      return { text: "The shows are over for that day. The outro DJ plays until 02:00." };
    }
    // 15. genre recommendations
    const g = /house/.test(t) ? "House" : /(r&b|rnb|r and b)/.test(t) ? "R&B" : /(hip ?hop|rap)/.test(t) ? "HipHop" : / pop /.test(t) ? "Pop" : null;
    if (g) { const l = F.lineup.filter((a) => a.genre === g); return { text: `Into ${g}? Check out ${l.map((a) => `${a.name} (${dayName(a.day).slice(0, 3)} ${a.start}, ${F.stages[a.stage].name})`).join(", ")}.`, cards: l.slice(0, 3).map((a) => ({ type: "artist", id: a.id })) }; }
    // 16. activities
    const act = F.activities.find((a) => t.includes(a.name.toLowerCase().split(" ")[0]) && a.name.length > 4);
    if (act || /(activit|things to do|bored|silent|photo|karaoke|dance|glitter|face)/.test(t)) { const a = act || F.activities[0]; return { text: act ? `${a.name}: ${a.text} Where: ${a.where}. Open ${F.activityHours}.` : `Between sets you can do: ${F.activities.filter((x) => x.nr).map((x) => x.name).join(", ")}. All open ${F.activityHours}.`, cards: [{ type: "go", to: "explore", label: "See all activities" }] }; }
    // 17. "does X play" for unknown artists
    if (/(play|speelt|perform|line-?up|coming)/.test(t)) return { text: "I can't find that artist in the Summer Beats line-up. Want a tip? Dua Lipa plays twice: Friday 21:30 (Podium 1) and Sunday 23:00 (Podium 2).", cards: [{ type: "go", to: "lineup", label: "See the full line-up" }] };
    // 18. off-topic / unknown
    if (/(festival|summer beats|stage|podium|map|where)/.test(t)) return { text: "I'm not sure about that one. The info desk (bottom right) can help you further!" };
    return { text: "I'm here for your Summer Beats questions — line-up, food, queues, tickets or finding your way. What can I help you with?" };
  }

  /* =====================================================================
     ACTIONS (all clicks go through here)
     ===================================================================== */
  /* POP-UPS for an artist, an activity and a facility.
     activityModal() also shows a day switch (Fri/Sat/Sun) and all
     half-hour time slots to plan the activity in your agenda. */
  function artistModal(id) {
    const a = artist(id); if (!a) return;
    const clash = F.lineup.find((x) => x.day === a.day && x.start === a.start && x.id !== a.id);
    const fav = S.favs.has(a.id);
    modal(`${a.photo ? `<img class="photo" src="${a.photo}" alt="">` : `<div class="photo ${gcls(a.genre)}" style="display:grid;place-items:center;color:var(--dark)">${I.note}</div>`}
      <div class="display" style="font-size:26px">${esc(a.name)}</div>
      <div class="muted small" style="margin:6px 0 14px">${dayOf(a.day).label} · ${a.start}–${a.end} · ${F.stages[a.stage].long} · ${esc(a.genre)}</div>
      ${clash ? `<div class="card" style="padding:12px 14px;margin-bottom:12px"><b class="small">At the same time</b><div class="small muted">${esc(clash.name)} on ${F.stages[clash.stage].name}. Switching stages = ${walk(a.stage, clash.stage)} min walk.</div></div>` : ""}
      <button class="cta ${fav ? "ghost" : ""}" data-act="fav" data-id="${a.id}" data-close="1">${fav ? "Remove from my agenda" : "♥ Add to my agenda"}</button>
      <button class="cta ghost" style="margin-top:10px" data-act="route" data-id="stage:${a.stage}" data-close="1">Show ${F.stages[a.stage].name} on the map</button>`, "tall");
  }
  function activityModal(id, day) {
    const a = activity(id); if (!a) return;
    S.actDay = day || S.agendaDay; // the user has a 3-day ticket, so any festival day can be picked
    const plan = S.actPlans.find((p) => p.id === id && p.day === S.actDay);
    const times = []; for (let m = toMin("15:30"); m <= toMin("23:30"); m += 30) times.push(fmt(m)); // every half hour while open
    modal(`${a.photo ? `<div class="act-photo"><img src="${a.photo}" alt=""><span class="nr">${a.nr || "★"}</span></div>` : ""}
      <div class="display" style="font-size:26px;margin-bottom:8px">${esc(a.name)}</div>
      <p style="font-size:14px;line-height:1.5;margin:0 0 8px">${esc(a.text)}</p>
      <div class="small muted" style="font-size:12.5px">Where: ${esc(a.where)} · ${walk(F.youAreHere, a.place)} min walk · Open ${esc(F.activityHours)}</div>
      <button class="cta ghost" style="margin-top:14px;height:46px" data-act="route" data-id="act:${a.id}" data-close="1">${I.pin} Show on map</button>
      <div class="sec-label">Plan it in My agenda</div>
      <div class="seg" style="margin-bottom:10px">${F.days.map((d) => `<button class="${d.id === S.actDay ? "on" : ""}" data-act="actDay" data-id="${a.id}" data-v="${d.id}">${d.label}</button>`).join("")}</div>
      <div class="time-grid">${times.map((t) => `<button class="chip ${plan && plan.time === t ? "on" : ""}" data-act="planAct" data-id="${a.id}" data-v="${t}">${t}</button>`).join("")}</div>
      ${plan ? `<button class="cta ghost" style="margin-top:14px" data-act="unplanAct" data-id="${a.id}">Remove from agenda</button>` : ""}`, "tall");
  }
  function facilityModal(id) {
    const f = F.facilities.find((x) => x.id === id); if (!f) return;
    modal(`<div class="display" style="font-size:24px">${esc(f.name)}</div><p class="small" style="margin-top:10px">${esc(f.where)}</p><p class="small muted">${esc(f.info)}</p>
      <div class="badge" style="margin:6px 0 14px">${I.clock} ${walk(F.youAreHere, f.place)} min walk from you</div>
      <button class="cta" data-act="route" data-id="fac:${f.id}" data-close="1">Show on map</button>`, "tall");
  }

  /* ACT: the list of all actions. The name matches data-act="…" in the HTML.
     For example <button data-act="fav" data-id="zhu"> runs ACT.fav("zhu").
     Each action changes the state (S), saves it, and redraws the screen. */
  const ACT = {
    close: () => closeModal(),
    back: () => back(),
    fav: (id, el) => { S.favs.has(id) ? S.favs.delete(id) : S.favs.add(id); save(); const was = S.favs.has(id); toast(was ? "♥ Added to My agenda" : "Removed from My agenda"); if (el.dataset.close) closeModal(); rerender(); },
    favStand: (id) => { S.favStands.has(id) ? S.favStands.delete(id) : S.favStands.add(id); save(); toast(S.favStands.has(id) ? "♥ Saved to favorites" : "Removed from favorites"); rerender(); },
    artist: (id) => artistModal(id),
    activity: (id) => activityModal(id),
    facility: (id) => facilityModal(id),
    actDay: (id, el) => { const m = device.querySelector(".modal"), top = m ? m.scrollTop : 0; activityModal(id, el.dataset.v); const n = device.querySelector(".modal"); if (n) { n.style.animation = "none"; n.scrollTop = top; } },
    planAct: (id, el) => { const d = S.actDay || S.agendaDay; S.actPlans = S.actPlans.filter((p) => !(p.id === id && p.day === d)); S.actPlans.push({ id, day: d, time: el.dataset.v }); save(); closeModal(); toast(`Added to My agenda · ${dayOf(d).label} ${el.dataset.v}`); rerender(); },
    unplanAct: (id) => { const d = S.actDay || S.agendaDay; S.actPlans = S.actPlans.filter((p) => !(p.id === id && p.day === d)); save(); closeModal(); rerender(); },
    lineupDay: (id) => { S.lineupDay = id; S._lineupScrolled = false; render(null); },
    genre: (id) => { S.genre = id; rerender(); },
    agendaDay: (id) => { S.agendaDay = id; rerender(); },
    exploreTab: (id) => { S.exploreTab = id; if (cur().name === "explore") rerender(); },
    exploreFilter: (id) => { S.exploreFilter = id; rerender(); },
    mapTab: (id) => { S.mapTab = id; S.mapSearch = ""; const i = device.querySelector("#mapq"); if (i) i.value = ""; refreshSheet(); },
    sheet: () => setSheet(S.sheetLevel === 0 ? 1 : 0),
    zoom: (id, el) => mapZoom(el.dataset.v === "in" ? 1.35 : 1 / 1.35),
    locate: () => { const [x, y] = F.mapSpots.you, w = device.clientWidth, h = device.clientHeight; S.mapView = { s: 0.7, x: w / 2 - x * 0.7, y: h * (1 - sheetFrac()) / 2 + 50 - y * 0.7 }; mapClamp(); mapApply(); },
    endRoute: () => { S.mapFocus = null; S.mapView = null; rerender(); },
    julesToggle: () => {
      if (!S.chat) S.chat = [{ from: "bot", text: F.jules.welcome }];
      S.julesOpen = !S.julesOpen;
      device.querySelectorAll(".jules-pop,.jules-backdrop").forEach((e) => e.remove());
      const fab = device.querySelector(".jules-fab"); if (fab) fab.classList.toggle("open", S.julesOpen);
      if (S.julesOpen) { device.insertAdjacentHTML("beforeend", julesPop()); julesPopReady(); }
    },
    julesFull: () => go("jules"),
    logo: () => { if (cur().name === "home") { const sc = device.querySelector(".screen"); if (sc) sc.scrollTo({ top: 0, behavior: "smooth" }); } else go("home"); },
    cancelOrder: (id) => {
      const o = S.orders.find((x) => x.id === id); if (!o) return;
      if (o.slot - NOW < 25) { toast("Too late to cancel — pickup is in less than 25 min"); return; }
      modal(`<div class="display" style="font-size:22px">Cancel order ${esc(o.id)}?</div>
        <p class="small muted" style="line-height:1.5;margin:10px 0 16px">Your order at ${esc(stand(o.stand).name)} (pickup ${fmt(o.slot)}) will be canceled and removed from My agenda.${o.pay === "app" ? " The payment is refunded to your app wallet." : ""}</p>
        <button class="cta" style="background:var(--rose)" data-act="confirmCancel" data-id="${esc(o.id)}">Yes, cancel order</button>
        <button class="cta ghost" style="margin-top:10px" data-act="close">Keep my order</button>`);
    },
    confirmCancel: (id) => { S.orders = S.orders.filter((x) => x.id !== id); save(); closeModal(); toast("Order " + id + " canceled"); stack = stack.filter((r) => !(r.name === "status" && (r.params === id || !r.params))); if (!stack.length) stack = [{ name: "home", params: null }]; setHash(cur()); render("pop"); },
    open: (id, el) => { const k = el.dataset.kind; if (k === "stand") go("stand", id); else if (k === "bar") go("bar"); else if (k === "artist") artistModal(id); else if (k === "activity") activityModal(id); else facilityModal(id); },
    opt: (id, el) => { S.opt[id] = el.dataset.v; rerender(); },
    add: (id, el) => { const n = el.dataset.item; S.basket[id] = S.basket[id] || {}; S.basket[id][n] = (S.basket[id][n] || 0) + 1; S.opt[id] = "order"; save(); rerender(); },
    sub: (id, el) => { const n = el.dataset.item, b = S.basket[id] || {}; b[n] = (b[n] || 0) - 1; if (b[n] <= 0) delete b[n]; save(); rerender(); },
    slot: (id, el) => { S.slot[id] = +el.dataset.v; rerender(); },
    pay: (id) => { S.pay = id; rerender(); },
    checkout: (id) => {
      const s = stand(id), items = Object.entries(basketOf(id)); if (!items.length) return;
      const o = { id: "#" + s.letter + (10 + Math.floor(Math.random() * 89)), stand: id, items, total: basketTotal(id), slot: defaultSlot(id), created: NOW, pay: S.pay };
      S.orders.push(o); delete S.basket[id]; save();
      stack = stack.filter((r) => r.name !== "order"); stack[stack.length - 1] = { name: "status", params: o.id }; setHash(stack[stack.length - 1]); render("up");
      toast("Order placed · " + o.id);
    },
    route: (id, el) => { if (el.dataset.close) closeModal(); S.mapFocus = spotOf(id) ? id : null; S.mapView = null; S.mapSearch = ""; S.sheetLevel = 0; go("map"); },
    info: (id) => modal(`<div class="display" style="font-size:26px;margin-bottom:10px">${esc((INFO[id] || ["Emergency info"])[0])}</div><div class="info-body">${infoHtml(id)}</div>`, "tall"),
    lang: () => modal(`<div class="display" style="font-size:22px">Language</div><button class="set-row card" style="margin-top:14px"><b class="grow">English</b>${I.check}</button><p class="small muted">Nederlands coming soon. Jules understands Dutch questions already.</p>`),
    notif: () => { S.notif = !S.notif; save(); toast(S.notif ? "Notifications on" : "Notifications off"); rerender(); },
    editName: () => { modal(`<div class="display" style="font-size:22px">Edit profile</div><label class="search" style="margin:14px 0"><input id="nm" value="${esc(S.userName)}"></label><button class="cta" data-act="saveName">Save</button>`); setTimeout(() => { const i = device.querySelector("#nm"); i && i.focus(); }, 50); },
    saveName: () => { const v = device.querySelector("#nm").value.trim(); if (v) { S.userName = v; save(); } closeModal(); rerender(); },
    logout: () => toast("Logged out (demo)"),
    buyTicket: (id) => { const t = F.tickets.find((x) => x.id === id); modal(`<div class="tix ${t.style}"><div class="display" style="font-size:20px">${esc(t.name)}</div><b>${euro(t.price)}</b> · ${esc(t.sub)}</div><p class="small muted" style="margin:14px 0">This is a prototype — no real payment happens.</p><button class="cta" data-act="confirmTicket" data-id="${id}">Buy ${euro(t.price)}</button>`); },
    confirmTicket: () => { closeModal(); toast("🎉 Ticket added to My ticket"); go("ticket"); },
    ask: (id, el) => ask(el.dataset.q)
  };

  /* ONE click listener for the whole app ("event delegation").
     closest("[data-act]") finds the clicked element or its parent with
     data-act. If a heart sits inside a card, the heart wins. */
  device.addEventListener("click", (e) => {
    // a card inside the Jules pop-up (artist, route): close the pop-up first
    const inPop = e.target.closest(".jules-pop"), a0 = e.target.closest("[data-act]");
    if (inPop && a0 && ["artist", "route"].includes(a0.dataset.act)) { S.julesOpen = false; device.querySelectorAll(".jules-pop,.jules-backdrop").forEach((x) => x.remove()); const fab = device.querySelector(".jules-fab"); if (fab) fab.classList.remove("open"); }
    const a = e.target.closest("[data-act]"), g = e.target.closest("[data-go]");
    // the innermost element wins (e.g. a heart inside a card)
    if (a && (!g || g.contains(a))) {
      e.preventDefault(); e.stopPropagation();
      const fn = ACT[a.dataset.act]; if (fn) fn(a.dataset.id, a);
      if (a.dataset.go && a.dataset.act !== "route") { closeModal(); go(a.dataset.go, a.dataset.p || null); }
      return;
    }
    if (g) { e.preventDefault(); closeModal(); if (g.dataset.go === "map" && g.closest(".tabbar")) { S.mapFocus = null; S.mapView = null; } go(g.dataset.go, g.dataset.p || null, g.dataset.go === "jules" ? "up" : "push"); }
  });

  /* SWIPING WITH THE MOUSE: on a phone you can swipe the rows with your
     finger. On a computer we copy that: hold the mouse button and drag.
     After letting go, the row snaps to the nearest card. */
  /* ---------------- swipe rows with the mouse (touch swipes natively) ---------------- */
  let drag = null, dragMoved = false;
  device.addEventListener("pointerdown", (e) => {
    const row = e.target.closest(".hscroll, .chips"); if (!row || e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { row, x: e.clientX, left: row.scrollLeft }; dragMoved = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (!dragMoved && Math.abs(dx) > 5) { dragMoved = true; drag.row.classList.add("dragging"); }
    if (dragMoved) drag.row.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!drag) return; const row = drag.row; drag = null;
    if (dragMoved) { row.classList.remove("dragging"); // let it snap to the nearest card again
      const kids = [...row.children], pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
      const near = kids.reduce((b, k) => (Math.abs(k.offsetLeft - pad - row.scrollLeft) < Math.abs(b.offsetLeft - pad - row.scrollLeft) ? k : b), kids[0]);
      if (near && row.classList.contains("hscroll")) row.scrollTo({ left: near.offsetLeft - pad, behavior: "smooth" }); }
  });
  // a drag should not count as a click on the card under the mouse
  device.addEventListener("click", (e) => { if (dragMoved) { e.stopPropagation(); e.preventDefault(); dragMoved = false; } }, true);

  /* FAKE LIVE WAIT TIMES: every 25 seconds (25000 ms) each wait time goes
     1 minute up or down, like crew updates. Then the screen is redrawn,
     but not while you are typing or a pop-up is open. */
  /* ---------------- live wait-time simulation ---------------- */
  setInterval(() => {
    F.stands.forEach((s) => { const d = Math.round((Math.random() - 0.5) * 2); S.waits[s.id] = Math.max(1, Math.min(20, S.waits[s.id] + d)); });
    if (["home", "explore", "map"].includes(cur().name) && !device.querySelector(".modal") && !S.julesOpen && document.activeElement.tagName !== "INPUT") rerender();
  }, 25000);

  /* START: read the screen name from the address bar (#/explore) and draw
     the first screen. This runs once when the page loads. */
  /* ---------------- start ---------------- */
  (function start() {
    const h = location.hash.replace(/^#\/?/, "").split("/");
    const name = SCREENS[h[0]] ? h[0] : "home", p = h[1] ? decodeURIComponent(h[1]) : null;
    stack = [{ name: "home", params: null }];
    if (name !== "home") { if (TABS.includes(name)) stack = [{ name, params: p }]; else stack.push({ name, params: p }); }
    setHash(cur()); render("fade");
  })();
})();

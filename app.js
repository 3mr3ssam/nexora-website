(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const assetsDark = window.NEXORA_ASSETS || {};
  const assetsLight = window.NEXORA_ASSETS_LIGHT || {};
  // Clean hero crop (no permissions warning); falls back to the full member shot.
  const heroAssets = window.NEXORA_HERO || {};
  assetsDark.heroMember = heroAssets.dark || assetsDark.member;
  assetsLight.heroMember = heroAssets.light || assetsLight.member;
  let assets = assetsDark;
  const paintAssets = () => $$("[data-asset]").forEach(img => { const k = img.dataset.asset; if (assets[k]) img.src = assets[k]; });

  // Theme: dark default, sun/moon toggle, persisted.
  const toggle = $("#themeToggle");
  const applyTheme = theme => {
    document.documentElement.dataset.theme = theme;
    assets = theme === "light" ? assetsLight : assetsDark;
    paintAssets();
    try { if (screens.length) show(idx); } catch(e) {}
    const light = theme === "light";
    toggle.setAttribute("aria-pressed", String(light));
    toggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    try { localStorage.setItem("nexora-theme", theme); } catch(e) {}
  };
  applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  toggle.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"));

  // Mobile menu
  const menuBtn = $("#menuBtn"), mobileMenu = $("#mobileMenu");
  menuBtn.addEventListener("click", () => {
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a", mobileMenu).forEach(a => a.addEventListener("click", () => { mobileMenu.hidden = true; menuBtn.setAttribute("aria-expanded","false"); }));

  // Simulator
  const monthly = $("#simMonthly"), daily = $("#simDaily"), people = $("#simPeople");
  let usedMB = 0, net = "home";
  const fmtMB = mb => mb >= 1024 ? (mb/1024).toFixed(2).replace(/\.?0+$/,"") + " GB" : Math.round(mb) + " MB";
  function renderSim() {
    const m = +monthly.value, d = +daily.value, p = +people.value;
    $("#simMonthlyOut").textContent = m + " GB";
    $("#simDailyOut").textContent = d + " GB";
    $("#simPeopleOut").textContent = p;
    const limitMB = d * 1024;
    const pct = Math.max(0, Math.min(100, Math.round((1 - usedMB / limitMB) * 100)));
    $("#simPct").textContent = pct + "%";
    $("#simRing").style.setProperty("--p", pct);
    $("#simBar").style.width = Math.min(100, usedMB / limitMB * 100) + "%";
    const status = $("#simStatus"), msg = $("#simMsg");
    status.className = "sim-status";
    if (net !== "home") {
      status.textContent = "RELEASED"; status.classList.add("released");
      msg.textContent = net === "data" ? "Mobile data is never counted or blocked by Nexora." : "On another network, internet works normally — the block only lives at home.";
    } else if (usedMB >= limitMB) {
      status.textContent = "BLOCKED"; status.classList.add("blocked");
      msg.textContent = "Daily quota finished. Home internet pauses until your renewal hour — then it returns by itself.";
    } else if (pct <= 20) {
      status.textContent = "WARNING";
      msg.textContent = "Close to today's limit. Nexora warns at 80% and 90% so this never surprises you.";
    } else {
      status.textContent = "ACTIVE";
      msg.textContent = "On home Wi-Fi, usage counts against today's limit.";
    }
    $("#simDetail").textContent = fmtMB(usedMB) + " used today · " + m + " GB monthly pool · " + p + (p === 1 ? " person" : " people") + " at home";
  }
  [monthly, daily, people].forEach(el => el.addEventListener("input", renderSim));
  $("#simDownload").addEventListener("click", () => { if (net === "home") usedMB += 250; renderSim(); });
  $("#simRenew").addEventListener("click", () => { usedMB = 0; renderSim(); });
  $$(".net-switch button").forEach(btn => btn.addEventListener("click", () => {
    net = btn.dataset.net;
    $$(".net-switch button").forEach(b => b.classList.toggle("active", b === btn));
    renderSim();
  }));
  renderSim();

  // Gallery with real latest screenshots
  const screens = [
    ["welcome","Welcome","Create a room or join one — permissions one tap away."],
    ["admin","Admin Dashboard","Room, join code, members and requests at a glance."],
    ["member","Member Dashboard","Your quota ring, remaining data and block policy."],
    ["usage","Usage","Monthly and daily quota, renewal and last 7 days."],
    ["qr","Join by QR","Scan the admin QR code instead of typing."],
    ["settings","Settings","Permissions, room, backup and diagnostics in one place."]
  ].filter(([k]) => assets[k]);
  const tabs = $(".gallery-tabs"), dots = $(".gallery-dots");
  let idx = 0;
  screens.forEach(([k,title], i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = title; b.setAttribute("role","tab");
    b.addEventListener("click", () => show(i));
    tabs.appendChild(b);
    dots.appendChild(document.createElement("i"));
  });
  function show(i) {
    idx = (i + screens.length) % screens.length;
    const [k,title,text] = screens[idx];
    const img = $("#galImg");
    img.src = assets[k];
    img.alt = "Real Nexora screenshot: " + title;
    $("#galTitle").textContent = title;
    $("#galText").textContent = text;
    $$("button", tabs).forEach((b,j) => { b.classList.toggle("active", j === idx); b.setAttribute("aria-selected", String(j === idx)); });
    $$("i", dots).forEach((d,j) => d.classList.toggle("active", j === idx));
  }
  $("#galPrev").addEventListener("click", () => show(idx - 1));
  $("#galNext").addEventListener("click", () => show(idx + 1));
  document.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
  if (screens.length) show(0);
})();

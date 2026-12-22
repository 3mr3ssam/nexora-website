(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Mobile navigation
  const menuButton = $(".menu-button");
  const siteNav = $("#site-nav");
  if (menuButton && siteNav) {
    const closeMenu = () => {
      siteNav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    };
    menuButton.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", siteNav).forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Reveal animations + animated counters
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animateCount = (element) => {
    const target = Number(element.dataset.count || 0);
    if (reducedMotion) {
      element.textContent = String(target);
      return;
    }
    const start = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        $$("[data-count]", entry.target).forEach(animateCount);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14 });
    $$(".reveal").forEach((element) => observer.observe(element));
  } else {
    $$(".reveal").forEach((element) => element.classList.add("is-visible"));
    $$("[data-count]").forEach(animateCount);
  }

  // Quota simulator
  const form = $("#sim-form");
  if (form) {
    const monthly = $("#monthly");
    const daily = $("#daily");
    const members = $("#members");
    const renewal = $("#renewal");
    const monthlyOut = $("#monthly-out");
    const dailyOut = $("#daily-out");
    const membersOut = $("#members-out");
    const ring = $("#quota-ring");
    const statusPill = $("#status-pill");
    const statusTitle = $("#sim-status-title");
    const message = $("#sim-message");
    const remainingPercent = $("#remaining-percent");
    const todayUsage = $("#today-usage");
    const todayMeter = $("#today-meter");
    const dailyShare = $("#daily-share");
    const shareMeter = $("#share-meter");
    const coverage = $("#coverage");
    const householdTotal = $("#household-total");
    const renewalLabel = $("#renewal-label");
    let usedTodayMB = 0;

    const formatGB = (gb) => {
      if (gb < 1) return `${Math.round(gb * 1000)} MB`;
      return `${Number.isInteger(gb) ? gb : gb.toFixed(2).replace(/0$/, "")} GB`;
    };
    const formatMB = (mb) => mb >= 1000 ? formatGB(mb / 1000) : `${Math.round(mb)} MB`;
    const formatTime = (value) => {
      const [hourText, minuteText] = value.split(":");
      const hour = Number(hourText);
      const minute = Number(minuteText);
      const period = hour < 12 ? "AM" : "PM";
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
    };
    const selectedNetwork = () => $("input[name='network']:checked", form)?.value || "home";

    const renderSimulator = () => {
      const monthlyGB = Number(monthly.value);
      const dailyGB = Number(daily.value);
      const memberCount = Number(members.value);
      const dailyMB = dailyGB * 1000;
      const network = selectedNetwork();
      const exhausted = usedTodayMB >= dailyMB;
      const remaining = Math.max(0, Math.round((1 - usedTodayMB / dailyMB) * 100));
      const share = Math.min(100, (dailyGB / monthlyGB) * 100);
      const coveredDays = Math.min(30, Math.floor(monthlyGB / dailyGB));

      monthlyOut.textContent = formatGB(monthlyGB);
      dailyOut.textContent = formatGB(dailyGB);
      membersOut.textContent = String(memberCount);
      remainingPercent.textContent = `${remaining}%`;
      todayUsage.textContent = `${formatMB(usedTodayMB)} / ${formatGB(dailyGB)}`;
      todayMeter.style.width = `${Math.min(100, (usedTodayMB / dailyMB) * 100)}%`;
      dailyShare.textContent = `${share.toFixed(1)}%`;
      shareMeter.style.width = `${share}%`;
      coverage.textContent = coveredDays >= 30 ? "30+ days" : `${coveredDays} days`;
      householdTotal.textContent = formatGB(monthlyGB * memberCount);
      renewalLabel.textContent = formatTime(renewal.value || "00:00");
      ring.style.setProperty("--progress", String(remaining));
      ring.setAttribute("aria-label", `${remaining} percent of the daily limit remaining`);
      ring.classList.toggle("is-blocked", exhausted && network === "home");

      statusPill.className = "status-pill";
      if (exhausted && network === "home") {
        statusPill.classList.add("is-blocked");
        statusPill.innerHTML = "<i></i> BLOCKED";
        statusTitle.textContent = "Daily quota is empty";
        message.textContent = `You are on home Wi-Fi, so the local VPN is blocking the internet until renewal at ${formatTime(renewal.value || "00:00")}.`;
      } else if (exhausted) {
        statusPill.classList.add("is-released");
        statusPill.innerHTML = "<i></i> RELEASED";
        statusTitle.textContent = "Block is off outside the home";
        message.textContent = network === "data"
          ? "The daily quota is empty, but mobile data does not count against it and the block is off, so the internet works."
          : "The daily quota is empty, but this is not your home network, so the block is off and the internet works.";
      } else if (remaining <= 20) {
        statusPill.innerHTML = "<i></i> WARNING";
        statusTitle.textContent = "Almost out of today’s quota";
        message.textContent = network === "home"
          ? `${remaining}% of the daily limit is left. Nexora warns you before you hit the block.`
          : "You are off the home network, so current usage does not reduce your home quota.";
      } else {
        statusPill.classList.add("is-active");
        statusPill.innerHTML = "<i></i> ACTIVE";
        statusTitle.textContent = "Quota is active";
        message.textContent = network === "home"
          ? "On the home network with quota available — internet and counting are both running normally."
          : "Off the home network — the internet works and usage does not count against your home quota.";
      }
    };

    form.addEventListener("input", renderSimulator);
    form.addEventListener("change", renderSimulator);
    $("#download-demo")?.addEventListener("click", () => {
      if (selectedNetwork() === "home") {
        usedTodayMB += 250;
      } else {
        message.textContent = "You downloaded 250 MB off the home network, so nothing was deducted from your home quota.";
        return;
      }
      renderSimulator();
    });
    $("#renew-demo")?.addEventListener("click", () => {
      usedTodayMB = 0;
      renderSimulator();
      message.textContent = `Renewal time ${formatTime(renewal.value || "00:00")} arrived — the daily limit is back and the block released automatically. The monthly quota was not reset.`;
    });
    form.addEventListener("reset", () => {
      usedTodayMB = 0;
      requestAnimationFrame(renderSimulator);
    });
    renderSimulator();
  }

  // Phone screenshot tabs
  const screens = [
    {
      id: "welcome", image: window.NEXORA_ASSETS.welcome, alt: "Nexora welcome screen",
      title: "A fast, clear start",
      text: "Create a new room or join an existing one, with every permission in one clear place from the first open.",
      points: ["Create or join in one step", "Permissions shield in a fixed corner", "A short explanation of how it works"]
    },
    {
      id: "admin", image: window.NEXORA_ASSETS.admin, alt: "Nexora admin dashboard",
      title: "The admin sees the full picture",
      text: "Room, members, requests, and usage in one dashboard — with the admin’s own quota enforced too.",
      points: ["Five organized tabs", "Join requests separate from members", "Code and QR to invite members"]
    },
    {
      id: "member", image: window.NEXORA_ASSETS.member, alt: "Nexora member quota screen",
      title: "Members know what is left",
      text: "A clear quota ring, today’s usage, download and upload, and the renewal time — no digging around.",
      points: ["Remaining shown as percent and GB", "Alert if permissions are missing", "Network and block status, clearly shown"]
    },
    {
      id: "usage", image: window.NEXORA_ASSETS.usage, alt: "Nexora usage statistics screen",
      title: "Numbers that help you decide",
      text: "Daily and monthly usage, a 7-day average, and a clear chart showing where the data goes.",
      points: ["Download and upload separated", "Daily average and end-date forecast", "Daily limit inside the monthly quota"]
    },
    {
      id: "qr", image: window.NEXORA_ASSETS.qr, alt: "Nexora QR join screen",
      title: "Join a room in seconds",
      text: "Scan the QR from the admin’s phone and join, or use the typed code if the camera is unavailable.",
      points: ["QR generated and scanned locally", "Camera permission only while scanning", "Admin approval before activation"]
    },
    {
      id: "settings", image: window.NEXORA_ASSETS.settings, alt: "Nexora settings screen",
      title: "Settings without the clutter",
      text: "Permissions first, then room, notifications, enforcement, home network, and backup.",
      points: ["Permissions up front", "Real control over every option", "A clear danger zone for sensitive actions"]
    }
  ];

  const tabs = $$(".screen-tabs [role='tab']");
  const screenImage = $("#screen-image");
  const screenTitle = $("#screen-title");
  const screenText = $("#screen-text");
  const screenPoints = $("#screen-points");
  const screenIndex = $("#screen-index");
  const screenPanel = $("#panel-screen");
  const dots = $("#screen-dots");
  let activeScreen = 0;

  if (tabs.length && screenImage) {
    screens.forEach(() => {
      const dot = document.createElement("i");
      dots?.appendChild(dot);
    });

    const selectScreen = (index, focus = false) => {
      activeScreen = (index + screens.length) % screens.length;
      const screen = screens[activeScreen];
      tabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === activeScreen;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && focus) tab.focus();
      });
      screenPanel?.setAttribute("aria-labelledby", tabs[activeScreen].id);
      screenTitle.textContent = screen.title;
      screenText.textContent = screen.text;
      screenIndex.textContent = `${String(activeScreen + 1).padStart(2, "0")} / ${String(screens.length).padStart(2, "0")}`;
      screenPoints.replaceChildren(...screen.points.map((point) => {
        const item = document.createElement("li");
        item.textContent = point;
        return item;
      }));
      $$("i", dots).forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === activeScreen));

      if (screenImage.getAttribute("src") !== screen.image) {
        screenImage.classList.add("is-changing");
        const nextImage = new Image();
        nextImage.onload = () => {
          screenImage.src = screen.image;
          screenImage.alt = screen.alt;
          requestAnimationFrame(() => screenImage.classList.remove("is-changing"));
        };
        nextImage.onerror = () => screenImage.classList.remove("is-changing");
        nextImage.src = screen.image;
      } else {
        screenImage.alt = screen.alt;
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => selectScreen(index));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") selectScreen(index + 1, true);
        if (event.key === "ArrowLeft") selectScreen(index - 1, true);
        if (event.key === "Home") selectScreen(0, true);
        if (event.key === "End") selectScreen(screens.length - 1, true);
      });
    });
    $("#screen-prev")?.addEventListener("click", () => selectScreen(activeScreen - 1));
    $("#screen-next")?.addEventListener("click", () => selectScreen(activeScreen + 1));
    selectScreen(0);
  }

  // FAQ accordion: one open at a time
  const faqButtons = $$(".faq-item button");
  faqButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const willOpen = button.getAttribute("aria-expanded") !== "true";
      faqButtons.forEach((otherButton) => {
        const otherPanel = document.getElementById(otherButton.getAttribute("aria-controls"));
        otherButton.setAttribute("aria-expanded", "false");
        $("span", otherButton).textContent = "+";
        if (otherPanel) {
          otherPanel.hidden = true;
          otherPanel.classList.remove("is-open");
        }
      });
      if (willOpen && panel) {
        button.setAttribute("aria-expanded", "true");
        $("span", button).textContent = "−";
        panel.hidden = false;
        panel.classList.add("is-open");
      }
    });
  });

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

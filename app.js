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
      menuButton.setAttribute("aria-label", "فتح القائمة");
    };
    menuButton.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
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
      const period = hour < 12 ? "ص" : "م";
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
      coverage.textContent = coveredDays >= 30 ? "30 يوم أو أكثر" : `${coveredDays} يوم`;
      householdTotal.textContent = formatGB(monthlyGB * memberCount);
      renewalLabel.textContent = formatTime(renewal.value || "00:00");
      ring.style.setProperty("--progress", String(remaining));
      ring.setAttribute("aria-label", `متبقي ${remaining} بالمئة من الحد اليومي`);
      ring.classList.toggle("is-blocked", exhausted && network === "home");

      statusPill.className = "status-pill";
      if (exhausted && network === "home") {
        statusPill.classList.add("is-blocked");
        statusPill.innerHTML = "<i></i> BLOCKED";
        statusTitle.textContent = "الكوتا اليومية خلصت";
        message.textContent = `انت على واي فاي البيت، فالـ VPN المحلي حاظر الإنترنت لحد التجديد الساعة ${formatTime(renewal.value || "00:00")}.`;
      } else if (exhausted) {
        statusPill.classList.add("is-released");
        statusPill.innerHTML = "<i></i> RELEASED";
        statusTitle.textContent = "الحظر واقف بره البيت";
        message.textContent = network === "data"
          ? "الكوتا اليومية خالصة، بس بيانات الموبايل لا تتحسب عليها والحظر واقف، فالإنترنت شغال."
          : "الكوتا اليومية خالصة، بس دي شبكة تانية غير شبكة البيت، فالحظر واقف والإنترنت شغال.";
      } else if (remaining <= 20) {
        statusPill.innerHTML = "<i></i> WARNING";
        statusTitle.textContent = "قربت تخلص كوتا النهارده";
        message.textContent = network === "home"
          ? `متبقي ${remaining}% من الحد اليومي. Nexora ينبهك قبل ما توصل للحظر.`
          : "انت بره شبكة البيت، فالاستهلاك الحالي لا يقلل كوتا البيت.";
      } else {
        statusPill.classList.add("is-active");
        statusPill.innerHTML = "<i></i> ACTIVE";
        statusTitle.textContent = "الكوتا شغالة";
        message.textContent = network === "home"
          ? "على شبكة البيت والكوتا متاحة، الإنترنت شغال طبيعي والعدّ شغال."
          : "بره شبكة البيت، الإنترنت شغال والاستهلاك لا يتحسب من كوتا البيت.";
      }
    };

    form.addEventListener("input", renderSimulator);
    form.addEventListener("change", renderSimulator);
    $("#download-demo")?.addEventListener("click", () => {
      if (selectedNetwork() === "home") {
        usedTodayMB += 250;
      } else {
        message.textContent = "نزّلت 250 MB بره شبكة البيت، فلم تُخصم من كوتا البيت.";
        return;
      }
      renderSimulator();
    });
    $("#renew-demo")?.addEventListener("click", () => {
      usedTodayMB = 0;
      renderSimulator();
      message.textContent = `وصل وقت التجديد ${formatTime(renewal.value || "00:00")}، الحد اليومي رجع والحظر اتحرر تلقائيًا. الكوتا الشهرية لم تتصفر.`;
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
      id: "welcome", image: window.NEXORA_ASSETS.welcome, alt: "شاشة بداية Nexora",
      title: "بداية سريعة وواضحة",
      text: "أنشئ غرفة جديدة أو ادخل غرفة موجودة، والصلاحيات في مكان واحد واضح من أول مرة.",
      points: ["إنشاء أو دخول في خطوة واحدة", "درع الصلاحيات في زاوية ثابتة", "شرح مختصر لطريقة العمل"]
    },
    {
      id: "admin", image: window.NEXORA_ASSETS.admin, alt: "لوحة تحكم أدمن Nexora",
      title: "الأدمن شايف الصورة كاملة",
      text: "الغرفة والأعضاء والطلبات والاستهلاك في لوحة واحدة، مع كوتا خاصة للأدمن نفسه.",
      points: ["5 تبويبات منظمة", "طلبات الانضمام منفصلة عن الأعضاء", "كود وQR لدعوة الأعضاء"]
    },
    {
      id: "member", image: window.NEXORA_ASSETS.member, alt: "شاشة كوتا عضو Nexora",
      title: "العضو عارف باقي له قد إيه",
      text: "حلقة كوتا واضحة، استهلاك اليوم، التحميل والرفع، ووقت التجديد من غير لف ودوران.",
      points: ["المتبقي بالنسبة والجيجا", "تنبيه لو الصلاحيات ناقصة", "حالة الشبكة والحظر بوضوح"]
    },
    {
      id: "usage", image: window.NEXORA_ASSETS.usage, alt: "شاشة إحصائيات استخدام Nexora",
      title: "أرقام تساعدك تقرر",
      text: "استخدام يومي وشهري، متوسط آخر 7 أيام، ورسم واضح يبين الاستهلاك رايح فين.",
      points: ["تحميل ورفع منفصلين", "متوسط يومي وتوقع النفاد", "حد يومي داخل الكوتا الشهرية"]
    },
    {
      id: "qr", image: window.NEXORA_ASSETS.qr, alt: "شاشة الدخول إلى Nexora برمز QR",
      title: "دخول الغرفة في ثواني",
      text: "امسح QR من موبايل الأدمن وادخل، أو استخدم الكود المكتوب لو الكاميرا مش متاحة.",
      points: ["توليد ومسح QR محليًا", "إذن الكاميرا وقت المسح فقط", "موافقة الأدمن قبل التفعيل"]
    },
    {
      id: "settings", image: window.NEXORA_ASSETS.settings, alt: "شاشة إعدادات Nexora",
      title: "إعدادات من غير زحمة",
      text: "الصلاحيات فوق، وبعدها الغرفة والتنبيهات والإنفاذ وشبكة البيت والنسخ الاحتياطي.",
      points: ["Permissions في المقدمة", "تحكم حقيقي في كل خيار", "منطقة خطر واضحة للإجراءات الحساسة"]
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
        if (event.key === "ArrowLeft") selectScreen(index + 1, true);
        if (event.key === "ArrowRight") selectScreen(index - 1, true);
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

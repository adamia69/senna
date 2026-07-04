(() => {
  "use strict";

  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

  /* Responsive navigation */
  const nav = qs(".nav");
  const navToggle = qs(".nav-toggle");
  const navMenu = qs("#primary-navigation");
  const mobileNavQuery = window.matchMedia("(max-width: 900px)");

  function setNavOpen(open) {
    if (!navToggle || !navMenu) return;

    const shouldOpen = Boolean(open && mobileNavQuery.matches);
    navToggle.setAttribute("aria-expanded", String(shouldOpen));
    navToggle.setAttribute("aria-label", shouldOpen ? "მენიუს დახურვა" : "მენიუს გახსნა");
    navMenu.classList.toggle("is-open", shouldOpen);
  }

  function closeNavMenu() {
    setNavOpen(false);
  }

  navToggle?.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setNavOpen(!isOpen);
  });

  navMenu?.addEventListener("click", (event) => {
    if (event.target.closest("a[href], [data-modal-open]")) closeNavMenu();
  });

  document.addEventListener("click", (event) => {
    if (!mobileNavQuery.matches || !nav?.contains(event.target)) closeNavMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || navToggle?.getAttribute("aria-expanded") !== "true") return;
    event.preventDefault();
    closeNavMenu();
    navToggle.focus();
  });

  mobileNavQuery.addEventListener?.("change", closeNavMenu);

  /* Modal */
  const modalOverlay = qs("#contactModal");
  const modal = modalOverlay ? qs(".modal", modalOverlay) : null;
  const openButtons = qsa("[data-modal-open]");
  const closeButton = modalOverlay ? qs("[data-modal-close]", modalOverlay) : null;
  let lastFocusedElement = null;

  const focusableSelector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(",");

  function openModal(trigger) {
    if (!modalOverlay || !modal) return;

    lastFocusedElement = trigger instanceof HTMLElement ? trigger : document.activeElement;
    modalOverlay.classList.add("active");
    modalOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    requestAnimationFrame(() => {
      (closeButton || modal).focus({ preventScroll: true });
    });
  }

  function closeModal() {
    if (!modalOverlay || !modalOverlay.classList.contains("active")) return;

    modalOverlay.classList.remove("active");
    modalOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    if (lastFocusedElement instanceof HTMLElement && document.contains(lastFocusedElement)) {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }

  openButtons.forEach((button) => {
    button.addEventListener("click", () => openModal(button));
  });

  closeButton?.addEventListener("click", closeModal);

  modalOverlay?.addEventListener("click", (event) => {
    if (event.target === modalOverlay) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (!modalOverlay?.classList.contains("active")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key !== "Tab" || !modal) return;

    const focusable = qsa(focusableSelector, modal).filter((element) => {
      return element.getClientRects().length > 0 && !element.hasAttribute("hidden");
    });

    if (focusable.length === 0) {
      event.preventDefault();
      modal.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* FAQ accordion */
  qsa(".faq-q").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const answerId = button.getAttribute("aria-controls");
      const answer = answerId ? document.getElementById(answerId) : null;
      if (!item || !answer) return;

      const willOpen = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(willOpen));
      item.classList.toggle("open", willOpen);
      answer.hidden = !willOpen;
    });
  });

  /* Scroll reveal */
  const revealGroups = [
    { selector: ".feat-card", step: 80 },
    { selector: ".ben-item", step: 120 },
    { selector: ".article-card", step: 100 }
  ];

  const revealTargets = [];

  revealGroups.forEach(({ selector, step }) => {
    qsa(selector).forEach((element, index) => {
      element.classList.add("fade-up");
      element.style.setProperty("--reveal-delay", `${index * step}ms`);
      revealTargets.push(element);
    });
  });

  qsa(".step").forEach((element, index) => {
    element.classList.add("reveal-ready");
    element.style.setProperty("--reveal-delay", `${100 + index * 150}ms`);
    revealTargets.push(element);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        currentObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -5% 0px"
    });

    revealTargets.forEach((element) => observer.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add("in-view"));
  }

  /* Connector lines */
  const connector = qs("#stepConnector");
  const connectorLines = [qs("#conn-line-1"), qs("#conn-line-2")];
  const steps = qsa(".step");
  const desktopConnectorQuery = window.matchMedia("(min-width: 901px)");
  let connectorFrame = 0;

  function drawConnectors() {
    if (!connector || steps.length < 3 || connectorLines.some((line) => !line)) return;

    if (!desktopConnectorQuery.matches) {
      connector.setAttribute("viewBox", "0 0 1 1");
      return;
    }

    const wrapRect = connector.parentElement.getBoundingClientRect();
    const width = Math.max(1, wrapRect.width);
    const height = Math.max(1, wrapRect.height);

    connector.setAttribute("viewBox", `0 0 ${width} ${height}`);

    for (let index = 0; index < 2; index += 1) {
      const currentRect = steps[index].getBoundingClientRect();
      const nextRect = steps[index + 1].getBoundingClientRect();
      const line = connectorLines[index];

      const x1 = currentRect.right - wrapRect.left;
      const x2 = nextRect.left - wrapRect.left;
      const y1 = currentRect.top - wrapRect.top + currentRect.height / 2;
      const y2 = nextRect.top - wrapRect.top + nextRect.height / 2;

      line.setAttribute("x1", x1.toFixed(2));
      line.setAttribute("y1", y1.toFixed(2));
      line.setAttribute("x2", x2.toFixed(2));
      line.setAttribute("y2", y2.toFixed(2));
    }
  }

  function scheduleConnectorDraw() {
    cancelAnimationFrame(connectorFrame);
    connectorFrame = requestAnimationFrame(drawConnectors);
  }

  if (connector && steps.length >= 3) {
    window.addEventListener("load", scheduleConnectorDraw, { once: true });
    window.addEventListener("resize", scheduleConnectorDraw, { passive: true });
    desktopConnectorQuery.addEventListener?.("change", scheduleConnectorDraw);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(scheduleConnectorDraw);
      resizeObserver.observe(connector.parentElement);
      steps.forEach((step) => resizeObserver.observe(step));
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleConnectorDraw).catch(() => {});
    }

    scheduleConnectorDraw();
  }
})();

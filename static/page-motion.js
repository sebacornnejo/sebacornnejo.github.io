(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector("img[data-home-hero]");
  if (hero && !reducedMotion) hero.classList.add("hero-awaiting");

  document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.remove("preload");
    document.querySelector(".loader-wrapper")?.classList.add("loader-finished");
    if (hero && !reducedMotion) {
      const revealHero = () => requestAnimationFrame(() => requestAnimationFrame(() => {
        hero.classList.remove("hero-awaiting");
      }));
      if (typeof hero.decode === "function") hero.decode().then(revealHero, revealHero);
      else revealHero();
    }
  }, { once: true });

  const canObserve = typeof IntersectionObserver === "function" && !reducedMotion;

  function revealOnEntry(elements, visibleClass, pendingClass) {
    const lead = pendingClass ? `${Math.round(innerHeight * .55)}px` : "10%";
    const observer = canObserve && new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting && boundingClientRect.top > 0) {
          if (pendingClass) target.classList.add(pendingClass);
          continue;
        }
        if (pendingClass) target.classList.remove(pendingClass);
        target.classList.add(visibleClass);
        observer.unobserve(target);
      }
    }, { rootMargin: `0px 0px ${lead} 0px` });

    for (const element of elements) {
      if (observer && !element.matches("header.tag, header .tag, .home-name")) observer.observe(element);
      else element.classList.add(visibleClass);
    }
  }

  revealOnEntry(document.querySelectorAll(".tag"), "visible", "reveal-pending");
  revealOnEntry(document.querySelectorAll(".timeline li"), "in-view");

  const indicator = document.querySelector(".scroll-indicator");
  const line = indicator?.querySelector(".scroll-indicator__line");
  const labels = [...document.querySelectorAll(".fade-out")];
  const headline = document.querySelector(".content-section__headline-container");
  const spans = headline ? [...headline.querySelectorAll(":scope > span[aria-hidden]:not(.headline-gap)")] : [];

  if (reducedMotion || (!spans.length && !labels.length)) return;
  const duration = 300;
  let frame = 0;
  let previousScroll = -1;
  let letters = [];
  let measureHeadline = true;

  function update() {
    frame = 0;
    if (measureHeadline && spans.length) {
      const { left, width } = headline.getBoundingClientRect();
      const center = left + width / 2;
      letters = spans.map(span => {
        const rect = span.getBoundingClientRect();
        const offset = (rect.left + rect.width / 2 - center) / Math.max(1, width);
        return { span, speed: Math.exp(-Math.abs(offset) * 5) };
      });
      measureHeadline = false;
    }
    const scroll = Math.min(Math.max(0, scrollY), Math.max(duration, innerHeight));
    if (scroll === previousScroll) return;

    if (labels.length) {
      const opacity = labels.map((label) => {
        const bounds = label.getBoundingClientRect();
        return Math.max(0, Math.min(1, 1.2 + bounds.top / Math.max(1, bounds.height)));
      });
      labels.forEach((label, index) => { label.style.opacity = opacity[index]; });
    }
    const distance = Math.min(duration, scroll);
    if (previousScroll < duration || scroll < duration) {
      for (const { span, speed } of letters) {
        span.style.transform = distance > 0 && distance < duration ? `translate3d(0, ${-distance * speed * 5}px, 0)` : "";
        span.style.opacity = 1 - distance / duration;
      }
    }
    if (indicator) indicator.style.opacity = Math.max(0, 1 - scroll / 150);
    if (line) line.style.transform = `scaleY(${Math.max(0, 1 - scroll / 100)})`;
    previousScroll = scroll;
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  if (spans.length) {
    const refreshHeadline = () => {
      measureHeadline = true;
      previousScroll = -1;
      if (scrollY > 0) schedule();
    };
    window.addEventListener("resize", refreshHeadline, { passive: true });
    document.fonts?.ready.then(refreshHeadline);
  }
  const navigation = performance.getEntriesByType("navigation")[0];
  if (location.hash || (navigation && navigation.type !== "navigate")) {
    window.addEventListener("pageshow", schedule, { once: true });
  }
})();

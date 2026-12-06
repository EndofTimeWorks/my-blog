// Signals of attention, not proof that a paragraph was read or understood.
export function startReadingAnalytics(win = window, doc = document) {
  if (win.location.hostname !== "blog.endoftime.works") return;

  const content = doc.querySelector(".post-content");
  if (!content) return;

  const nodes = [...content.children];
  const headings = nodes.filter((node) => node.matches("h2[id], h3[id]"));
  const introEnd = headings.length ? nodes.indexOf(headings[0]) : nodes.length;
  const intro = {
    id: "intro",
    heading: null,
    words: nodes.slice(0, introEnd).reduce((count, node) => count + (node.textContent.match(/\S+/g)?.length ?? 0), 0),
    passes: 0,
    passSeconds: 0,
    unreportedSeconds: 0,
    reached: false,
  };
  const sections = headings.map((heading, index) => {
    const start = nodes.indexOf(heading);
    const end = index + 1 < headings.length ? nodes.indexOf(headings[index + 1]) : nodes.length;
    const words = nodes.slice(start, end)
      .reduce((count, node) => count + (node.textContent.match(/\S+/g)?.length ?? 0), 0);
    return { id: heading.id, heading, words, passes: 0, passSeconds: 0, unreportedSeconds: 0, reached: false };
  });

  const send = (name, data) => {
    if (typeof win.umami?.track === "function") win.umami.track(name, data);
  };
  const clock = () => win.performance.now();
  const scrollSteps = [10, 25, 50, 75, 90, 100];
  const minuteSteps = [1, 5, 10, 20, 30, 45, 60, 90, 120];
  let lastTick = clock();
  let lastInput = lastTick;
  let activeSeconds = 0;
  let reportedActiveSeconds = 0;
  let maxScroll = 0;
  let reachedCount = 0;
  let currentSection = null;
  let lastSummary = "";
  let pausedAt = null;
  let pauseReason = "";
  let pausedSeconds = 0;

  function active(now) {
    return doc.visibilityState === "visible" && doc.hasFocus() && now - lastInput < 60_000;
  }

  function progress() {
    const rect = content.getBoundingClientRect();
    const height = Math.max(rect.height, 1);
    return Math.max(0, Math.min(100, Math.floor((win.innerHeight * 0.8 - rect.top) / height * 100)));
  }

  function updateScroll() {
    const depth = progress();
    for (const step of scrollSteps) {
      if (maxScroll < step && depth >= step) {
        send("read-scroll", { percent: step });
        if (step === 100) send("read-end-reached", { activeSeconds: Math.floor(activeSeconds) });
      }
    }
    maxScroll = Math.max(maxScroll, depth);
  }

  function sendSectionTime(section) {
    const seconds = Math.floor(section.unreportedSeconds);
    if (seconds < 1) return;
    send("read-section-time", { section: section.id, seconds });
    section.unreportedSeconds -= seconds;
  }

  function flushSection() {
    if (!currentSection) return;
    sendSectionTime(currentSection);
    const { id, passSeconds, words, passes } = currentSection;
    const secondsPer100Words = words ? passSeconds * 100 / words : 0;
    const pace = !words ? "unknown" : secondsPer100Words < 5 ? "quick" : secondsPer100Words < 15 ? "middle" : "sustained";
    send("read-section-pass", {
      section: id,
      activeSeconds: Math.round(passSeconds),
      words,
      pass: passes,
      pace,
    });
    currentSection.passSeconds = 0;
    currentSection.unreportedSeconds = 0;
    currentSection = null;
  }

  function pause(now, reason) {
    if (pausedAt !== null) return;
    flushSection();
    pausedAt = now;
    pauseReason = reason;
    send("read-pause", { reason });
  }

  function resume(now) {
    if (pausedAt !== null) {
      const seconds = Math.floor((now - pausedAt) / 1000);
      pausedSeconds += seconds;
      send("read-resume", { reason: pauseReason, seconds });
      pausedAt = null;
    }
    lastInput = now;
  }

  function selectedSection() {
    const rect = content.getBoundingClientRect();
    const line = win.innerHeight * 0.4;
    if (rect.top > line || rect.bottom < line) return null;
    for (let i = sections.length - 1; i >= 0; i--) {
      if (sections[i].heading.getBoundingClientRect().top <= line) return sections[i];
    }
    return intro;
  }

  function tick() {
    const now = clock();
    const elapsed = Math.min(2, Math.max(0, (now - lastTick) / 1000));
    lastTick = now;
    if (!active(now)) {
      const reason = doc.visibilityState === "hidden" ? "hidden" : !doc.hasFocus() ? "background" : "idle";
      pause(now, reason);
      return;
    }
    if (pausedAt !== null) resume(now);

    updateScroll();
    const section = selectedSection();
    if (section !== currentSection) {
      flushSection();
      currentSection = section;
      if (section) {
        section.passes++;
        if (section.passes > 1) send("read-section-return", { section: section.id, pass: section.passes });
      }
    }
    if (section) {
      section.passSeconds += elapsed;
      section.unreportedSeconds += elapsed;
      if (section.unreportedSeconds >= 15) sendSectionTime(section);
    }

    const before = activeSeconds;
    activeSeconds += elapsed;
    for (const minute of minuteSteps) {
      if (before < minute * 60 && activeSeconds >= minute * 60) {
        send("read-time", { minutes: minute });
      }
    }
    if (activeSeconds - reportedActiveSeconds >= 30) {
      send("read-active", { seconds: 30 });
      reportedActiveSeconds += 30;
    }
  }

  function summary() {
    flushSection();
    const remaining = Math.floor(activeSeconds - reportedActiveSeconds);
    if (remaining > 0) {
      send("read-active", { seconds: remaining });
      reportedActiveSeconds += remaining;
    }
    const data = {
      activeSeconds: Math.floor(activeSeconds),
      maxScroll,
      headingsReached: reachedCount,
      pausedSeconds: pausedSeconds + (pausedAt === null ? 0 : Math.floor((clock() - pausedAt) / 1000)),
    };
    const key = JSON.stringify(data);
    if (key !== lastSummary) {
      send("read-summary", data);
      lastSummary = key;
    }
  }

  const observer = new win.IntersectionObserver((entries) => {
    if (doc.visibilityState !== "visible") return;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const section = sections.find((item) => item.heading === entry.target);
      if (section && !section.reached) {
        section.reached = true;
        reachedCount++;
        send("read-heading", { section: section.heading.id });
      }
    }
  });
  headings.forEach((heading) => observer.observe(heading));

  const input = () => { if (doc.visibilityState === "visible" && doc.hasFocus()) resume(clock()); };
  win.addEventListener("scroll", () => { input(); updateScroll(); }, { passive: true });
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    win.addEventListener(type, input, { passive: true });
  }
  doc.addEventListener("visibilitychange", () => {
    tick();
    if (doc.visibilityState === "hidden") summary();
    else resume(clock());
  });
  win.addEventListener("pagehide", () => { tick(); summary(); });
  win.setInterval(tick, 1000);
  updateScroll();
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => startReadingAnalytics(), { once: true });
  } else {
    startReadingAnalytics();
  }
}

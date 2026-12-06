import assert from "node:assert/strict";
import test from "node:test";
import { startReadingAnalytics } from "../src/scripts/reading-analytics.js";

function fixture(hostname = "blog.endoftime.works") {
  let now = 0;
  let scroll = 0;
  let focused = true;
  let interval;
  let observe;
  const events = [];
  const listeners = new Map();
  const node = (id, top, text) => ({
    id,
    textContent: text,
    matches: (selector) => selector === "h2[id], h3[id]" && Boolean(id),
    getBoundingClientRect: () => ({ top: top - scroll }),
  });
  const first = node("first", 200, "First section");
  const second = node("second", 1100, "Second section");
  const content = {
    children: [first, node("", 0, "one two three"), second, node("", 0, "four five six")],
    getBoundingClientRect: () => ({ top: 100 - scroll, bottom: 2100 - scroll, height: 2000 }),
  };
  const document = {
    visibilityState: "visible",
    hasFocus: () => focused,
    querySelector: () => content,
    addEventListener: (type, fn) => listeners.set(`doc:${type}`, fn),
  };
  const window = {
    location: { hostname },
    innerHeight: 500,
    performance: { now: () => now },
    umami: { track: (name, data) => events.push({ name, data }) },
    IntersectionObserver: class {
      constructor(callback) { observe = callback; }
      observe() {}
    },
    addEventListener: (type, fn) => listeners.set(type, fn),
    setInterval: (fn) => { interval = fn; },
  };

  startReadingAnalytics(window, document);
  return {
    events,
    document,
    first,
    second,
    reach: (heading) => observe([{ target: heading, isIntersecting: true }]),
    move: (position) => { scroll = position; listeners.get("scroll")(); },
    advance: (seconds) => {
      for (let i = 0; i < seconds; i++) { now += 1000; interval(); }
    },
    hide: () => { document.visibilityState = "hidden"; listeners.get("doc:visibilitychange")(); },
    show: () => { document.visibilityState = "visible"; listeners.get("doc:visibilitychange")(); },
    focus: (value) => { focused = value; },
    input: () => listeners.get("keydown")(),
    leave: () => listeners.get("pagehide")(),
  };
}

test("records depth, headings, section passes, returns and end reached", () => {
  const page = fixture();
  page.reach(page.first);
  page.advance(2);
  page.move(950);
  page.reach(page.second);
  page.advance(2);
  page.move(0);
  page.advance(2);
  page.move(1800);
  page.leave();

  const named = (name) => page.events.filter((event) => event.name === name);
  assert.deepEqual(named("read-scroll").map(({ data }) => data.percent), [10, 25, 50, 75, 90, 100]);
  assert.deepEqual(named("read-heading").map(({ data }) => data.section), ["first", "second"]);
  assert.equal(named("read-section-return")[0].data.section, "first");
  assert.equal(named("read-end-reached").length, 1);
  assert.equal(named("read-section-pass")[0].data.section, "first");
  assert.equal(named("read-section-pass")[0].data.words, 5);
  assert.equal(named("read-summary").at(-1).data.maxScroll, 100);
});

test("does not count hidden and idle time as active reading", () => {
  const page = fixture();
  page.advance(3);
  page.hide();
  page.advance(120);
  assert.equal(page.events.filter((event) => event.name === "read-time").length, 0);
  page.show();
  page.advance(2);
  page.advance(61);
  assert.ok(page.events.some((event) => event.name === "read-pause" && event.data.reason === "idle"));
  assert.ok(page.events.some((event) => event.name === "read-time" && event.data.minutes === 1));
  const before = page.events.filter((event) => event.name === "read-active").reduce((sum, event) => sum + event.data.seconds, 0);
  page.advance(60);
  const after = page.events.filter((event) => event.name === "read-active").reduce((sum, event) => sum + event.data.seconds, 0);
  assert.equal(after, before);
  page.input();
  assert.ok(page.events.some((event) => event.name === "read-resume" && event.data.reason === "idle"));
});

test("reports section time while a long section is still open", () => {
  const page = fixture();
  page.advance(16);
  const chunks = page.events.filter((event) => event.name === "read-section-time");
  assert.deepEqual(chunks, [{ name: "read-section-time", data: { section: "first", seconds: 15 } }]);
  page.move(950);
  page.advance(1);
  const pass = page.events.find((event) => event.name === "read-section-pass");
  assert.equal(pass.data.activeSeconds, 16);
  assert.equal(pass.data.pace, "sustained");
});

test("does not track development hosts", () => {
  const page = fixture("localhost");
  assert.deepEqual(page.events, []);
});

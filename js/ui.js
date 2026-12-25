// Small shared helpers: element maker, motion, count-up numbers and optional sound.

export function make(tag, text, cls, attrs) {
  const el = document.createElement(tag);
  if (text !== undefined && text !== null && text !== "") el.textContent = text;
  if (cls) el.className = cls;
  if (attrs) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

export function button(text, onClick, cls, attrs) {
  const b = make("button", text, cls, attrs);
  b.type = "button";
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

export const reducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export const wait = ms => new Promise(r => setTimeout(r, ms));

// Count a number up (or down) from what the element shows now to `to`.
const running = new WeakMap();
export function countUp(el, to, { fmt = v => String(Math.round(v)), dur = 600 } = {}) {
  const from = Number(el.dataset.value ?? to);
  el.dataset.value = String(to);
  cancelAnimationFrame(running.get(el));
  if (reducedMotion() || from === to || !Number.isFinite(from)) { el.textContent = fmt(to); return; }
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - t, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (t < 1) running.set(el, requestAnimationFrame(step));
  };
  running.set(el, requestAnimationFrame(step));
}

// A stat tile: big number plus a label. Returns { el, set(value) }.
export function statTile(label, fmt) {
  const el = make("div", "", "stat");
  const b = make("b");
  const s = make("span", label);
  el.append(b, s);
  return { el, label: s, set: (v, f = fmt) => countUp(b, v, f ? { fmt: f } : undefined) };
}

export function setPressed(btn, on) {
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.classList.toggle("on", !!on);
}

// ---- Sound: off by default (the reader can turn it on, and the choice is remembered).
// Browsers only allow audio after a gesture, so the AudioContext is created on the first
// tap, click or key press. Nothing plays, and nothing errors, before that.
let ctx = null;
let master = null;
const KEY = "nlt-sound";
const stored = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();

function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; return; }
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}
["pointerdown", "keydown", "touchstart"].forEach(ev =>
  addEventListener(ev, unlock, { capture: true, passive: true }));

export const sound = {
  on: stored === "on",
  toggle(v = !this.on) {
    this.on = v;
    try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) { /* private mode */ }
    if (v) unlock();
    return this.on;
  },
  ready() { return this.on && ctx && ctx.state === "running"; },
  tone(freq, dur = 0.08, type = "square", vol = 0.06, slide = 0) {
    if (!this.ready()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  },
  click() { this.tone(900, 0.03, "triangle", 0.035); },
  tick() { this.tone(1200, 0.05, "triangle", 0.05, 300); },
  cross() { this.tone(220, 0.12, "sawtooth", 0.04, -80); },
  stamp() {
    if (!this.ready()) return;
    const t = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = 0.35;
    src.buffer = buf;
    src.connect(g).connect(master);
    src.start(t);
    this.tone(90, 0.15, "sine", 0.2, -40);
  },
  ding() { this.tone(1320, 0.35, "sine", 0.07); setTimeout(() => this.tone(1760, 0.4, "sine", 0.05), 90); }
};

// Typewriter that writes text into el letter by letter. Resolves when done.
// `skip()` on the returned controller finishes every pending line at once.
export function typer() {
  let skipping = reducedMotion();
  return {
    skip() { skipping = true; },
    get skipped() { return skipping; },
    async type(el, text, speed = 22) {
      if (skipping) { el.textContent = text; return; }
      el.textContent = "";
      for (let i = 0; i < text.length; i++) {
        if (skipping) { el.textContent = text; return; }
        el.textContent += text[i];
        await wait(speed);
      }
    },
    async pause(ms) { if (!skipping) await wait(ms); }
  };
}

// Draw a red-pen tick or cross as an inline SVG.
export function penMark(ok) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "pen " + (ok ? "tick" : "cross"));
  svg.setAttribute("aria-hidden", "true");
  const paths = ok ? ["M4 13 L10 19 L20 5"] : ["M5 5 L19 19", "M19 5 L5 19"];
  paths.forEach((d, i) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    p.style.animationDelay = i * 0.15 + "s";
    svg.append(p);
  });
  return svg;
}

export function stamp(text, cls = "") {
  return make("div", text, "stamp " + cls);
}

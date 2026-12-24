import { sound, setPressed } from "./ui.js";
import { mountCameos } from "./characters.js";
import { mountWalker } from "./walker.js";

const sims = {
  "sim-intro": () => import("../sims/hook.js"),
  "sim-exam": () => import("../sims/exam.js"),
  "sim-examiner": () => import("../sims/examiner.js"),
  "sim-timed": () => import("../sims/timed.js"),
  "sim-class": () => import("../sims/class100.js"),
  "sim-thinker": () => import("../sims/thinker.js"),
  "sim-cost": () => import("../sims/pipeline.js"),
  "sim-fix": () => import("../sims/redesign.js"),
  "sim-wrap": () => import("../sims/wrapup.js"),
  "sim-notes": () => import("../sims/notes.js")
};

for (const el of document.querySelectorAll(".sim")) {
  const load = sims[el.id];
  if (!load) { el.textContent = "Simulation coming soon"; continue; }
  load()
    .then(m => { el.textContent = ""; el.classList.remove("loading"); m.mount(el); })
    .catch(err => { el.textContent = "Couldn't load this simulation. Try reloading the page."; console.error(err); });
}

const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Sound button: floats in the margin, on by default, remembers the choice ----
const toggle = document.getElementById("sound-toggle");
if (toggle) {
  const show = on => {
    setPressed(toggle, on);
    toggle.querySelector(".label").textContent = on ? "Sound on" : "Sound off";
    toggle.setAttribute("aria-label", on ? "Sound is on. Press to mute." : "Sound is off. Press to turn it on.");
  };
  show(sound.on);
  toggle.addEventListener("click", () => {
    const on = sound.toggle();
    show(on);
    if (on) setTimeout(() => sound.ding(), 30);
  });
}

// ---- Reading progress: a thin red-pen line along the top ----
const bar = document.getElementById("progress-bar");
if (bar) {
  let queued = false;
  const paint = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  paint();
}

// ---- Doodles draw themselves in, and pages turn in, the first time they scroll into view ----
const doodles = [...document.querySelectorAll(".doodle")];
const heads = [...document.querySelectorAll(".chapter-head")];
if ("IntersectionObserver" in window && !still) {
  doodles.forEach(d => {
    d.querySelectorAll(".ink path, .red path, .red circle, .paint").forEach(el => el.setAttribute("pathLength", "1"));
    d.classList.add("pending");
  });
  heads.forEach(h => h.classList.add("unturned"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      if (el.classList.contains("chapter-head")) { el.classList.remove("unturned"); return; }
      el.getBoundingClientRect();
      el.classList.add("drawn");
      requestAnimationFrame(() => el.classList.remove("pending"));
    });
  }, { threshold: 0.35 });
  doodles.forEach(d => io.observe(d));
  heads.forEach(h => io.observe(h));
}

// Doodles wiggle when poked. The window doodle opens onto what Ishaan imagines.
doodles.forEach(d => {
  const wiggle = () => {
    if (still) return;
    d.classList.remove("wiggle");
    void d.getBoundingClientRect();
    d.classList.add("wiggle");
  };
  d.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") wiggle(); });
  d.addEventListener("animationend", () => d.classList.remove("wiggle"));
  const btn = d.closest(".doodle-btn");
  if (btn) {
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.querySelector(".doodle-hint").textContent = on ? "what he sees out there" : "tap: where did he go?";
      wiggle();
      sound.tick();
    });
  } else {
    d.addEventListener("click", wiggle);
  }
});

// ---- The essay wanders: some phrases open a side quest ----
const wanders = [...document.querySelectorAll(".wander")];
const found = new Set();
wanders.forEach(w => {
  const note = document.getElementById(w.getAttribute("aria-controls"));
  if (!note) return;
  const tally = note.querySelector(".tally");
  w.addEventListener("click", () => {
    const open = w.getAttribute("aria-expanded") !== "true";
    w.setAttribute("aria-expanded", open ? "true" : "false");
    note.hidden = !open;
    if (!open) return;
    found.add(w.id);
    sound.tick();
    if (tally) {
      tally.textContent = found.size === wanders.length
        ? `Side quest ${found.size} of ${wanders.length}. You found them all. Ishaan would approve.`
        : `Side quest ${found.size} of ${wanders.length} found.`;
    }
    if (found.size === wanders.length) document.body.classList.add("all-quests");
  });
});

mountCameos();
mountWalker();

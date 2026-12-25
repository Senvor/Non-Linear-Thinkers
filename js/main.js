import { sound, setPressed } from "./ui.js";

const sims = {
  "sim-road": () => import("../sims/road.js"),
  "sim-intro": () => import("../sims/hook.js"),
  "sim-exam": () => import("../sims/exam.js"),
  "sim-examiner": () => import("../sims/examiner.js"),
  "sim-timed": () => import("../sims/timed.js"),
  "sim-class": () => import("../sims/class100.js"),
  "sim-mark": () => import("../sims/onemark.js"),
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

// ---- Sound button: off by default, remembers the choice ----
const toggle = document.getElementById("sound-toggle");
if (toggle) {
  const show = on => {
    setPressed(toggle, on);
    toggle.querySelector(".label").textContent = on ? "Sound on" : "Sound off";
    toggle.setAttribute("aria-label", on ? "Sound is on. Press to mute." : "Sound is off. Press to turn it on.");
  };
  show(sound.on);
  // On phones there is no margin on the cover, so the button waits until the essay starts
  const hero = document.querySelector(".hero");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => toggle.classList.toggle("on-cover", e.isIntersecting)).observe(hero);
  }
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

// ---- The window doodle: draws itself in, and opens onto what Ishaan imagines when pressed ----
const doodle = document.querySelector(".doodle");
if (doodle && "IntersectionObserver" in window && !still) {
  doodle.querySelectorAll(".ink path, .red path, .red circle").forEach(el => el.setAttribute("pathLength", "1"));
  doodle.classList.add("pending");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    doodle.classList.add("drawn");
    requestAnimationFrame(() => doodle.classList.remove("pending"));
  }, { threshold: 0.35 });
  io.observe(doodle);
}
const windowBtn = document.querySelector(".doodle-btn");
if (windowBtn) {
  windowBtn.addEventListener("click", () => {
    const on = windowBtn.getAttribute("aria-pressed") !== "true";
    windowBtn.setAttribute("aria-pressed", on ? "true" : "false");
    windowBtn.querySelector(".doodle-hint").textContent = on ? "what he sees" : "tap the window";
    sound.tick();
  });
}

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
        ? `Side quest ${found.size} of ${wanders.length}. That is all of them.`
        : `Side quest ${found.size} of ${wanders.length} found.`;
    }
    if (found.size === wanders.length) document.body.classList.add("all-quests");
  });
});

import { sound, setPressed } from "./ui.js";

const sims = {
  "sim-intro": () => import("../sims/hook.js"),
  "sim-exam": () => import("../sims/exam.js"),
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

const toggle = document.getElementById("sound-toggle");
if (toggle) {
  setPressed(toggle, false);
  toggle.addEventListener("click", () => {
    const on = sound.toggle();
    setPressed(toggle, on);
    toggle.querySelector(".label").textContent = on ? "Sound on" : "Sound off";
    if (on) sound.ding();
  });
}

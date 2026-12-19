const sims = {
  "sim-intro": () => import("../sims/hook.js"),
  "sim-exam": () => import("../sims/exam.js"),
  "sim-class": () => import("../sims/class100.js"),
  "sim-cost": () => import("../sims/pipeline.js"),
  "sim-fix": () => import("../sims/redesign.js"),
  "sim-wrap": () => import("../sims/wrapup.js")
};

for (const el of document.querySelectorAll(".sim")) {
  const load = sims[el.id];
  if (!load) { el.textContent = "Simulation coming soon"; continue; }
  load().then(m => m.mount(el)).catch(err => { el.textContent = "Couldn't load this simulation"; console.error(err); });
}

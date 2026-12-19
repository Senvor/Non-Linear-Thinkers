const sims = {
  "sim-intro": () => import("../sims/hook.js"),
};

for (const el of document.querySelectorAll(".sim")) {
  const load = sims[el.id];
  if (!load) { el.textContent = "Simulation coming soon"; continue; }
  load().then(m => m.mount(el)).catch(err => { el.textContent = "Couldn't load this simulation"; console.error(err); });
}

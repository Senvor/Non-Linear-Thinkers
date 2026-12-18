// Each section mounts its own simulation from sims/.
// Add a file like sims/exam.js that exports mount(el), then register it here.
const sims = {
  // "sim-exam": () => import("../sims/exam.js"),
};

for (const el of document.querySelectorAll(".sim")) {
  const load = sims[el.id];
  if (!load) { el.textContent = "Simulation coming soon"; continue; }
  load().then(m => m.mount(el)).catch(err => { el.textContent = "Couldn't load this simulation"; console.error(err); });
}

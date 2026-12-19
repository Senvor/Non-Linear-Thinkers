// What the reader has done so far, kept in memory only. Nothing is saved or sent.
// Each "signal" is a number from 0 (line: one step after another) to 1 (web: jumps and links).

const signals = new Map();
const runs = {};
const listeners = new Set();

function emit() { listeners.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); }

export function signal(key, value, label) {
  signals.set(key, { value: Math.max(0, Math.min(1, value)), label });
  emit();
}

export function setRun(key, value) {
  runs[key] = value;
  emit();
}

export const getRun = key => runs[key];

export function thinker() {
  const list = [...signals.values()];
  if (!list.length) return null;
  const scale = list.reduce((t, s) => t + s.value, 0) / list.length;
  return { scale, count: list.length, evidence: list.map(s => s.label) };
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

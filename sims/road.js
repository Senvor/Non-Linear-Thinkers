// The cover toy: draw any road from the question to the answer, then watch a strict key mark it.
// Marks = the share of your road that stays inside the key. That is the whole rule.
import { make, button, sound, reducedMotion } from "../js/ui.js";
import { setRun } from "../js/state.js";

const NS = "http://www.w3.org/2000/svg";
const START = { x: 0.1, y: 0.5 };   // points are fractions of the paper, so they survive a resize
const END = { x: 0.9, y: 0.5 };
const STRICT = 13;                   // half the width of the strict key, in pixels

// Walk along the road in small steps. Each step is either inside the key or outside it.
function split(points, w, h, half) {
  let inside = "", outside = "", inLen = 0, all = 0, last = null;
  for (let i = 1; i < points.length; i++) {
    const a = { x: points[i - 1].x * w, y: points[i - 1].y * h };
    const b = { x: points[i].x * w, y: points[i].y * h };
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(len / 3));
    for (let k = 0; k < n; k++) {
      const x1 = a.x + (b.x - a.x) * k / n, y1 = a.y + (b.y - a.y) * k / n;
      const x2 = a.x + (b.x - a.x) * (k + 1) / n, y2 = a.y + (b.y - a.y) * (k + 1) / n;
      const ok = Math.abs((y1 + y2) / 2 - h / 2) <= half;
      const piece = (ok === last ? "" : `M${x1.toFixed(1)} ${y1.toFixed(1)}`) + `L${x2.toFixed(1)} ${y2.toFixed(1)}`;
      if (ok) { inside += piece; inLen += len / n; } else outside += piece;
      all += len / n;
      last = ok;
    }
  }
  return { inside, outside, share: all ? inLen / all : 0 };
}

// Two ready-made roads, for anyone who would rather not draw
function readyMade(kind) {
  const pts = [];
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const swell = Math.sin(Math.PI * t);
    pts.push(kind === "straight"
      ? { x: START.x + (END.x - START.x) * t, y: 0.5 }
      : { x: START.x + (END.x - START.x) * t + 0.06 * swell * Math.sin(17 * t), y: 0.5 + 0.38 * swell * Math.sin(11 * t + 0.4) });
  }
  return pts;
}

export function mount(root) {
  root.classList.add("stack");
  let points = [START];
  let arrived = false;
  let marked = false;
  let half = STRICT;
  let timer = 0;

  const say = make("p", "", "road-say", { "aria-live": "polite" });
  const area = make("div", "", "road-area");
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<rect class="road-key"/><path class="road-in"/><path class="road-out"/><circle class="road-dot q" r="9"/><circle class="road-dot a" r="9"/>';
  const [key, inPath, outPath, qDot, aDot] = svg.children;
  const pen = make("button", "", "road-pen", { "aria-label": "Pen. Drag it to the answer, or use the arrow keys." });
  pen.type = "button";
  area.append(svg, make("span", "Question", "road-label q"), make("span", "Answer", "road-label a"), pen);
  const row = make("div", "", "row");
  const slot = make("div");
  root.append(say, area, slot, row);
  reset();

  function reset() {
    cancelAnimationFrame(timer);
    points = [START];
    arrived = false;
    marked = false;
    half = STRICT;
    slot.textContent = "";
    say.textContent = "Drag the pen from the question to the answer. Any road you like.";
    row.textContent = "";
    row.append(button("Draw a straight one for me", () => auto("straight"), "ghost"), button("Draw a wandering one", () => auto("wander"), "ghost"));
    draw();
  }

  function draw() {
    const w = area.clientWidth, h = area.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const r = split(points, w, h, marked ? half : Infinity);
    inPath.setAttribute("d", r.inside);
    outPath.setAttribute("d", r.outside);
    key.setAttribute("x", START.x * w);
    key.setAttribute("width", (END.x - START.x) * w);
    key.setAttribute("y", h / 2 - half);
    key.setAttribute("height", half * 2);
    [[qDot, START], [aDot, END]].forEach(([d, p]) => { d.setAttribute("cx", p.x * w); d.setAttribute("cy", p.y * h); });
    const tip = points[points.length - 1];
    pen.style.left = tip.x * 100 + "%";
    pen.style.top = tip.y * 100 + "%";
    pen.hidden = arrived;
    area.classList.toggle("marked", marked);
    return r.share;
  }

  function add(p) {
    if (arrived) return;
    const w = area.clientWidth, h = area.clientHeight;
    const tip = points[points.length - 1];
    const next = { x: Math.min(0.99, Math.max(0.01, p.x)), y: Math.min(0.97, Math.max(0.03, p.y)) };
    if (Math.hypot((next.x - tip.x) * w, (next.y - tip.y) * h) < 3) return;
    points.push(next);
    if (Math.hypot((next.x - END.x) * w, (next.y - END.y) * h) < 24) { points.push(END); arrive(); }
    draw();
  }

  function arrive() {
    arrived = true;
    sound.ding();
    say.textContent = "You reached the answer.";
    row.textContent = "";
    const go = button("Mark it with a strict key", mark);
    row.append(go, button("Draw again", reset, "ghost"));
    go.focus({ preventScroll: true });
  }

  function mark() {
    marked = true;
    const share = draw();
    const strict = Math.round(share * 10);
    setRun("road", { points, marks: strict });
    sound.stamp();
    const out = make("p", `${strict} / 10`, "road-score");
    const knob = make("label", "", "knob");
    const wide = make("input", "", "", { type: "range", min: STRICT, max: Math.floor(area.clientHeight / 2), value: STRICT });
    wide.addEventListener("input", () => {
      half = Number(wide.value);
      const now = Math.round(draw() * 10);
      out.textContent = `${now} / 10`;
      say.textContent = half === STRICT ? "Back to the strict key." : `${now} / 10 with a wider key. Same road, same answer.`;
    });
    knob.append(make("span", "Width of the key"), wide);
    slot.textContent = "";
    slot.append(out, knob);
    say.textContent = strict >= 9
      ? "That is the road the key expected. Draw a stranger one. It reaches the answer too."
      : `Right answer, but only ${Math.round(share * 100)}% of your road is the road the key expected. Try widening the key.`;
    row.textContent = "";
    row.append(button("Draw again", reset, "ghost"));
    slot.append(make("p", "The rest of this page is that, with real exam questions.", "small"));
  }

  function auto(kind) {
    const pts = readyMade(kind);
    points = [START];
    let i = 0;
    const step = () => {
      for (let k = 0; k < (reducedMotion() ? pts.length : 3) && i < pts.length && !arrived; k++) add(pts[i++]);
      if (!arrived && i < pts.length) timer = requestAnimationFrame(step);
    };
    step();
  }

  // Drawing: the pen keeps the pointer until it is released, and you can carry on from where you stopped
  const at = e => {
    const b = area.getBoundingClientRect();
    return { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height };
  };
  pen.addEventListener("pointerdown", e => { cancelAnimationFrame(timer); pen.setPointerCapture(e.pointerId); });
  pen.addEventListener("pointermove", e => { if (pen.hasPointerCapture(e.pointerId)) add(at(e)); });
  pen.addEventListener("pointerup", () => { if (!arrived && points.length > 1) say.textContent = "Not there yet. Pick up the pen and keep going."; });
  pen.addEventListener("keydown", e => {
    const move = { ArrowRight: [0.03, 0], ArrowLeft: [-0.03, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
    if (!move) return;
    e.preventDefault();
    const tip = points[points.length - 1];
    add({ x: tip.x + move[0], y: tip.y + move[1] });
  });
  addEventListener("resize", draw);
}

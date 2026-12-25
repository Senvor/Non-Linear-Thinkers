// The tank puzzle: drag the sun until the stick's shadow is as long as the stick.
// At that moment every shadow is as long as its object, so the tank's shadow gives its height.
import { make, sound } from "../js/ui.js";

const PX = 18;          // pixels per metre
const GROUND = 200;
const STICK = { x: 40, h: 1 };
const TANK = { x: 170, h: 8 };
const ORBIT = 185;      // how far the sun sits from the tank

export function sunScene(onSolved) {
  let solved = false;
  const box = make("div", "", "sun-scene");
  box.append(make("p", "Do what Thales did. Drag the sun until the stick's shadow is exactly as long as the stick.", "step-title"));
  const holder = make("div");
  holder.innerHTML = `<svg viewBox="0 0 440 226" role="img" aria-label="A 1 metre stick and a water tank, each casting a shadow on the ground">
    <path class="s-ground" d="M0 ${GROUND} H440"/>
    <path class="s-shadow" id="s-tank"/><path class="s-shadow" id="s-stick"/>
    <path class="s-ray" id="s-ray1"/><path class="s-ray" id="s-ray2"/>
    <path class="s-line" d="M${STICK.x} ${GROUND} V${GROUND - PX}"/>
    <path class="s-line" d="M${TANK.x - 10} ${GROUND} L${TANK.x - 7} 96 M${TANK.x + 10} ${GROUND} L${TANK.x + 7} 96 M${TANK.x - 9} 160 H${TANK.x + 9}"/>
    <path class="s-tank" d="M${TANK.x - 26} 96 V66 Q${TANK.x} 46 ${TANK.x + 26} 66 V96 Z"/>
    <text x="${STICK.x}" y="219">stick</text><text x="${TANK.x}" y="219">tank</text>
    <g class="s-sun"><circle r="30" fill="transparent"/><circle r="15"/></g></svg>`;
  const svg = holder.firstChild;
  const sun = svg.querySelector(".s-sun");
  const knob = make("label", "", "knob");
  const range = make("input", "", "", { type: "range", min: 29.7, max: 70, step: 0.5, value: 33.7 });
  knob.append(make("span", "Height of the sun"), range);
  const stickLine = make("p", "", "sun-read");
  const tankLine = make("p", "", "sun-read");
  const ratio = make("p", "", "small");
  box.append(svg, knob, stickLine, tankLine, ratio);

  function set(deg) {
    deg = Math.min(70, Math.max(29.7, deg));
    if (!solved && Math.abs(deg - 45) < 0.8) deg = 45; // snap to the moment, once
    const a = deg * Math.PI / 180;
    const cos = Math.cos(a), sin = Math.sin(a), perMetre = 1 / Math.tan(a);
    const top = GROUND - TANK.h * PX;
    const stickEnd = STICK.x + perMetre * PX;
    const tankEnd = TANK.x + TANK.h * perMetre * PX;
    sun.setAttribute("transform", `translate(${TANK.x - ORBIT * cos} ${GROUND - ORBIT * sin})`);
    svg.querySelector("#s-stick").setAttribute("d", `M${STICK.x} ${GROUND} H${stickEnd}`);
    svg.querySelector("#s-tank").setAttribute("d", `M${TANK.x} ${GROUND} H${tankEnd}`);
    svg.querySelector("#s-ray1").setAttribute("d", `M${STICK.x - 30 * cos} ${GROUND - PX - 30 * sin} L${stickEnd} ${GROUND}`);
    svg.querySelector("#s-ray2").setAttribute("d", `M${TANK.x - 60 * cos} ${top - 60 * sin} L${tankEnd} ${GROUND}`);
    stickLine.textContent = `Stick: 1 m tall, shadow ${perMetre.toFixed(1)} m`;
    tankLine.textContent = `Tank: ${solved || deg === 45 ? "8" : "?"} m tall, shadow ${(TANK.h * perMetre).toFixed(1)} m`;
    range.value = deg;
    range.setAttribute("aria-valuetext", `${stickLine.textContent}. ${tankLine.textContent}`);
        if (deg === 45 && !solved) {
      solved = true;
      sound.ding();
      box.classList.add("solved");
      ratio.textContent = "Now move the sun again. The tank's shadow is always 8 times the stick's, so any sunny moment would do.";
      onSolved();
    }
  }

  range.addEventListener("input", () => set(Number(range.value)));
  const follow = e => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    set(Math.atan2(GROUND - p.y, TANK.x - p.x) * 180 / Math.PI);
  };
  sun.addEventListener("pointerdown", e => { sun.setPointerCapture(e.pointerId); e.preventDefault(); });
  sun.addEventListener("touchstart", e => e.preventDefault(), { passive: false });   // stop the page scrolling under the finger
  sun.addEventListener("pointermove", e => { if (sun.hasPointerCapture(e.pointerId)) follow(e); });
  set(33.7);
  return box;
}

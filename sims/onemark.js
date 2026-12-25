// Section 3: a sentence with one number you can drag. The rest of the sentence follows the model.
import { make, button, sound } from "../js/ui.js";
import { PIPE_RULES as R, gateMark } from "../js/model.js";

const LATER = { prep: 64, und: 70 };   // how she studies after Class 10: the same in every version

const entrance = science => gateMark(LATER.prep + (science ? R.scienceBoost : 0), LATER.und, R.entranceKw);

export function mount(root) {
  let mark = R.streamCut - 1;
  let flipped = false;
  const num = make("span", "", "drag-num", { role: "slider", tabindex: "0", "aria-label": "Class 10 marks", "aria-valuemin": "40", "aria-valuemax": "80" });
  const rest = make("span");
  const p = make("p");
  const control = make("span", "", "mark-control");
  control.append(button("−", () => set(mark - 1), "", { "aria-label": "One mark less" }), num,
    button("+", () => set(mark + 1), "", { "aria-label": "One mark more" }));
  p.append("Try it on one student. She scores ", control, " in Class 10. ", rest);
  const after = make("p", "", "aside-note", { "aria-live": "polite" });
  root.append(p, after);

  function set(m) {
    m = Math.min(80, Math.max(40, m));
    const was = mark >= R.streamCut;
    mark = m;
    const science = mark >= R.streamCut;
    const score = entrance(science);
    num.textContent = mark;
    num.setAttribute("aria-valuenow", mark);
    rest.textContent = "";
    rest.append("So she gets ", make("b", science ? "Science" : "another stream", science ? "yes" : "no"),
      science ? ", with weekly mock tests. " : ", with no weekly mock tests. ", "Two years later she scores ", make("b", String(score)),
      ` in the entrance exam. A seat needs ${R.seatCut}, so `, make("b", score >= R.seatCut ? "she gets one." : "she doesn't get one.", score >= R.seatCut ? "yes" : "no"));
    if (was !== science) {
      flipped = true;
      science ? sound.tick() : sound.cross();
    }
    after.textContent = flipped
      ? `In this model she studies exactly the same way in both versions. One mark in Class 10 is worth ${entrance(true) - entrance(false)} marks two years later.`
      : "Drag the number, or press + once.";
  }

  let from = null;
  num.addEventListener("pointerdown", e => { from = { x: e.clientX, mark }; num.setPointerCapture(e.pointerId); });
  num.addEventListener("pointermove", e => { if (from && num.hasPointerCapture(e.pointerId)) set(from.mark + Math.round((e.clientX - from.x) / 12)); });
  num.addEventListener("pointerup", () => { from = null; });
  num.addEventListener("keydown", e => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) { e.preventDefault(); set(mark + d); }
  });
  set(mark);
}

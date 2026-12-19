import { make } from "../js/ui.js";
import { thinker, subscribe } from "../js/state.js";
import { makeStudents, rankYou, TODAY } from "../js/model.js";

const STUDENTS = makeStudents(100, 7);

export function lean(scale) {
  if (scale < 0.2) return "Mostly along the line. You like a clear road, one step after another.";
  if (scale < 0.4) return "Closer to the line, with the odd jump.";
  if (scale < 0.6) return "Right in the middle. You switch roads depending on the puzzle, which is what most people actually do.";
  if (scale < 0.8) return "Closer to the web. You often look for the shortcut, the pattern or the side door.";
  return "Way out on the web. You jump, link and wander, and you usually get there.";
}

export function mount(root) {
  root.classList.add("stack", "thinker");
  root.append(make("h3", "Where you sit, so far"));
  root.append(make("p", "This is not a personality test, and it is not a label. It is just the choices you made above, placed on a line. Most real people slide around on it.", "small"));

  const scale = make("div", "", "scale");
  const track = make("div", "", "scale-track");
  const marker = make("div", "", "scale-marker", { role: "meter", "aria-valuemin": "0", "aria-valuemax": "100", "aria-label": "Line to web" });
  track.append(marker);
  const ends = make("div", "", "scale-ends");
  ends.append(make("span", "Line: one step after another"), make("span", "Web: jumps and links"));
  scale.append(track, ends);
  const text = make("p", "", "", { "aria-live": "polite" });
  const rank = make("p", "", "you-line");
  const list = make("ul", "", "evidence");
  root.append(scale, text, rank, list);

  function draw() {
    const t = thinker();
    list.textContent = "";
    if (!t) {
      root.classList.add("empty-state");
      marker.style.left = "50%";
      marker.setAttribute("aria-valuenow", "50");
      marker.setAttribute("aria-valuetext", "No choices yet");
      text.textContent = "Play the puzzles and the exam above, and your dot will find its place.";
      rank.textContent = "";
      return;
    }
    root.classList.remove("empty-state");
    const pct = Math.round(t.scale * 100);
    marker.style.left = pct + "%";
    marker.setAttribute("aria-valuenow", String(pct));
    marker.setAttribute("aria-valuetext", `${pct} out of 100, toward ${pct >= 50 ? "web" : "line"}`);
    text.textContent = lean(t.scale);
    rank.textContent = `Under today's exam rules, someone who thinks like you, and understands a bit more than the median student, would rank #${rankYou(t.scale, STUDENTS, TODAY)} in a class of 101. Same knowledge, different road, different rank.`;
    t.evidence.forEach(e => list.append(make("li", e)));
  }
  draw();
  subscribe(draw);
}

import { make, button, penMark, stamp, sound, countUp } from "../js/ui.js";
import { signal } from "../js/state.js";

const LIMIT = 40;
const WANDER_COST = 15;

const STEPS = [
  { title: "Step 1: state the rule (1 mark)", options: [
    { text: "Height ÷ shadow is the same for both", ok: true },
    { text: "Height × shadow is the same for both", ok: false, why: "Multiplying makes a tall tank cast a short shadow. The sun disagrees." }
  ] },
  { title: "Step 2: substitute (1 mark)", options: [
    { text: "h ÷ 1.5 = 12 ÷ 1", ok: false, why: "Upside down. The tank would be 18 m and very proud of itself." },
    { text: "h ÷ 12 = 1 ÷ 1.5", ok: true }
  ] },
  { title: "Step 3: answer (1 mark)", options: [
    { text: "h = 8", ok: false, why: "Right number, no units. The key wanted \"m\". Minus one." },
    { text: "h = 8 m", ok: true },
    { text: "h = 18 m", ok: false, why: "That tank would need its own watchman." }
  ] }
];

export function mount(root) {
  root.classList.add("stack");
  root.append(make("h3", "Remember the tank?"));
  root.append(make("p", "Here it is again, as it would appear in a Class 10 paper. Notice what changed: the question now tells you the method. The insight is free. What costs marks is time, and steps written in the wrong order.", ""));
  root.append(make("p", `Q7. A 1 m stick casts a 1.5 m shadow. At the same time, the water tank casts a 12 m shadow. Using similar triangles, find the height of the tank. (3 marks, ${LIMIT} seconds)`, "quote"));

  const area = make("div");
  root.append(area);
  intro();

  function intro() {
    area.textContent = "";
    const go = button("Start the clock", run);
    area.append(go);
  }

  function run() {
    area.textContent = "";
    sound.click();
    let left = LIMIT;
    let step = 0;
    let marks = 0;
    let wandered = 0;
    let over = false;

    const top = make("div", "", "timer-row");
    const clock = make("div", "", "clock", { role: "timer", "aria-label": "Seconds left" });
    const bar = make("div", "", "bar");
    const fill = make("div", "", "fill pass");
    bar.append(fill);
    top.append(clock, bar);
    const paper = make("div", "", "paper");
    const qArea = make("div");
    const live = make("p", "", "small", { "aria-live": "polite" });
    const wander = button(`Wander: wonder why Thales waited for that exact moment (costs ${WANDER_COST} s)`, () => {
      wandered++;
      left = Math.max(0, left - WANDER_COST);
      sound.cross();
      live.textContent = `Lovely thought: at that moment the sun is at 45 degrees, so height equals shadow. ${WANDER_COST} seconds gone. The examiner cannot see curiosity.`;
      tickClock();
    }, "ghost");
    area.append(top, paper, wander, live);
    paper.append(qArea);
    showStep();
    tickClock();

    const timer = setInterval(() => { left--; tickClock(); }, 1000);

    function tickClock() {
      clock.textContent = `${Math.max(0, left)} s`;
      fill.style.width = (Math.max(0, left) / LIMIT) * 100 + "%";
      fill.className = "fill " + (left > 10 ? "pass" : "fail");
      if (left <= 0) finish(true);
    }

    function showStep() {
      qArea.textContent = "";
      if (step >= STEPS.length) { finish(false); return; }
      const s = STEPS[step];
      qArea.append(make("p", s.title, "step-title"));
      const row = make("div", "", "row");
      s.options.forEach(o => row.append(button(o.text, () => answer(o))));
      qArea.append(row);
      row.querySelector("button").focus();
    }

    function answer(o) {
      if (over) return;
      const line = make("p", "", o.ok ? "good" : "bad");
      line.append(penMark(o.ok), make("span", `${STEPS[step].title.replace(/ \(1 mark\)/, "")}: ${o.ok ? "correct." : o.why}`));
      paper.insertBefore(line, qArea);
      o.ok ? sound.tick() : sound.cross();
      if (o.ok) marks++;
      step++;
      showStep();
    }

    function finish(timeUp) {
      if (over) return;
      over = true;
      clearInterval(timer);
      qArea.textContent = "";
      wander.disabled = true;
      if (timeUp) {
        for (; step < STEPS.length; step++) {
          const line = make("p", "", "bad");
          line.append(penMark(false), make("span", `${STEPS[step].title.replace(/ \(1 mark\)/, "")}: time up. Pens down.`));
          paper.insertBefore(line, qArea);
        }
      }
      const s = stamp("");
      const n = make("b", "0");
      n.dataset.value = 0;
      s.append(n, make("span", " / 3"));
      paper.append(s);
      countUp(n, marks, { dur: 400 });
      setTimeout(() => sound.stamp(), 100);

      signal("timed", wandered ? 1 : 0, wandered ? "Tank exam: stopped to wonder, even on the clock" : "Tank exam: stayed on the one path");
      live.textContent = (timeUp ? "Time up. " : "") +
        (wandered
          ? `You wandered ${wandered} time${wandered > 1 ? "s" : ""} and lost ${wandered * WANDER_COST} seconds for it. In the hook, wandering was the only way in. Here it is a cost.`
          : "No wandering, no problem. In the hook, wandering was the only way in. Here the question hands you the method, and the clock charges for every detour.");
      if (marks < STEPS.length) {
        const model = make("div", "", "model-answer");
        model.append(make("p", "The answer the key wanted:", "answer-label"));
        STEPS.forEach(st => {
          const ok = st.options.find(o => o.ok);
          model.append(make("p", `${st.title.replace(/ \(1 mark\)/, "")}: ${ok.text}`, "answer"));
        });
        area.append(model);
      }
      area.append(button("Try again", run));
    }
  }
}

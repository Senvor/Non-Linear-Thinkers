import { makeStudents, runClass, summary, isNonLinear, TODAY } from "../js/model.js";

const STUDENTS = makeStudents(100, 7);
const KNOBS = [
  { key: "keywordShare", label: "Marks for exact keywords", min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + "%" },
  { key: "time", label: "Time per question", min: 0.4, max: 1.6, step: 0.05, fmt: v => v.toFixed(2) + "x" },
  { key: "openness", label: "Open-ended questions", min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + "%" },
  { key: "coaching", label: "Coaching hours", min: 0, max: 100, step: 5, fmt: v => v + " h" }
];
const CELL = 34;

export function mount(root) {
  root.classList.add("stack");
  const rules = { ...TODAY };
  let guessed = false;

  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };

  intro();

  function intro() {
    root.textContent = "";
    root.append(make("h3", "Class of 100"));
    root.append(make("p", "100 simulated students. Orange are non-linear thinkers, blue are linear thinkers. Both groups understand the topic equally well on average. Under today's rules, how many of the top 20 are non-linear?"));
    const row = make("div", "", "row");
    ["0-2", "3-7", "8-12", "13-20"].forEach(label => {
      const b = make("button", label);
      b.onclick = () => { guessed = true; build(label); };
      row.append(b);
    });
    root.append(row);
  }

  function build(guess) {
    root.textContent = "";
    root.append(make("h3", "Class of 100"));
    const stat = make("div", "", "stats");
    const grid = make("div", "", "grid");
    grid.style.height = CELL * 10 + "px";
    const dots = new Map();

    STUDENTS.forEach(s => {
      const d = make("div", "", "dot " + (isNonLinear(s) ? "non" : "lin"));
      d.title = `understanding ${Math.round(s.understanding * 100)}%`;
      grid.append(d);
      dots.set(s.id, d);
    });

    root.append(make("p", `You guessed ${guess}. Rank order runs left to right, top to bottom. A red ring means "labelled weak" (bottom 30%). A white centre means that student actually understands more than the class median.`, "small"));
    root.append(grid);
    root.append(stat);

    KNOBS.forEach(k => {
      const wrap = make("label", "", "knob");
      const name = make("span", k.label);
      const val = make("b");
      const input = document.createElement("input");
      input.type = "range";
      input.min = k.min; input.max = k.max; input.step = k.step;
      input.value = rules[k.key];
      input.oninput = () => { rules[k.key] = Number(input.value); update(); };
      wrap.append(name, input, val);
      wrap.val = val; wrap.input = input; wrap.knob = k;
      root.append(wrap);
    });

    const pc = make("label", "", "check");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.onchange = () => { rules.partialCredit = cb.checked; update(); };
    pc.append(cb, document.createTextNode(" Give partial credit for correct method"));
    root.append(pc);

    const flip = make("button", "Try one tweak: 30% fewer keyword marks, more open questions, a bit more time");
    flip.onclick = () => {
      rules.keywordShare = Math.max(0, TODAY.keywordShare - 0.3);
      rules.openness = Math.max(rules.openness, 0.7);
      rules.time = Math.min(1.6, rules.time + 0.25);
      syncKnobs();
      update();
    };
    const reset = make("button", "Reset to today's rules");
    reset.onclick = () => { Object.assign(rules, TODAY); cb.checked = false; syncKnobs(); update(); };
    root.append(flip, reset);

    function syncKnobs() {
      root.querySelectorAll(".knob").forEach(w => { w.input.value = rules[w.knob.key]; });
    }

    function update() {
      const rows = runClass(STUDENTS, rules);
      const sum = summary(rows);
      rows.forEach(r => {
        const d = dots.get(r.s.id);
        d.style.transform = `translate(${(r.rank % 10) * CELL}px, ${Math.floor(r.rank / 10) * CELL}px)`;
        d.classList.toggle("weak", r.weak);
        d.classList.toggle("hidden-talent", r.mislabelled);
      });
      root.querySelectorAll(".knob").forEach(w => { w.val.textContent = w.knob.fmt(rules[w.knob.key]); });
      stat.textContent = "";
      [
        ["Non-linear in the top 20", `${sum.topNonLinear} / 20`],
        ["Average marks (linear)", Math.round(sum.avgLinear)],
        ["Average marks (non-linear)", Math.round(sum.avgNonLinear)],
        ["Labelled weak but above-median understanding", sum.mislabelled]
      ].forEach(([label, v]) => {
        const c = make("div", "", "stat");
        c.append(make("b", String(v)), make("span", label));
        stat.append(c);
      });
    }
    update();
  }
}

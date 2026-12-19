import { makeStudents, makeRng, scoreStudent, clamp, median, pearson, isNonLinear } from "../js/model.js";

const STUDENTS = makeStudents(100, 7);
const BUDGET = 10;

const BLOCKS = [
  { id: "written", label: "Written exam (keywords)", cost: 1, work: 1, scale: 5, bias: 1,
    mark: (s, r, partial) => scoreStudent(s, { keywordShare: 0.8, time: 0.8, openness: 0.1, coaching: 40, partialCredit: partial }, r) },
  { id: "open", label: "Open-ended questions", cost: 2, work: 3, scale: 3, bias: 3,
    mark: (s, r, partial) => scoreStudent(s, { keywordShare: 0.2, time: 1.2, openness: 0.8, coaching: 40, partialCredit: partial }, r) },
  { id: "project", label: "Project", cost: 4, work: 4, scale: 2, bias: 3,
    mark: (s, r) => clamp(0.8 * s.understanding + 0.2 * s.speed + (r() - 0.5) * 0.12) * 100 },
  { id: "viva", label: "Viva (short talk with a teacher)", cost: 5, work: 5, scale: 1, bias: 5,
    mark: (s, r) => clamp(0.9 * s.understanding + 0.05 + (r() - 0.5) * 0.24) * 100 }
];

function marks(chosen, partial, seed) {
  const rand = makeRng(seed);
  return STUDENTS.map(s => ({ s, score: chosen.reduce((t, b) => t + b.mark(s, rand, partial), 0) / chosen.length }));
}

export function mount(root) {
  root.classList.add("stack");
  const picked = new Set(["written"]);
  let partial = false;

  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };

  root.append(make("h3", "Build your own assessment"));
  root.append(make("p", `Tick the building blocks. A teacher team can handle ${BUDGET} workload points. Every block makes marks fairer in some way, and costs something in another.`));

  const list = make("div", "", "blocks");
  BLOCKS.forEach(b => {
    const l = make("label", "", "check");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = picked.has(b.id);
    cb.onchange = () => { cb.checked ? picked.add(b.id) : picked.delete(b.id); update(); };
    l.append(cb, document.createTextNode(` ${b.label}  (cost ${b.cost}, workload ${b.work}, scale ${b.scale}, subjectivity ${b.bias})`));
    list.append(l);
  });
  const lp = make("label", "", "check");
  const pc = document.createElement("input");
  pc.type = "checkbox";
  pc.onchange = () => { partial = pc.checked; update(); };
  lp.append(pc, document.createTextNode(" Partial credit for correct method (cost 1, workload 2)"));
  list.append(lp);
  root.append(list);

  const out = make("div", "", "stats");
  root.append(out);
  const note = make("p", "", "note");
  root.append(note);
  root.append(make("p", "Scale 5 = easy to run for lakhs of students, 1 = nearly impossible. Subjectivity 5 = two examiners could disagree a lot. Numbers are model estimates, not measured data.", "small"));
  update();

  function update() {
    const chosen = BLOCKS.filter(b => picked.has(b.id));
    out.textContent = "";
    if (!chosen.length) { note.textContent = "Pick at least one block to mark the class."; return; }

    const a = marks(chosen, partial, 1);
    const b = marks(chosen, partial, 2);
    const rows = [...a].sort((x, y) => y.score - x.score);
    const med = median(STUDENTS.map(s => s.understanding));
    const weak = rows.slice(70);
    const mislabelled = weak.filter(r => r.s.understanding > med).length;
    const r = pearson(a.map(x => x.score), a.map(x => x.s.understanding));
    const drift = a.reduce((t, x, i) => t + Math.abs(x.score - b[i].score), 0) / a.length;
    const work = chosen.reduce((t, x) => t + x.work, 0) + (partial ? 2 : 0);
    const cost = chosen.reduce((t, x) => t + x.cost, 0) + (partial ? 1 : 0);

    [
      ["Marks match real understanding", Math.round(r * 100) + "%"],
      ["Non-linear in the top 20", rows.slice(0, 20).filter(x => isNonLinear(x.s)).length + " / 20"],
      ["Labelled weak, above-median understanding", mislabelled],
      ["If re-marked, marks move by about", drift.toFixed(1) + " marks"],
      ["Teacher workload", `${work} / ${BUDGET}`],
      ["Relative cost", cost]
    ].forEach(([label, v]) => {
      const c = make("div", "", "stat" + (label === "Teacher workload" && work > BUDGET ? " over" : ""));
      c.append(make("b", String(v)), make("span", label));
      out.append(c);
    });

    note.textContent = work > BUDGET
      ? "Over budget: no school system can mark this for every student. Fairness has a price, so decide what to drop."
      : drift > 4
        ? "Fairer on understanding, but two examiners would now give noticeably different marks. Subjective marking is its own kind of unfairness."
        : "Within budget. Compare this to the written-only exam: did anything get worse while the ranking got fairer?";
  }
}

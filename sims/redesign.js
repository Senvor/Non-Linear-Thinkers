import { makeStudents, makeRng, scoreStudent, clamp, median, pearson, isNonLinear, youStudent, rankOf } from "../js/model.js";
import { make, button, statTile, setPressed, sound, stamp } from "../js/ui.js";
import { draggable } from "../js/drag.js";
import { thinker, setRun, subscribe } from "../js/state.js";

const STUDENTS = makeStudents(100, 7);
const MED = median(STUDENTS.map(s => s.understanding));
export const BUDGET = 10;
export const DRIFT_GOAL = 3;

export const BLOCKS = [
  { id: "written", label: "Written exam (keywords)", work: 1, scale: 5, bias: 1,
    blurb: "Cheap, fast, consistent. Also the thing that got us here.",
    mark: (s, r, partial) => scoreStudent(s, { keywordShare: 0.8, time: 0.8, openness: 0.1, coaching: 40, partialCredit: partial }, r) },
  { id: "open", label: "Open-ended questions", work: 3, scale: 3, bias: 3,
    blurb: "Explain it your way. Slower to mark, and markers can disagree.",
    mark: (s, r, partial) => scoreStudent(s, { keywordShare: 0.2, time: 1.2, openness: 0.8, coaching: 40, partialCredit: partial }, r) },
  { id: "project", label: "Project", work: 4, scale: 2, bias: 3,
    blurb: "Build or investigate something over weeks. Shows real understanding. Lots of work to check.",
    mark: s => clamp(0.8 * s.understanding + 0.2 * s.speed) * 100, noise: 0.12 },
  { id: "viva", label: "Viva (short talk with a teacher)", work: 5, scale: 1, bias: 5,
    blurb: "Five minutes of real conversation. Very revealing. Very hard to keep fair across lakhs of students.",
    mark: s => clamp(0.9 * s.understanding + 0.05) * 100, noise: 0.24 },
  { id: "partial", label: "Partial credit for method", work: 2, scale: 4, bias: 2, modifier: true,
    blurb: "Marks for the right steps, even if the words differ. Changes how the written and open questions are marked." }
];

function markWith(chosen, partial, rand) {
  return s => chosen.reduce((t, b) => {
    if (b.noise) return t + clamp(b.mark(s) / 100 + (rand() - 0.5) * b.noise) * 100;
    return t + b.mark(s, rand, partial);
  }, 0) / chosen.length;
}

export function evaluate(ids) {
  const partial = ids.includes("partial");
  const chosen = BLOCKS.filter(b => ids.includes(b.id) && !b.modifier);
  const work = BLOCKS.filter(b => ids.includes(b.id)).reduce((t, b) => t + b.work, 0);
  if (!chosen.length) return { empty: true, work };
  const ra = makeRng(1), rb = makeRng(2);
  const fa = markWith(chosen, partial, ra), fb = markWith(chosen, partial, rb);
  const a = STUDENTS.map(s => ({ s, score: fa(s) }));
  const b = STUDENTS.map(s => fb(s));
  const rows = [...a].sort((x, y) => y.score - x.score);
  const mislabelled = rows.slice(70).filter(r => r.s.understanding > MED).length;
  const match = pearson(a.map(x => x.score), a.map(x => x.s.understanding));
  const drift = a.reduce((t, x, i) => t + Math.abs(x.score - b[i]), 0) / a.length;
  const top = rows.slice(0, 20).filter(x => isNonLinear(x.s)).length;
  const scoreYou = scale => rankOf(markWith(chosen, partial, () => 0.5)(youStudent(scale)), a.map(x => x.score));
  return { work, mislabelled, match, drift, top, scoreYou };
}

export const GOALS = [
  { id: "mis", label: "No hidden talent: nobody above the median is labelled weak", test: e => e.mislabelled === 0 },
  { id: "budget", label: `Doable: teacher workload ${BUDGET} or less`, test: e => e.work <= BUDGET },
  { id: "drift", label: `Consistent: re-marking moves marks by less than ${DRIFT_GOAL}`, test: e => e.drift < DRIFT_GOAL }
];

export function mount(root) {
  root.classList.add("stack");
  const picked = new Set(["written"]);
  const stamped = new Set();
  let touched = false;

  root.append(make("h3", "Build your own assessment"));
  root.append(make("p", "Drag blocks onto the exam paper, or tap a block to add or remove it. Some blocks make marks fairer, some are cheap to run, and the written exam is cheap and consistent but rewards keywords. Hit all three goals at once:"));

  const goalsBox = make("ul", "", "goals");
  const goalEls = {};
  GOALS.forEach(g => {
    const li = make("li", "", "goal");
    li.append(make("span", g.label));
    goalEls[g.id] = li;
    goalsBox.append(li);
  });
  root.append(goalsBox);

  const desk = make("div", "", "desk");
  const shelf = make("div", "", "shelf");
  shelf.append(make("p", "Blocks", "eyebrow"));
  const paper = make("div", "", "paper exam-paper", { "aria-live": "polite" });
  const paperHead = make("div", "", "paper-head");
  paperHead.append(make("b", "Final assessment"), make("span", "Class 10, all subjects", "small"));
  const paperList = make("ul", "", "paper-list");
  const paperStamp = make("div", "", "paper-stamp");
  paper.append(paperHead, paperList, paperStamp);
  desk.append(shelf, paper);
  root.append(desk);

  const cards = {};
  BLOCKS.forEach(b => {
    const c = button("", () => toggle(b.id), "block-card");
    c.append(make("b", b.label), make("span", b.blurb, "small"),
      make("span", `workload ${b.work} · scale ${b.scale} · subjectivity ${b.bias}`, "tiny"));
    draggable(c, { targets: () => [paper], onDrop: () => { if (!picked.has(b.id)) toggle(b.id); } });
    cards[b.id] = c;
    shelf.append(c);
  });

  const stats = make("div", "", "stats");
  const tMatch = statTile("Marks match real understanding", v => Math.round(v) + "%");
  const tTop = statTile("Non-linear in the top 20", v => Math.round(v) + " / 20");
  const tMis = statTile("Labelled weak, above-median understanding");
  const tDrift = statTile("If re-marked, marks move by about", v => v.toFixed(1));
  const tWork = statTile("Teacher workload", v => `${Math.round(v)} / ${BUDGET}`);
  stats.append(tMatch.el, tTop.el, tMis.el, tDrift.el, tWork.el);
  const you = make("p", "", "you-line");
  const note = make("p", "", "note", { "aria-live": "polite" });
  root.append(stats, you, note);
  root.append(make("p", "Scale 5 = easy to run for lakhs of students, 1 = nearly impossible. Subjectivity 5 = two examiners could disagree a lot. Numbers come from the model, not measured data.", "small"));

  let last = null;
  update();
  subscribe(youLine);

  function toggle(id) {
    picked.has(id) ? picked.delete(id) : picked.add(id);
    touched = true;
    sound.click();
    update();
  }

  function update() {
    BLOCKS.forEach(b => setPressed(cards[b.id], picked.has(b.id)));
    paperList.textContent = "";
    BLOCKS.filter(b => picked.has(b.id)).forEach(b => {
      const li = make("li");
      li.append(make("span", b.label));
      li.append(button("Remove", () => toggle(b.id), "mini", { "aria-label": `Remove ${b.label}` }));
      paperList.append(li);
    });
    if (!picked.size) paperList.append(make("li", "Empty paper. Drop a block here.", "small"));

    const e = evaluate([...picked]);
    last = e;
    tWork.set(e.work);
    tWork.el.classList.toggle("over", e.work > BUDGET);
    if (e.empty) {
      note.textContent = "Pick at least one block that actually marks something. Partial credit on its own has nothing to give credit for.";
      GOALS.forEach(g => goalEls[g.id].classList.remove("hit"));
      paperStamp.textContent = "";
      you.textContent = "";
      setRun("design", null);
      return;
    }
    tMatch.set(e.match * 100);
    tTop.set(e.top);
    tMis.set(e.mislabelled);
    tDrift.set(e.drift);

    let hits = 0;
    GOALS.forEach(g => {
      const ok = g.test(e);
      const li = goalEls[g.id];
      if (ok) hits++;
      if (ok && !li.classList.contains("hit")) {
        li.classList.add("hit");
        li.querySelector(".stamp")?.remove();
        li.append(stamp("DONE", "small-stamp"));
        if (!stamped.has(g.id)) { stamped.add(g.id); sound.stamp(); }
      } else if (!ok) {
        li.classList.remove("hit");
        li.querySelector(".stamp")?.remove();
      }
    });
    paperStamp.textContent = "";
    if (hits === GOALS.length) {
      paperStamp.append(stamp("FAIR AND DOABLE", "ok"));
      sound.ding();
      note.textContent = "All three goals. Nobody who understands is labelled weak, teachers can actually mark it, and two examiners would mostly agree. It is not free: projects and open questions need trained markers and time. But it is possible.";
    } else if (e.work > BUDGET) {
      note.textContent = "Over budget: no school system can mark this for every student. Fairness has a price, so decide what to drop.";
    } else if (e.drift >= DRIFT_GOAL) {
      note.textContent = "Fairer on understanding, but two examiners would now give noticeably different marks. Subjective marking is its own kind of unfairness. Something steadier could balance it.";
    } else if (e.mislabelled > 0) {
      note.textContent = `Consistent and cheap, but ${e.mislabelled} student${e.mislabelled > 1 ? "s" : ""} who understand${e.mislabelled > 1 ? "" : "s"} more than the median still get${e.mislabelled > 1 ? "" : "s"} called weak.`;
    } else {
      note.textContent = "Keep going.";
    }
    if (touched) setRun("design", {
      blocks: BLOCKS.filter(b => picked.has(b.id)).map(b => b.label),
      match: e.match, mislabelled: e.mislabelled, drift: e.drift, work: e.work, goals: hits
    });
    youLine();
  }

  function youLine() {
    const t = thinker();
    if (!t || !last || last.empty) { you.textContent = ""; return; }
    you.textContent = `Under this design, someone who thinks like you (and understands a bit more than the median) would rank #${last.scoreYou(t.scale)} of 101.`;
  }
}

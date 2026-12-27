import { makeStudents, runClass, summary, isNonLinear, TODAY, mean, rankYou } from "../js/model.js";
import { make, button, statTile, setPressed, sound, reducedMotion, wait } from "../js/ui.js";
import { thinker, subscribe } from "../js/state.js";

const STUDENTS = makeStudents(100, 7);
const NON = STUDENTS.filter(isNonLinear);
const AVG_NON = Math.round(mean(NON.map(s => s.understanding)) * 100);
const AVG_LIN = Math.round(mean(STUDENTS.filter(s => !isNonLinear(s)).map(s => s.understanding)) * 100);
const MED = [...STUDENTS].map(s => s.understanding).sort((a, b) => a - b)[50];
const FAIR = [...STUDENTS].sort((a, b) => b.understanding - a.understanding);
const FAIR_RANK = new Map(FAIR.map((s, i) => [s.id, i]));
const FAIR_TOP = FAIR.slice(0, 20).filter(isNonLinear).length;
// "roll number" order: a fixed shuffle so the class starts seated randomly
const SEAT = new Map([...STUDENTS].map(s => [s.id, (s.id * 37) % 100]));

const KNOBS = [
  { key: "keywordShare", label: "Marks for exact keywords", min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + "%" },
  { key: "time", label: "Time per question", min: 0.4, max: 1.6, step: 0.05, fmt: v => v.toFixed(2) + "x" },
  { key: "openness", label: "Open-ended questions", min: 0, max: 1, step: 0.05, fmt: v => Math.round(v * 100) + "%" },
  { key: "coaching", label: "Coaching hours", min: 0, max: 100, step: 5, fmt: v => v + " h" }
];
const GUESSES = [["0-2", 0, 2], ["3-5", 3, 5], ["6-8", 6, 8]];

export function mount(root) {
  root.classList.add("stack");
  const rules = { ...TODAY };
  let mode = "exam";

  root.append(make("h3", "Class of 100"));
  const intro = make("div");
  intro.append(make("p", `Here are 100 simulated students. ${NON.length} of them are non-linear thinkers (orange); the rest are linear thinkers (blue). On real understanding the two groups are close: ${AVG_NON} for non-linear and ${AVG_LIN} for linear, on average, out of 100. So if we ranked the class only by what each student really understands, ${FAIR_TOP} of the top 20 places would go to orange students.`));
  intro.append(make("p", "Under today's exam rules, how many of the top 20 are non-linear?", "step-title"));
  const row = make("div", "", "row", { role: "group", "aria-label": "Your guess" });
  GUESSES.forEach(([label]) => row.append(button(label, () => { if (guessed) return; sound.click(); start(label); })));
  intro.append(row);
  root.append(intro);
  // The class is on screen from the start, seated in roll-number order; the guess sorts it.
  let guessed = false;
  let start = () => {};
  build();

  function build() {
    const reveal = make("p", "", "reveal", { "aria-live": "polite" });
    // The key shows a real sample dot next to each rule, so the words and the picture always match
    const sample = cls => make("span", "", "dot sample " + cls, { "aria-hidden": "true" });
    const legend = make("p", "", "small");
    legend.append("Rank runs left to right, top to bottom: the top 20 are the first two rows. A red ring ", sample("lin weak"),
      " means \"labelled weak\" (bottom 30). A white ring ", sample("non hidden-talent"),
      " means that student actually understands more than the class median. Tap or click a dot for its story.");
    const grid = make("div", "", "grid", { role: "group", "aria-label": "100 students, in rank order. Use arrow keys to move between them." });
    const top20 = make("div", "", "top20", { "aria-hidden": "true" });
    top20.append(make("span", "top 20"));
    top20.hidden = true;
    grid.append(top20);
    const detail = make("p", "Pick a dot to see who it is.", "detail", { "aria-live": "polite" });
    const dots = new Map();
    let rows = [];
    let focusIdx = 0;
    let firstReveal = "";

    STUDENTS.forEach(s => {
      const d = make("button", "", "dot " + (isNonLinear(s) ? "non" : "lin"));
      d.type = "button";
      d.tabIndex = -1;
      d.addEventListener("click", () => { if (!guessed) return; focusIdx = rankIndex(s.id); select(s); });
      grid.append(d);
      dots.set(s.id, d);
    });
    grid.addEventListener("keydown", e => {
      const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10, Home: -100, End: 100 };
      if (!guessed || !(e.key in moves)) return;
      e.preventDefault();
      focusIdx = Math.max(0, Math.min(99, focusIdx + moves[e.key]));
      const s = order()[focusIdx];
      select(s);
      dots.get(s.id).focus();
    });

    const stats = make("div", "", "stats");
    const tTop = statTile("Non-linear in the top 20", v => `${Math.round(v)} / 20`);
    const tLin = statTile("Average marks (linear)");
    const tNon = statTile("Average marks (non-linear)");
    const tMis = statTile("Labelled weak but above-median understanding");
    stats.append(tTop.el, tLin.el, tNon.el, tMis.el);
    const you = make("p", "", "you-line", { "aria-live": "polite" });

    const fairRow = make("div", "", "row");
    const fairBtn = button("Rank by what they actually know", () => setMode(mode === "fair" ? "exam" : "fair"));
    fairBtn.setAttribute("aria-pressed", "false");
    fairRow.append(fairBtn);

    root.append(grid);

    const knobBox = make("div", "", "knobs");
    knobBox.append(make("p", "Now change the rules and watch the class reshuffle. One knob on its own barely moves the top 20, so try two or three:", "step-title"));
    KNOBS.forEach(k => {
      const wrap = make("label", "", "knob");
      const val = make("b");
      const input = make("input");
      input.type = "range";
      input.min = k.min; input.max = k.max; input.step = k.step;
      input.value = rules[k.key];
      input.addEventListener("input", () => { rules[k.key] = Number(input.value); if (mode === "fair") setMode("exam", true); else update(); });
      wrap.append(make("span", k.label), input, val);
      wrap.val = val; wrap.input = input; wrap.knob = k;
      knobBox.append(wrap);
    });
    const pc = make("label", "", "check");
    const cb = make("input");
    cb.type = "checkbox";
    cb.addEventListener("change", () => { rules.partialCredit = cb.checked; if (mode === "fair") setMode("exam", true); else update(); });
    pc.append(cb, document.createTextNode(" Give partial credit for correct method"));
    knobBox.append(pc);
    const btns = make("div", "", "row");
    btns.append(
      button("Try one tweak: fewer keyword marks, more open questions, a bit more time", () => {
        rules.keywordShare = Math.max(0, TODAY.keywordShare - 0.3);
        rules.openness = Math.max(rules.openness, 0.7);
        rules.time = Math.min(1.6, rules.time + 0.25);
        syncKnobs(); setMode("exam", true);
      }),
      button("Reset to today's rules", () => { Object.assign(rules, TODAY); cb.checked = false; syncKnobs(); setMode("exam", true); })
    );
    knobBox.append(btns);

    const order = () => (mode === "fair" ? FAIR : rows.map(r => r.s));
    const rankIndex = id => order().findIndex(s => s.id === id);

    function syncKnobs() { knobBox.querySelectorAll(".knob").forEach(w => { w.input.value = rules[w.knob.key]; }); }

    function place(rankOf, stagger) {
      const rm = reducedMotion();
      STUDENTS.forEach(s => {
        const i = rankOf(s);
        const d = dots.get(s.id);
        d.style.left = (i % 10) * 10 + "%";
        d.style.top = Math.floor(i / 10) * 10 + "%";
        d.style.transitionDelay = stagger && !rm ? Math.floor(i / 10) * 70 + (i % 10) * 8 + "ms" : "0ms";
      });
    }

    function select(s) {
      dots.forEach(d => { d.tabIndex = -1; d.classList.remove("sel"); });
      const d = dots.get(s.id);
      d.tabIndex = 0;
      d.classList.add("sel");
      const exam = rows.findIndex(r => r.s.id === s.id);
      const better = STUDENTS.filter(o => o.understanding < s.understanding).length;
      const r = rows[exam];
      detail.textContent = `${isNonLinear(s) ? "Non-linear" : "Linear"} thinker. Exam rank #${exam + 1}, marks ${Math.round(r.score)}. ` +
        `By what they really know: #${FAIR_RANK.get(s.id) + 1} (understands more than ${better} classmates).` +
        (r.weak ? (r.mislabelled ? " Labelled weak, but isn't." : " Labelled weak.") : "");
      sound.click();
    }

    function setMode(m, quiet) {
      mode = m;
      setPressed(fairBtn, m === "fair");
      fairBtn.textContent = m === "fair" ? "Back to exam marks" : "Rank by what they actually know";
      if (!quiet) sound.click();
      update(true);
    }

    function update(stagger = false) {
      rows = runClass(STUDENTS, rules);
      const sum = summary(rows);
      const examRank = new Map(rows.map(r => [r.s.id, r.rank]));
      place(s => (mode === "fair" ? FAIR_RANK.get(s.id) : examRank.get(s.id)), stagger);
      rows.forEach(r => {
        const d = dots.get(r.s.id);
        d.classList.toggle("weak", mode === "exam" && r.weak);
        d.classList.toggle("hidden-talent", r.s.understanding > MED);
        d.setAttribute("aria-label", `${isNonLinear(r.s) ? "Non-linear" : "Linear"} student, exam rank ${r.rank + 1}, understanding ${Math.round(r.s.understanding * 100)}`);
      });
      knobBox.querySelectorAll(".knob").forEach(w => { w.val.textContent = w.knob.fmt(rules[w.knob.key]); });
      grid.classList.toggle("fair", mode === "fair");
      if (mode === "fair") {
        tTop.set(FAIR_TOP);
        tTop.label.textContent = "Non-linear in the top 20, ranked by real understanding";
        reveal.textContent = `Ranked by what they actually know: ${FAIR_TOP} of the top 20 are non-linear. Under the exam you just set, it is ${sum.topNonLinear}. Press "Back to exam marks" and watch them fall.`;
      } else {
        tTop.set(sum.topNonLinear);
        tTop.label.textContent = "Non-linear in the top 20";
        if (firstReveal) {
          const today = Object.keys(TODAY).every(k => rules[k] === TODAY[k]);
          reveal.textContent = today
            ? firstReveal
            : `Under your rules, ${sum.topNonLinear} of the top 20 are non-linear. Under today's rules it was ${first.topNonLinear}, and ranked by what they actually know it would be ${FAIR_TOP}.`;
        }
      }
      tLin.set(sum.avgLinear);
      tNon.set(sum.avgNonLinear);
      tMis.set(sum.mislabelled);
      youLine();
    }

    function youLine() {
      const t = thinker();
      you.textContent = t
        ? `Someone who thinks like you (from your choices so far), and understands a bit more than the median student, would rank #${rankYou(t.scale, STUDENTS, rules)} of 101 under these rules.`
        : "";
    }

    // The reveal: students start in roll-number order, then the exam sorts them.
    place(s => SEAT.get(s.id), false);
    rows = runClass(STUDENTS, rules);
    const first = summary(rows);
    tTop.set(0); tLin.set(0); tNon.set(0); tMis.set(0);

    start = guess => {
      guessed = true;
      intro.remove();
      top20.hidden = false;
      grid.before(reveal, legend);
      grid.after(detail, stats, you, fairRow, knobBox);
      reveal.textContent = `You guessed ${guess}. Marking...`;

      (async () => {
        await wait(reducedMotion() ? 0 : 700);
        update(true);
        sound.stamp();
        const [lo, hi] = GUESSES.find(g => g[0] === guess).slice(1);
        const n = first.topNonLinear;
        const hit = n >= lo && n <= hi;
        reveal.textContent = [`You guessed ${guess}. The answer is ${n}.`, n === 0 ? "Not one." : "", hit ? "Good instinct." : "",
          `Ranked by what they actually know, ${FAIR_TOP} of the top 20 would be orange. The exam turned ${FAIR_TOP} into ${n}.`].filter(Boolean).join(" ");
        reveal.classList.add("big");
        firstReveal = reveal.textContent;
      })();
    };

    subscribe(youLine);
  }
}

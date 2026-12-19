import { PIPE_RULES, gateMark, runPipeline, clamp } from "../js/model.js";
import { make, button, sound, stamp, countUp, wait, reducedMotion } from "../js/ui.js";
import { signal, setRun, thinker } from "../js/state.js";
import { face } from "../js/faces.js";

// prep = practice at the expected answers, und = real understanding (0-100).
// kw / cur multiply how much this student gets out of drilling / exploring.
export const PLAYERS = {
  Meera: { start: { prep: 40, und: 55 }, kw: 0.8, cur: 1.3,
    blurb: "Meera takes things apart to see how they work. Lists of keywords slide off her brain like water off a duck." },
  Aarav: { start: { prep: 50, und: 45 }, kw: 1.2, cur: 0.8,
    blurb: "Aarav remembers lists easily and likes knowing exactly what the teacher wants. Not a bad way to be." }
};

export const YEARS = [
  { year: "Class 9", text: "Your physics teacher hands out a list of 40 keywords. \"Learn these. These are the marks.\" Meanwhile, you have half-built a solar car out of a broken toy and a calculator's solar cell.",
    options: [
      { label: "Learn the list", prep: 15, und: 2, web: 0, says: "You can now recite 40 keywords at speed. The car sits in a drawer." },
      { label: "Finish the car", prep: 0, und: 12, web: 1, says: "The car crosses the whole verandah. You now really get what a circuit is. The list remains unlearnt." },
      { label: "A bit of both", prep: 8, und: 6, web: 0.5, says: "Half a list, half a car. Both sort of work." }
    ] },
  { year: "Class 10", text: "Board exams. The guide book has model answers that match the marking scheme word for word. Everyone says: just learn those.",
    options: [
      { label: "Learn the model answers", prep: 15, und: 0, web: 0, says: "You write the guide book's sentences, in the guide book's order." },
      { label: "Write it in your own words", prep: 3, und: 8, web: 1, says: "Your answers are clear and correct. Some of them use words the key has never heard of." }
    ],
    gate: "boards" },
  { year: "Class 11", textSci: "Science stream. Everyone in your section has joined a coaching centre: six hours a day, on top of school. The section also runs weekly mock tests.",
    textOther: "Not the Science stream. Your friends there have joined coaching for the engineering entrance. You will sit a general university entrance instead, which is also a fast multiple-choice test.",
    options: [
      { label: "Join coaching", prep: 18, und: 2, web: 0, says: "You learn 200 question types and the tricks for each. Sleep is a rumour." },
      { label: "Keep evenings for the library and your projects", prep: 2, und: 12, web: 1, says: "You read about why bridges stand up and build one from ice-cream sticks. It holds a brick." }
    ] },
  { year: "Class 12", text: "Mock tests every Sunday. You notice the questions follow patterns, and honestly the patterns are more interesting than the answers.",
    options: [
      { label: "Drill past papers until the patterns are automatic", prep: 15, und: 1, web: 0, says: "You can now solve a question before you finish reading it. You could not say why it works." },
      { label: "Chase why the patterns exist", prep: 3, und: 10, web: 1, says: "You find out why. It is beautiful. It is not on the test." }
    ],
    gate: "entrance" }
];

// Apply a list of option indexes for a player. Returns the full run.
export function playRun(name, picks, rules = PIPE_RULES) {
  const P = PLAYERS[name];
  let prep = P.start.prep, und = P.start.und;
  const steps = [];
  let state = null;
  picks.forEach((k, y) => {
    const o = YEARS[y].options[k];
    prep = clamp(prep + o.prep * P.kw, 0, 100);
    und = clamp(und + o.und * P.cur, 0, 100);
    steps.push({ prep, und, school: gateMark(prep, und, rules.boardsKw) });
    if (y === 1) state = { prepB: prep, undB: und };
  });
  if (picks.length < 4) return { steps };
  const p = { ...state, prepE: prep, undE: und };
  return { steps, p, ...runPipeline(p, rules) };
}

// The four classmates for "what if the rules changed".
const CLASS = [
  { name: "Aarav", note: "memorises well, understands the basics", p: { prepB: 70, undB: 50, prepE: 82, undE: 52 } },
  { name: "Meera", note: "connects ideas, writes in her own words", p: { prepB: 42, undB: 85, prepE: 54, undE: 88 } },
  { name: "Kabir", note: "solves problems sideways, average recall", p: { prepB: 45, undB: 62, prepE: 57, undE: 64 } },
  { name: "Isha", note: "strong at both, steady worker", p: { prepB: 68, undB: 78, prepE: 80, undE: 80 } }
];

export function mount(root) {
  root.classList.add("stack");
  const done = {};
  let refreshWhatIf = () => {};
  const live = make("p", "", "sr-only", { "aria-live": "polite" });
  const game = make("div", "", "game");
  const title = make("h3", "Be Meera");
  root.append(title, live, game);
  const whatIf = make("details", "", "what-if");
  root.append(whatIf);
  start("Meera");
  buildWhatIf();

  function start(name, focus = false) {
    const P = PLAYERS[name];
    const picks = [];
    let prep = P.start.prep, und = P.start.und;
    game.textContent = "";
    title.textContent = `Be ${name}`;
    const intro = make("div", "", "player");
    intro.append(face(name), make("p", `You are ${name}. ${P.blurb} Four school years, four choices. Everyone can see your marks. Your real understanding stays hidden, the way it does in real life.`));
    const meters = make("div", "", "meters");
    const mMarks = meter("Marks (what the school sees)");
    const mUnd = meter("Real understanding");
    mUnd.val.textContent = "?";
    mUnd.fill.classList.add("hidden-fill");
    meters.append(mMarks.el, mUnd.el);
    const timeline = make("ol", "", "timeline");
    const scene = make("div", "", "scene");
    game.append(intro);
    const t = thinker();
    if (t && name === "Meera") {
      game.append(make("p", t.scale >= 0.5
        ? "From your choices so far, you sit nearer the web end of the line. Meera may feel familiar."
        : "From your choices so far, you sit nearer the line end. Playing Meera means trying the other road for a while.", "small"));
    }
    game.append(meters, timeline, scene);
    mMarks.set(gateMark(prep, und, PIPE_RULES.boardsKw));
    const h = make("h4");
    if (focus) { intro.tabIndex = -1; intro.focus(); }
    let science = null;
    showYear(0);

    function meter(label) {
      const el = make("div", "", "meter");
      const top = make("div", "", "meter-top");
      const val = make("b", "");
      top.append(make("span", label), val);
      const bar = make("div", "", "bar");
      const fill = make("div", "", "fill");
      bar.append(fill);
      el.append(top, bar);
      return { el, val, fill, set(v) { countUp(val, Math.round(v)); fill.style.width = v + "%"; } };
    }

    function showYear(y) {
      const Y = YEARS[y];
      scene.textContent = "";
      scene.append(h);
      h.textContent = Y.year;
      const text = Y.text || (science ? Y.textSci : Y.textOther);
      scene.append(make("p", text));
      const row = make("div", "", "row choices");
      Y.options.forEach((o, k) => row.append(button(o.label, () => choose(y, k))));
      scene.append(row);
      if (y > 0) row.querySelector("button").focus();
    }

    async function choose(y, k) {
      const o = YEARS[y].options[k];
      picks.push(k);
      sound.click();
      prep = clamp(prep + o.prep * P.kw, 0, 100);
      und = clamp(und + o.und * P.cur, 0, 100);
      if (name === "Meera") signal("meera" + y, o.web, `Be Meera, ${YEARS[y].year}: ${o.label.toLowerCase()}`);
      const school = gateMark(prep, und, PIPE_RULES.boardsKw);
      mMarks.set(school);
      const li = make("li");
      li.append(make("b", YEARS[y].year + ": "), make("span", o.label + ". "), make("span", o.says, "small"));
      timeline.append(li);
      scene.querySelectorAll(".choices button").forEach(b => { b.disabled = true; });
      live.textContent = `${o.says} Marks now ${Math.round(school)}.`;

      if (YEARS[y].gate === "boards") {
        const res = gateMark(prep, und, PIPE_RULES.boardsKw);
        science = res >= PIPE_RULES.streamCut;
        await wait(reducedMotion() ? 0 : 300);
        const g = make("div", "", "gate");
        g.append(make("p", `Gate 1, Class 10 boards: ${Math.round(res)} marks. Science needs ${PIPE_RULES.streamCut}.`));
        g.append(stamp(science ? "SCIENCE" : "OTHER STREAM", science ? "ok" : "no"));
        scene.append(g);
        sound.stamp();
        live.textContent += ` Boards: ${Math.round(res)}. ${science ? "Science stream." : "Not enough for Science."}`;
      }
      if (y === YEARS.length - 1) { await finish(); return; }
      const next = button(`On to ${YEARS[y + 1].year}`, () => showYear(y + 1));
      scene.append(next);
      next.focus();
    }

    async function finish() {
      const run = playRun(name, picks);
      done[name] = { picks, ...run };
      setRun(name.toLowerCase(), done[name]);
      await wait(reducedMotion() ? 0 : 300);
      const g = make("div", "", "gate");
      g.append(make("p", `Gate 2, the entrance exam: ${Math.round(run.entrance)} marks. A seat needs ${PIPE_RULES.seatCut}. ${run.science ? "(Science mock tests added a few marks.)" : ""}`));
      g.append(stamp(run.seat ? "SEAT WON" : "NO SEAT", run.seat ? "ok" : "no"));
      scene.append(g);
      sound.stamp();

      const end = make("div", "", "ending");
      end.append(make("h4", "The reveal"));
      const pair = make("div", "", "stats");
      const a = make("div", "", "stat"); const aB = make("b", "0"); aB.dataset.value = 0; a.append(aB, make("span", "Real understanding"));
      const b = make("div", "", "stat"); const bB = make("b", "0"); bB.dataset.value = 0; b.append(bB, make("span", "Entrance marks"));
      pair.append(a, b);
      end.append(pair);
      const gap = Math.round(run.p.undE - run.entrance);
      const msg = gap > 15
        ? `A gap of ${gap} points. All that understanding is real. It just was not on the test, and the system only ever saw the second number.`
        : gap < -15
          ? `Your marks are ${-gap} points ahead of your understanding. The system is delighted. You, a bit less sure.`
          : `Marks and understanding roughly agree, which is what an exam is supposed to do.`;
      end.append(make("p", msg));
      const other = name === "Meera" ? "Aarav" : "Meera";
      if (done.Meera && done.Aarav) end.append(compare());
      const row = make("div", "", "row");
      row.append(button(done[other] ? `Play ${other} again` : `Replay as ${other}`, () => start(other, true)));
      row.append(button(`Play ${name} again`, () => start(name, true)));
      end.append(row);
      scene.append(end);
      countUp(aB, Math.round(run.p.undE));
      countUp(bB, Math.round(run.entrance));
      mUnd.fill.classList.remove("hidden-fill");
      mUnd.set(run.p.undE);
      mMarks.set(run.entrance);
      sound.ding();
      live.textContent = `Real understanding ${Math.round(run.p.undE)}. Entrance marks ${Math.round(run.entrance)}. ${run.seat ? "Seat won." : "No seat."} ${msg}`;
      row.querySelector("button").focus();
      refreshWhatIf();
    }
  }

  function compare() {
    const t = make("table", "", "compare");
    const head = make("tr");
    ["", "Meera", "Aarav"].forEach(x => head.append(make("th", x)));
    t.append(head);
    const rows = [
      ["Stream", r => (r.science ? "Science" : "Other")],
      ["Real understanding", r => Math.round(r.p.undE)],
      ["Entrance marks", r => Math.round(r.entrance)],
      ["Seat", r => (r.seat ? "Yes" : "No")]
    ];
    rows.forEach(([label, f]) => {
      const tr = make("tr");
      tr.append(make("th", label), make("td", String(f(done.Meera))), make("td", String(f(done.Aarav))));
      t.append(tr);
    });
    const wrap = make("div");
    wrap.append(make("p", "Your two runs side by side. Same school, same choices on offer, different brains:", "small"), t);
    return wrap;
  }

  // ---- What if the rules changed? ----
  function buildWhatIf() {
    const st = { ...PIPE_RULES };
    whatIf.append(make("summary", "What if the rules changed? (optional)"));
    whatIf.append(make("p", "Four classmates, plus any runs you just played, go through the same two gates. Change the rules and see who gets through. The good ending is possible. It needs more than one gate fixed.", "small"));
    const knobs = [
      ["Class 10: marks for exact keywords", "boardsKw", 0, 1, 0.05, v => Math.round(v * 100) + "%"],
      ["Science stream cutoff", "streamCut", 40, 75, 1, v => v + " marks"],
      ["Entrance: marks for speed and keywords", "entranceKw", 0, 1, 0.05, v => Math.round(v * 100) + "%"]
    ];
    knobs.forEach(([label, key, min, max, step, fmt]) => {
      const wrap = make("label", "", "knob");
      const val = make("b", fmt(st[key]));
      const input = make("input");
      input.type = "range";
      input.min = min; input.max = max; input.step = step; input.value = st[key];
      input.addEventListener("input", () => { st[key] = Number(input.value); val.textContent = fmt(st[key]); draw(); });
      wrap.append(make("span", label), input, val);
      whatIf.append(wrap);
    });
    const table = make("div", "", "pipe");
    const msg = make("p", "", "note", { "aria-live": "polite" });
    whatIf.append(table, msg);

    function bar(value, cls) {
      const wrap = make("div", "", "bar");
      const fill = make("div", "", "fill " + cls);
      fill.style.width = Math.round(value) + "%";
      wrap.append(fill);
      return wrap;
    }

    function draw() {
      table.textContent = "";
      const people = [...CLASS];
      if (done.Meera) people.push({ name: "Your Meera", face: "Meera", note: "the run you just played", p: done.Meera.p, you: true });
      if (done.Aarav) people.push({ name: "Your Aarav", face: "Aarav", note: "the run you just played", p: done.Aarav.p, you: true });
      let lost = null;
      let allGood = true;
      people.forEach(person => {
        const r = runPipeline(person.p, st);
        if (!r.seat && person.p.undE >= 75) {
          allGood = false;
          if (!lost || person.p.undE > lost.person.p.undE) lost = { person, r };
        }
        const row = make("div", "", "person" + (person.you ? " yours" : ""));
        row.append(face(person.face || person.name, "small"), make("div", person.name, "who"), make("small", person.note));
        row.append(make("span", `Real understanding: ${Math.round(person.p.undE)}`, "tiny"), bar(person.p.undE, "truth"));
        row.append(make("span", `Gate 1, boards: ${Math.round(r.boards)} → ${r.science ? "Science" : "Other stream"}`, "tiny"), bar(r.boards, r.science ? "pass" : "fail"));
        row.append(make("span", `Gate 2, entrance: ${Math.round(r.entrance)} → ${r.seat ? "Seat won" : "No seat"}`, "tiny"), bar(r.entrance, r.seat ? "pass" : "fail"));
        table.append(row);
      });
      if (allGood) {
        msg.textContent = "Everyone who really understands (75 or more) now gets a seat. Notice what it took: both gates had to stop rewarding only the exact words.";
      } else if (!lost.r.science) {
        msg.textContent = `${lost.person.name} understands more than almost anyone here, yet misses the seat. A few marks at boards cost the stream, the stream cost the mock tests, and those cost the seat.`;
      } else {
        msg.textContent = `${lost.person.name} cleared the stream gate, but the entrance exam is still mostly speed and keywords. Fix one gate and the next one can filter out the same thinker.`;
      }
    }
    draw();
    refreshWhatIf = draw;
  }
}

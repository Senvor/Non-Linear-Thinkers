import { make, button, setPressed, penMark, stamp, sound, countUp } from "../js/ui.js";
import { signal } from "../js/state.js";

const QUESTION = "Why do we see a rainbow after rain? (3 marks)";

const RUBRIC = [
  { rule: "Mentions refraction", exact: ["refraction", "refracted", "refracts"],
    ideas: ["bends", "bend", "bent", "bending"] },
  { rule: "Mentions dispersion", exact: ["dispersion", "dispersed", "disperses"],
    ideas: ["splits", "split", "different amount", "each colour", "each color", "prism", "spreads"] },
  { rule: "Mentions total internal reflection", exact: ["total internal reflection", "internal reflection"],
    ideas: ["back of the drop", "bounces", "reflects off", "reflected", "reflects"] }
];

const ANSWERS = {
  memorised: "A rainbow is formed by refraction, dispersion and total internal reflection of sunlight by water droplets.",
  creative: "Each raindrop works like a tiny prism. Sunlight bends as it enters the drop, and since every colour bends by a different amount, white light splits into a rainbow. The light bounces off the back of the drop and bends again on the way out. You see each colour from one angle only, so the colours line up in an arc, with the sun behind you."
};

const NEGATORS = new Set(["no", "not", "never", "without", "nothing", "none", "isn't", "isnt", "doesn't", "doesnt",
  "don't", "dont", "didn't", "didnt", "wasn't", "wasnt", "aren't", "arent", "cannot", "can't", "cant", "neither", "nor"]);

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Find a phrase in the text, skipping any hit that comes right after a negation
// ("no refraction", "it does not bend"). Returns { word } or { negated } or null.
export function findPhrase(text, list) {
  const t = text.toLowerCase().replace(/[’]/g, "'");
  let negated = null;
  for (const w of list) {
    const re = new RegExp("\\b" + esc(w), "g");
    let m;
    while ((m = re.exec(t))) {
      // the three words before the hit, stopping at a full stop, comma or semicolon
      const head = t.slice(0, m.index);
      const cut = Math.max(head.lastIndexOf("."), head.lastIndexOf(","), head.lastIndexOf(";"));
      const scope = head.slice(cut + 1).split(/[^a-z']+/).filter(Boolean).slice(-3);
      if (scope.some(x => NEGATORS.has(x))) { negated = negated || w; continue; }
      return { word: w };
    }
  }
  return negated ? { negated } : null;
}

export function earns(line, text, mode) {
  const exact = findPhrase(text, line.exact);
  if (exact?.word) return { ok: true, why: `found the key word "${exact.word}".` };
  const idea = findPhrase(text, line.ideas);
  if (mode === "ideas" && idea?.word) return { ok: true, why: `the idea is there ("${idea.word}"). Accepted.` };
  if (exact?.negated) return { ok: false, why: `you wrote "${exact.negated}", but right after a "no" or "not". Nice try.` };
  if (idea?.word) return { ok: false, why: `the key wanted "${line.exact[0]}". You said "${idea.word}". Nice science, no marks.` };
  return { ok: false, why: `nothing about this yet (the key wants "${line.exact[0]}").` };
}

export function mount(root) {
  root.classList.add("stack");
  const state = { answer: "creative", mode: "strict", custom: "", guess: null };

  root.append(make("h3", "The Exam Room"));
  root.append(make("p", QUESTION, "quote"));

  const guessBox = make("div");
  guessBox.append(make("p", "Two students answered. Both are scientifically correct."));
  [["Answer A, memorised from the guide", ANSWERS.memorised], ["Answer B, the creative one", ANSWERS.creative]].forEach(([label, text]) => {
    guessBox.append(make("p", label, "answer-label"));
    guessBox.append(make("p", text, "quote"));
  });
  guessBox.append(make("p", "Guess first: how many marks will Answer B get under a strict key?"));
  const gRow = make("div", "", "row", { role: "group", "aria-label": "Your guess" });
  [0, 1, 2, 3].forEach(n => gRow.append(button(`${n} / 3`, () => { state.guess = n; sound.click(); start(); })));
  guessBox.append(gRow);
  root.append(guessBox);

  const body = make("div");
  body.hidden = true;
  root.append(body);

  body.append(make("p", "Pick an answer to mark:"));
  const pick = make("div", "", "row", { role: "group", "aria-label": "Answer to mark" });
  const pickBtns = {};
  [["memorised", "The memorised answer"], ["creative", "The creative answer"], ["custom", "Write my own"]].forEach(([id, label]) => {
    pickBtns[id] = button(label, () => { state.answer = id; sound.click(); refresh(true); });
    pick.append(pickBtns[id]);
  });
  body.append(pick);

  const quote = make("p", "", "quote");
  const ta = make("textarea", "", "", { "aria-label": "Your rainbow answer" });
  ta.placeholder = "Explain the rainbow in your own words...";
  ta.addEventListener("input", () => {
    state.custom = ta.value;
    if (ta.value.trim().length >= 25) signal("exam", 1, "Rainbow: wrote your own answer");
    refresh(false);
  });
  body.append(quote, ta);

  body.append(make("p", "How does the examiner mark?"));
  const modes = make("div", "", "row", { role: "group", "aria-label": "Marking rule" });
  const modeBtns = {};
  [["strict", "Strict key (exact words)"], ["ideas", "Accept the idea"]].forEach(([id, label]) => {
    modeBtns[id] = button(label, () => { state.mode = id; sound.click(); refresh(true); });
    modes.append(modeBtns[id]);
  });
  body.append(modes);

  const paper = make("div", "", "paper");
  const lines = make("div", "", "marks", { "aria-live": "polite" });
  const totalBox = make("div", "", "total-box");
  paper.append(lines, totalBox);
  const note = make("p", "", "note");
  note.hidden = true;
  body.append(paper, note);

  let lastTotal = null;

  function start() {
    guessBox.hidden = true;
    body.hidden = false;
    refresh(true);
    pickBtns.creative.focus();
  }

  function refresh(animate) {
    Object.entries(pickBtns).forEach(([id, b]) => setPressed(b, state.answer === id));
    Object.entries(modeBtns).forEach(([id, b]) => setPressed(b, state.mode === id));
    const custom = state.answer === "custom";
    quote.hidden = custom;
    ta.hidden = !custom;
    if (!custom) quote.textContent = ANSWERS[state.answer];
    const text = custom ? state.custom : ANSWERS[state.answer];

    lines.textContent = "";
    let total = 0;
    RUBRIC.forEach((line, i) => {
      const r = earns(line, text, state.mode);
      if (r.ok) total++;
      const p = make("p", "", r.ok ? "good" : "bad");
      const mark = penMark(r.ok);
      if (!animate) mark.classList.add("still");
      else mark.style.animationDelay = i * 0.25 + "s";
      p.append(mark, make("span", `${line.rule}: ${r.why}`));
      lines.append(p);
      if (animate) setTimeout(() => (r.ok ? sound.tick() : sound.cross()), i * 250);
    });

    if (animate || total !== lastTotal) {
      totalBox.textContent = "";
      const s = stamp("", animate ? "" : "still");
      const n = make("b");
      s.append(n, make("span", " / 3"));
      totalBox.append(s);
      n.dataset.value = lastTotal ?? 0;
      countUp(n, total, { dur: 500 });
      if (animate) setTimeout(() => sound.stamp(), RUBRIC.length * 250);
    }
    lastTotal = total;

    note.hidden = true;
    if (state.answer === "creative" && state.mode === "strict") {
      note.hidden = false;
      note.textContent = `You guessed ${state.guess}. It got ${total}. The answer is correct science, but every lost mark came from one rule: the key rewards the words, not the idea. Now try "Accept the idea".`;
    } else if (state.answer === "creative" && state.mode === "ideas") {
      note.hidden = false;
      note.textContent = "Same answer, full marks. Nothing about the student changed, only the rule. Real keys vary, and examiners marking hundreds of scripts are under pressure to stay strict. This is a model of that pressure, not a claim about every board.";
    } else if (state.answer === "memorised") {
      note.hidden = false;
      note.textContent = "One sentence, three key words, full marks. It does not say why any of it happens. The key does not mind.";
    } else if (custom && !text.trim()) {
      note.hidden = false;
      note.textContent = "Write a sentence or two. Try saying it with and without the textbook words, or try \"there is no refraction\" and see if the examiner falls for it.";
    }
  }
}

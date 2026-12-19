import { make, button, typer, sound, wait, reducedMotion } from "../js/ui.js";
import { draggable } from "../js/drag.js";
import { signal } from "../js/state.js";

const PUZZLES = [
  {
    question: "What is 1 + 2 + 3 + ... + 20?",
    answer: "210",
    paths: [
      { id: "linear", label: "Add them one by one",
        steps: ["1 + 2 = 3", "3 + 3 = 6", "6 + 4 = 10", "...keep going...", "190 + 20 = 210"] },
      { id: "jump", label: "Spot the pattern",
        steps: ["Pair the ends: 1 + 20 = 21", "2 + 19 = 21 too!", "That makes 10 pairs", "10 × 21 = 210"] }
    ]
  },
  {
    question: "What is 48 × 5?",
    answer: "240",
    paths: [
      { id: "linear", label: "Split it up",
        steps: ["40 × 5 = 200", "8 × 5 = 40", "200 + 40 = 240"] },
      { id: "jump", label: "Use a shortcut",
        steps: ["× 5 is the same as × 10, then ÷ 2", "48 × 10 = 480", "480 ÷ 2 = 240"] }
    ]
  },
  {
    question: "5 friends each shake hands with every other friend once. How many handshakes?",
    answer: "10",
    paths: [
      { id: "linear", label: "List every pair",
        steps: ["A meets B, C, D, E → 4", "B meets C, D, E → 3", "C meets D, E → 2", "D meets E → 1", "4 + 3 + 2 + 1 = 10"] },
      { id: "jump", label: "Count and halve",
        steps: ["Each person shakes 4 hands", "5 × 4 = 20", "Each handshake got counted twice", "20 ÷ 2 = 10"] }
    ]
  }
];

const SIDE = {
  question: "How tall is the school water tank? You have a 1 m ruler, it is a sunny afternoon, and climbing is not allowed.",
  stuck: ["Hold the ruler against the tank: 1 m.", "Now climb up to measure the next metre...", "Not allowed. Also, the watchman is looking at you.", "The straight road ends here."],
  cards: [
    { id: "bees", text: "Honeybees dance to tell each other where flowers are, using the sun as a compass.",
      miss: "Lovely fact. The tank does not care about bees. Try another card." },
    { id: "thales", text: "About 2,600 years ago, Thales measured an Egyptian pyramid without climbing it. He waited for the moment when his shadow was exactly as long as he was tall.",
      right: true },
    { id: "radar", text: "A cricket ball's speed is measured by bouncing radio waves off it.",
      miss: "Fast ball, slow tank. Not this one. Try another card." }
  ],
  solve: ["Shadows! At any moment, every shadow is the same multiple of its object's height.",
    "Stand the ruler up: 1 m tall, 1.5 m shadow.",
    "Pace out the tank's shadow: 12 m.",
    "12 ÷ 1.5 = 8"],
  answer: "8 m"
};

export function mount(root) {
  root.classList.add("stack");
  const choices = [];
  let sideFirst = null;
  let cardsTried = 0;

  const live = make("p", "", "sr-only", { "aria-live": "polite" });
  showPuzzle(0);

  function frame(title, sub) {
    root.textContent = "";
    root.append(live);
    root.append(make("p", sub, "eyebrow"));
    const h = make("h3", title);
    h.tabIndex = -1;
    root.append(h);
    return h;
  }

  function board() {
    const wrap = make("div", "", "chalk");
    const lines = make("div", "", "chalk-lines");
    const skip = button("Skip animation", null, "skip-anim");
    wrap.append(lines, skip);
    skip.hidden = true;
    return { wrap, lines, skip };
  }

  async function writeSteps(b, steps) {
    const t = typer();
    b.skip.hidden = t.skipped;
    b.skip.onclick = () => { t.skip(); b.skip.hidden = true; };
    for (const s of steps) {
      const line = make("p");
      b.lines.append(line);
      sound.click();
      await t.type(line, s, 14);
      await t.pause(160);
    }
    b.skip.hidden = true;
  }

  function showPuzzle(i, focus = false) {
    const p = PUZZLES[i];
    const h = frame(`Puzzle ${i + 1}: ${p.question}`, `Puzzle ${i + 1} of 4`);
    root.append(make("p", "Pick a road to the answer:"));
    const row = make("div", "", "row");
    const out = make("div");
    p.paths.forEach(path => row.append(button(path.label, () => takePath(i, path, row, out))));
    root.append(row, out);
    if (focus) h.focus();
  }

  async function takePath(i, path, row, out) {
    choices[i] = path.id;
    signal("hook" + i, path.id === "jump" ? 1 : 0,
      `Puzzle ${i + 1}: took the ${path.id === "jump" ? "pattern" : "step-by-step"} road`);
    row.querySelectorAll("button").forEach(b => { b.disabled = true; });
    const b = board();
    out.append(b.wrap);
    await writeSteps(b, path.steps);
    const done = make("p", `Answer: ${PUZZLES[i].answer}`, "answer");
    const last = i + 1 === PUZZLES.length;
    const next = button(last ? "One more puzzle (a strange one)" : "Next puzzle", () => (last ? sideQuest() : showPuzzle(i + 1, true)));
    const other = PUZZLES[i].paths.find(q => q !== path);
    const row2 = make("div", "", "row");
    const peek = button(`See the other road: ${other.label.toLowerCase()}`, async () => {
      peek.remove();
      const b2 = board();
      row2.before(b2.wrap);
      await writeSteps(b2, other.steps);
      const same = make("p", `Same answer: ${PUZZLES[i].answer}`, "answer");
      row2.before(same);
      live.textContent = `The other road also gives ${PUZZLES[i].answer}.`;
    }, "ghost");
    row2.append(next, peek);
    out.append(done, row2);
    live.textContent = `Answer: ${PUZZLES[i].answer}.`;
    sound.ding();
    next.focus();
  }

  function sideQuest() {
    const h = frame(`Puzzle 4: ${SIDE.question}`, "Puzzle 4 of 4: the side quest");
    root.append(make("p", "Two roads again. One of them is a bit shorter than it looks."));
    const row = make("div", "", "row");
    const straight = button("Step by step: measure it");
    const explore = button("Go explore");
    row.append(straight, explore);
    const out = make("div");
    root.append(row, out);
    h.focus();

    straight.onclick = async () => {
      if (sideFirst === null) sideFirst = "straight";
      straight.disabled = true;
      const b = board();
      out.prepend(b.wrap);
      await writeSteps(b, SIDE.stuck);
      if (explore.disabled) return;
      live.textContent = "The straight road is stuck. Try going exploring.";
      explore.classList.add("nudge");
      explore.focus();
    };
    explore.onclick = () => {
      if (sideFirst === null) sideFirst = "explore";
      explore.disabled = true;
      straight.disabled = true;
      explore.classList.remove("nudge");
      openExplore(out);
    };
  }

  function openExplore(out) {
    const area = make("div", "", "explore");
    const slot = make("div", "", "drop-slot", { "aria-live": "polite" });
    slot.append(make("p", "Drop a clue here, or tap a card to use it.", "small"));
    const shelf = make("div", "", "fact-cards");
    shelf.append(make("p", "Things you found while wandering around the library:", "small"));
    SIDE.cards.forEach(c => {
      const card = button("", () => useCard(c, card), "fact-card");
      card.append(make("span", "Fact card", "card-kicker"), make("span", c.text));
      draggable(card, { targets: () => [slot], onDrop: () => useCard(c, card) });
      shelf.append(card);
    });
    area.append(shelf, slot);
    out.append(area);
    shelf.querySelector("button").focus();

    let solved = false;
    async function useCard(c, card) {
      if (solved) return;
      cardsTried++;
      sound.click();
      if (!c.right) {
        card.classList.add("used");
        card.disabled = true;
        slot.textContent = "";
        slot.append(make("p", c.miss));
        live.textContent = c.miss;
        return;
      }
      solved = true;
      shelf.querySelectorAll("button").forEach(b => { b.disabled = true; });
      card.classList.add("picked");
      slot.textContent = "";
      const b = board();
      slot.append(b.wrap);
      await writeSteps(b, SIDE.solve);
      slot.append(make("p", `Answer: the tank is ${SIDE.answer} tall.`, "answer"));
      sound.ding();
      signal("side", sideFirst === "explore" ? 1 : 0.4,
        sideFirst === "explore" ? "Side quest: went exploring first" : "Side quest: tried the straight road first, then explored");
      const next = button("See what happened", summary);
      slot.append(next);
      live.textContent = `Answer: ${SIDE.answer}.`;
      next.focus();
    }
  }

  async function summary() {
    const h = frame("Every road got there", "What happened");
    h.focus();
    const jumps = choices.filter(c => c === "jump").length;
    const p = make("p");
    p.textContent =
      `You took the pattern road ${jumps} time${jumps === 1 ? "" : "s"} out of 3. ` +
      "Every road gave the right answer. And the tank puzzle had no straight road at all: " +
      "the only way in was a fact about a pyramid from 2,600 years ago, found while wandering.";
    root.append(p);
    root.append(make("p", "Remember that tank. It comes back in the next section, dressed as an exam question, and the exam has opinions about wandering.", "note"));
    const again = make("div", "", "row");
    again.append(button("Play the puzzles again", () => {
      choices.length = 0;
      sideFirst = null;
      cardsTried = 0;
      showPuzzle(0, true);
    }, "ghost"));
    root.append(again);
    if (!reducedMotion()) await wait(50);
  }
}

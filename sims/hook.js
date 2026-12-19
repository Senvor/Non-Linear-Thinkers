const PUZZLES = [
  {
    question: "What is 1 + 2 + 3 + ... + 20?",
    answer: 210,
    paths: [
      { id: "linear", label: "Add them one by one",
        steps: ["1 + 2 = 3", "3 + 3 = 6", "6 + 4 = 10", "...keep going...", "190 + 20 = 210"] },
      { id: "jump", label: "Spot the pattern",
        steps: ["Pair the ends: 1 + 20 = 21", "2 + 19 = 21 too!", "That makes 10 pairs", "10 × 21 = 210"] }
    ]
  },
  {
    question: "What is 48 × 5?",
    answer: 240,
    paths: [
      { id: "linear", label: "Split it up",
        steps: ["40 × 5 = 200", "8 × 5 = 40", "200 + 40 = 240"] },
      { id: "jump", label: "Use a shortcut",
        steps: ["× 5 is the same as × 10 then ÷ 2", "48 × 10 = 480", "480 ÷ 2 = 240"] }
    ]
  },
  {
    question: "5 friends each shake hands with every other friend once. How many handshakes?",
    answer: 10,
    paths: [
      { id: "linear", label: "List every pair",
        steps: ["A meets B, C, D, E → 4", "B meets C, D, E → 3", "C meets D, E → 2", "D meets E → 1", "4 + 3 + 2 + 1 = 10"] },
      { id: "jump", label: "Count and halve",
        steps: ["Each person shakes 4 hands", "5 × 4 = 20", "Each handshake got counted twice", "20 ÷ 2 = 10"] }
    ]
  }
];

export function mount(root) {
  const choices = [];
  showPuzzle(0);

  function showPuzzle(i) {
    root.textContent = "";
    const p = PUZZLES[i];

    const q = document.createElement("h3");
    q.textContent = `Puzzle ${i + 1}: ${p.question}`;
    root.append(q);

    const hint = document.createElement("p");
    hint.textContent = "Pick a road to the answer:";
    root.append(hint);

    const out = document.createElement("div");

    p.paths.forEach(path => {
      const btn = document.createElement("button");
      btn.textContent = path.label;
      btn.onclick = () => takePath(i, path, out);
      root.append(btn);
    });
    root.append(out);
  }
  
    function takePath(i, path, out) {
    choices[i] = path.id;
    root.querySelectorAll("button").forEach(b => (b.disabled = true));
    out.textContent = "";
    path.steps.forEach((s, k) => {
      setTimeout(() => {
        const line = document.createElement("p");
        line.textContent = s;
        out.append(line);
        if (k === path.steps.length - 1) showNext(i, out);
      }, k * 600);
    });
  }

  function showNext(i, out) {
    const done = document.createElement("p");
    done.textContent = `Answer: ${PUZZLES[i].answer}`;
    const next = document.createElement("button");
    const last = i + 1 === PUZZLES.length;
    next.textContent = last ? "See what happened" : "Next puzzle";
    next.onclick = () => (last ? showSummary() : showPuzzle(i + 1));
    out.append(done, next);
  }

  function showSummary() {
    root.textContent = "";
    const jumps = choices.filter(c => c === "jump").length;
    const msg = document.createElement("p");
    msg.textContent =
      `You took the pattern road ${jumps} time(s) out of ${choices.length}. ` +
      `Every road gave the right answer. Remember that: ` +
      `an exam sometimes only checks one road.`;
    root.append(msg);
  }
}
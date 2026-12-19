const QUESTION = "Why do we see a rainbow after rain? (3 marks)";

const RUBRIC = [
  { rule: "Mentions refraction", exact: ["refraction", "refracted"],
    ideas: ["bends", "bend", "bent"] },
  { rule: "Mentions dispersion", exact: ["dispersion", "dispersed"],
    ideas: ["splits", "split", "different amount", "each colour", "each color", "prism"] },
  { rule: "Mentions total internal reflection", exact: ["total internal reflection", "internal reflection"],
    ideas: ["back of the drop", "bounces", "reflects off", "reflected"] }
];

const ANSWERS = {
  memorised: "A rainbow is formed by refraction, dispersion and total internal reflection of sunlight by water droplets.",
  creative: "Each raindrop works like a tiny prism. Sunlight bends as it enters the drop, and since every colour bends by a different amount, white light splits into a rainbow. The light bounces off the back of the drop and bends again on the way out. You see each colour from one angle only, so the colours line up in an arc, with the sun behind you."
};

function earns(line, text, mode) {
  const t = text.toLowerCase();
  const hit = list => list.find(w => t.includes(w));
  const exact = hit(line.exact);
  if (exact) return { ok: true, why: `found the key word "${exact}"` };
  if (mode === "ideas") {
    const idea = hit(line.ideas);
    if (idea) return { ok: true, why: `accepted the idea ("${idea}")` };
  }
  return { ok: false, why: `no exact key word (${line.exact.join(" / ")})` };
}

export function mount(root) {
  root.classList.add("stack");
  const state = { answer: "creative", mode: "strict", custom: "", guessed: false };

  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };

  draw();

  function draw() {
    root.textContent = "";
    root.append(make("h3", "The Exam Room"));
    root.append(make("p", QUESTION, "quote"));

    if (!state.guessed) {
      root.append(make("p", "Both answers below are scientifically correct. Guess first: how many marks will the creative one get under a strict key?"));
      const row = make("div", "", "row");
      [0, 1, 2, 3].forEach(n => {
        const b = make("button", `${n} / 3`);
        b.onclick = () => { state.guessed = true; state.guess = n; draw(); };
        row.append(b);
      });
      root.append(row);
      return;
    }

    root.append(make("p", "Pick an answer to mark:"));
    const pick = make("div", "", "row");
    [["memorised", "The memorised answer"], ["creative", "The creative answer"], ["custom", "Write my own"]].forEach(([id, label]) => {
      const b = make("button", label, state.answer === id ? "on" : "");
      b.onclick = () => { state.answer = id; draw(); };
      pick.append(b);
    });
    root.append(pick);

    let text = ANSWERS[state.answer] || state.custom;
    if (state.answer === "custom") {
      const ta = make("textarea");
      ta.value = state.custom;
      ta.placeholder = "Explain the rainbow in your own words...";
      ta.oninput = () => { state.custom = ta.value; showMarks(ta.value); };
      root.append(ta);
    } else {
      root.append(make("p", text, "quote"));
    }

    root.append(make("p", "How does the examiner mark?"));
    const modes = make("div", "", "row");
    [["strict", "Strict key (exact words)"], ["ideas", "Accept the idea"]].forEach(([id, label]) => {
      const b = make("button", label, state.mode === id ? "on" : "");
      b.onclick = () => { state.mode = id; draw(); };
      modes.append(b);
    });
    root.append(modes);

    const out = make("div", "", "marks");
    root.append(out);
    out.id = "marks-out";
    showMarks(text);
  }

  function showMarks(text) {
    const out = root.querySelector("#marks-out");
    out.textContent = "";
    let total = 0;
    RUBRIC.forEach(line => {
      const r = earns(line, text, state.mode);
      if (r.ok) total++;
      const li = make("p", `${r.ok ? "✅" : "❌"} ${line.rule}: ${r.why}`, r.ok ? "good" : "bad");
      out.append(li);
    });
    out.append(make("p", `Marks: ${total} / 3`, "total"));

    if (state.answer === "creative" && state.mode === "strict") {
      out.append(make("p", `You guessed ${state.guess}. The answer is correct science, but every lost mark came from one rule: the key rewards the words, not the idea. Now switch to "Accept the idea".`, "note"));
    }
    if (state.answer === "creative" && state.mode === "ideas") {
      out.append(make("p", "Same answer, full marks. Nothing about the student changed - only the rule. Real keys vary, and examiners marking hundreds of scripts are under pressure to stay strict; this is a model of that pressure, not a claim about every board.", "note"));
    }
  }
}

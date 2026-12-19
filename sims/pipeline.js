import { scoreStudent } from "../js/model.js";

const PEOPLE = [
  { name: "Aarav", icon: "📖", note: "memorises well, understands the basics",
    s: { style: 0.2, understanding: 0.55, recall: 0.78, speed: 0.55 } },
  { name: "Meera", icon: "🧭", note: "connects ideas across topics, writes in her own words",
    s: { style: 0.85, understanding: 0.85, recall: 0.35, speed: 0.5 } },
  { name: "Kabir", icon: "🎨", note: "solves problems sideways, average recall",
    s: { style: 0.8, understanding: 0.6, recall: 0.4, speed: 0.6 } },
  { name: "Isha", icon: "📐", note: "strong at both, steady worker",
    s: { style: 0.25, understanding: 0.75, recall: 0.7, speed: 0.6 } }
];

const NO_LUCK = () => 0.5;
const STREAM_CUTOFF_DEFAULT = 55;
const SEAT_CUTOFF = 55;

export function mount(root) {
  root.classList.add("stack");
  const st = { openness: 0.25, streamCut: STREAM_CUTOFF_DEFAULT };

  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };

  root.append(make("h3", "The Pipeline"));
  root.append(make("p", "Follow four students through three gates: Class 10 boards, then the stream choice (Science needs a score above the cutoff), then an entrance exam. Science students get more coaching, and the entrance exam is almost all keywords with little time. Drag the slider to see how one early gate changes everything after it."));

  const table = make("div", "", "pipe");
  root.append(table);

  const knobs = [
    ["How open is Class 10 marking?", "openness", 0, 1, 0.05, v => Math.round(v * 100) + "%"],
    ["Science stream cutoff", "streamCut", 40, 75, 1, v => v + " marks"]
  ];
  knobs.forEach(([label, key, min, max, step, fmt]) => {
    const wrap = make("label", "", "knob");
    const val = make("b");
    const input = document.createElement("input");
    input.type = "range";
    input.min = min; input.max = max; input.step = step; input.value = st[key];
    input.oninput = () => { st[key] = Number(input.value); val.textContent = fmt(st[key]); draw(); };
    val.textContent = fmt(st[key]);
    wrap.append(make("span", label), input, val);
    root.append(wrap);
  });
  const msg = make("p", "", "note");
  root.append(msg);
  draw();

  function bar(value, cls) {
    const wrap = make("div", "", "bar");
    const fill = make("div", "", "fill " + cls);
    fill.style.width = Math.round(value) + "%";
    wrap.append(fill);
    return wrap;
  }

  function draw() {
    table.textContent = "";
    let locked = null;
    PEOPLE.forEach(p => {
      const boards = scoreStudent(p.s, { keywordShare: 0.6, time: 0.85, openness: st.openness, coaching: 30, partialCredit: false }, NO_LUCK);
      const science = boards >= st.streamCut;
      const entrance = scoreStudent(p.s, { keywordShare: 0.85, time: 0.6, openness: 0, coaching: science ? 90 : 15, partialCredit: false }, NO_LUCK);
      const seat = entrance >= SEAT_CUTOFF;
      if (!seat && p.s.understanding >= 0.8) locked = { p, science };

      const row = make("div", "", "person");
      row.append(make("div", `${p.icon} ${p.name}`, "who"));
      row.append(make("small", p.note));
      row.append(make("span", `Real understanding: ${Math.round(p.s.understanding * 100)}%`, "tiny"));
      row.append(bar(p.s.understanding * 100, "truth"));
      row.append(make("span", `Gate 1, boards: ${Math.round(boards)}  →  ${science ? "Science stream" : "Other stream"}`, "tiny"));
      row.append(bar(boards, science ? "pass" : "fail"));
      row.append(make("span", `Gate 2, entrance (coaching ${science ? 90 : 15} h): ${Math.round(entrance)}  →  ${seat ? "Seat won" : "No seat"}`, "tiny"));
      row.append(bar(entrance, seat ? "pass" : "fail"));
      table.append(row);
    });
    if (!locked) {
      msg.textContent = "Everyone who really understands now gets a seat. Move the sliders back and watch Meera's path.";
    } else if (!locked.science) {
      msg.textContent = `${locked.p.name} understands the most, yet misses the seat. A few marks at boards cost the stream, which cost the coaching, which cost the seat.`;
    } else {
      msg.textContent = `${locked.p.name} cleared the stream gate, but the entrance exam is nearly all keywords with little time. Fix gate 1 and a later gate can still filter the same thinker out.`;
    }
  }
}

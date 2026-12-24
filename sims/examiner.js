// Section 2: be the examiner. Six answers, 45 seconds, one key word.
import { make, button, penMark, sound } from "../js/ui.js";

const LIMIT = 45;
// key = the answer contains the key word, gets = the student really understands it
const SHEETS = [
  { text: "Because of gravity.", key: true, gets: true },
  { text: "The Earth keeps pulling on it all the way up, so it slows, stops and falls.", key: false, gets: true },
  { text: "Gravity switches on when the ball gets tired at the top.", key: true, gets: false },
  { text: "The same pull that keeps the Moon in orbit slows it down and brings it back.", key: false, gets: true },
  { text: "The push from your hand runs out, so it has to fall.", key: false, gets: false },
  { text: "Air pushes it back down, as per the law of gravity.", key: true, gets: false }
];

export function mount(root) {
  root.classList.add("stack");
  root.append(make("h3", "Now you hold the red pen"));
  root.append(make("p", `Six answer sheets, ${LIMIT} seconds. Give the mark only if you think the student really understands.`));
  root.append(make("p", "Why does a ball thrown straight up come back down? (1 mark. Key word: gravity)", "quote"));
  const area = make("div");
  root.append(area);
  area.append(button("Start marking", run));

  function run() {
    area.textContent = "";
    let i = 0;
    let left = LIMIT;
    const mine = [];
    const clock = make("p", "", "step-title");
    const paper = make("div", "", "paper");
    const text = make("p", "", "", { "aria-live": "polite" });
    paper.append(text);
    const row = make("div", "", "row");
    const yes = button("Give the mark", () => mark(true));
    row.append(yes, button("No mark", () => mark(false)));
    area.append(clock, paper, row);
    const timer = setInterval(() => { left--; show(); if (left <= 0) finish(); }, 1000);
    show();
    yes.focus();

    function show() {
      clock.textContent = `Sheet ${i + 1} of ${SHEETS.length}. ${left} s left`;
      if (text.textContent !== SHEETS[i].text) text.textContent = SHEETS[i].text;
    }
    function mark(give) {
      mine.push(give);
      give ? sound.tick() : sound.cross();
      i++;
      if (i === SHEETS.length) finish(); else show();
    }
    function finish() {
      clearInterval(timer);
      const missed = SHEETS.length - mine.length;
      // out of time: do what a tired examiner does, look for the key word and move on
      while (mine.length < SHEETS.length) mine.push(SHEETS[mine.length].key);
      area.textContent = "";
      const table = make("table", "", "compare");
      const head = make("tr");
      ["Answer", "You", "Key", "Understands?"].forEach(t => head.append(make("th", t)));
      table.append(head);
      SHEETS.forEach((s, n) => {
        const tr = make("tr");
        tr.append(make("td", s.text));
        [mine[n], s.key, s.gets].forEach(ok => {
          const td = make("td");
          const pen = penMark(ok);
          pen.classList.add("still");
          td.append(pen, make("span", ok ? "yes" : "no", "sr-only"));
          tr.append(td);
        });
        table.append(tr);
      });
      const right = SHEETS.filter((s, n) => mine[n] === s.gets).length;
      const keyRight = SHEETS.filter(s => s.key === s.gets).length;
      area.append(table, make("p",
        (missed ? `Time ran out, so the last ${missed} got marked by key word only. ` : "") +
        `You judged ${right} of 6 correctly. The key word alone gets ${keyRight} of 6. But the key is instant, and every examiner using it gives the same marks. That is why keys exist, and why good answers slip through them.`, "note"),
        button("Mark them again", run));
      sound.stamp();
    }
  }
}

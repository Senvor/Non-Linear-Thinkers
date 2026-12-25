import { make, button, sound } from "../js/ui.js";
import { thinker, getRun, subscribe } from "../js/state.js";

function lean(scale) {
  if (scale < 0.2) return "Mostly along the line. You like a clear road, one step after another.";
  if (scale < 0.4) return "Closer to the line, with the odd jump.";
  if (scale < 0.6) return "Right in the middle. You switch roads depending on the puzzle, which is what most people actually do.";
  if (scale < 0.8) return "Closer to the web. You often look for the shortcut, the pattern or the side door.";
  return "Way out on the web. You jump, link and wander, and you usually get there.";
}

function recapData() {
  const t = thinker();
  const meera = getRun("meera");
  const aarav = getRun("aarav");
  const design = getRun("design");
  return { t, meera, aarav, design, road: getRun("road") };
}

// The road drawn on the cover, as an SVG/canvas path inside a w by h box
const roadPath = (road, w, h, x = 0, y = 0) =>
  road.points.map((p, i) => `${i ? "L" : "M"}${(x + p.x * w).toFixed(1)} ${(y + p.y * h).toFixed(1)}`).join("");

function recapLines({ t, meera, aarav, design, road }) {
  const out = [];
  out.push(["Your road", road ? `Reached the answer. A strict key gave it ${road.marks} out of 10.` : "Not drawn yet. It is on the cover."]);
  out.push(["Where you sit", t ? `${Math.round(t.scale * 100)} on the line-to-web scale (0 = line, 100 = web), from ${t.count} choice${t.count === 1 ? "" : "s"}` : "No choices yet. Play the puzzles at the top."]);
  if (meera) {
    out.push(["Your Meera", `${meera.science ? "Science" : "Other stream"}, ${meera.seat ? "won a seat" : "no seat"}. Understanding ${Math.round(meera.p.undE)}, entrance marks ${Math.round(meera.entrance)}.`]);
  } else {
    out.push(["Your Meera", "Not played yet. Section 3 is waiting."]);
  }
  if (aarav) out.push(["Your Aarav", `${aarav.science ? "Science" : "Other stream"}, ${aarav.seat ? "won a seat" : "no seat"}. Understanding ${Math.round(aarav.p.undE)}, entrance marks ${Math.round(aarav.entrance)}.`]);
  if (design) {
    out.push(["Your exam", `${design.blocks.join(" + ")}. Marks match understanding: ${Math.round(design.match * 100)}%. Goals hit: ${design.goals} of 3.`]);
  } else {
    out.push(["Your exam", "Not designed yet. Build one just above."]);
  }
  return out;
}

export function mount(root) {
  root.classList.add("stack");
  root.append(make("h3", "Your run"));
  root.append(make("p", "Everything you did on this page, on one card. It lives only on this screen. Nothing is saved or sent anywhere.", "small"));

  const card = make("div", "", "recap", { "aria-live": "polite" });
  root.append(card);
  const row = make("div", "", "row");
  const save = button("Save as image", saveImage);
  const copy = button("Copy as text", copyText);
  row.append(save, copy);
  const status = make("p", "", "small", { "aria-live": "polite" });
  const fallback = make("textarea", "", "", { "aria-label": "Your run as text", readonly: "" });
  fallback.hidden = true;
  root.append(row, status, fallback);

  draw();
  subscribe(draw);

  function draw() {
    const d = recapData();
    card.textContent = "";
    card.append(make("p", "Non-linear thinkers: my run", "eyebrow"));
    if (d.road) {
      const pic = make("div", "", "recap-road");
      pic.innerHTML = `<svg viewBox="0 0 600 150" aria-hidden="true"><path d="${roadPath(d.road, 600, 150)}"/></svg>`;
      card.append(pic);
    }
    const track = make("div", "", "scale-track small-track");
    const marker = make("div", "", "scale-marker");
    marker.style.left = (d.t ? d.t.scale * 100 : 50) + "%";
    if (!d.t) marker.classList.add("dim");
    track.append(marker);
    const ends = make("div", "", "scale-ends");
    ends.append(make("span", "Line"), make("span", "Web"));
    card.append(track, ends);
    if (d.t) card.append(make("p", lean(d.t.scale), "small"));
    const dl = make("dl");
    recapLines(d).forEach(([k, v]) => dl.append(make("dt", k), make("dd", v)));
    card.append(dl);
  }

  function asText() {
    const d = recapData();
    return ["Non-linear thinkers: my run", ...recapLines(d).map(([k, v]) => `${k}: ${v}`), "", "nonlinearthinkers.senvor.dev"].join("\n");
  }

  function showFallback(msg) {
    fallback.hidden = false;
    fallback.value = asText();
    fallback.focus();
    fallback.select();
    status.textContent = msg;
  }

  function copyText() {
    const text = asText();
    sound.click();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => { status.textContent = "Copied."; })
        .catch(() => showFallback("Your browser blocked copying. The text is selected below: copy it yourself."));
    } else {
      showFallback("Copying is not available here. The text is selected below: copy it yourself.");
    }
  }

  function wrap(ctx, text, x, y, maxW, lh) {
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = test;
    }
    if (line) { ctx.fillText(line, x, y); y += lh; }
    return y;
  }

  function paint(ctx, W, H, d) {
    const body = "'Source Sans 3', 'Segoe UI', system-ui, sans-serif";
    const display = "Fraunces, Georgia, serif";
    const hand = "Caveat, 'Segoe Print', cursive";
    const L = 150;
    ctx.fillStyle = "#f6efdf"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#cbd8ea"; ctx.lineWidth = 2;
    for (let y = 200; y < H; y += 52) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = "#e39a95"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(L - 40, 0); ctx.lineTo(L - 40, H); ctx.stroke();

    ctx.fillStyle = "#c0352b"; ctx.font = `700 46px ${hand}`;
    ctx.fillText("My run", L, 120);
    ctx.fillStyle = "#1f2638"; ctx.font = `700 50px ${display}`;
    let y = wrap(ctx, "Why is India's education system so bad for non-linear thinkers?", L, 196, W - L - 90, 60);

    if (d.road) {
      ctx.strokeStyle = "#2a5caa"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.stroke(new Path2D(roadPath(d.road, W - L - 90, 220, L, y - 20)));
      y += 220;
    }
    y += 50;
    const x0 = L + 20, x1 = W - 110;
    ctx.strokeStyle = "#1f2638"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - 12); ctx.lineTo(x0, y + 12); ctx.moveTo(x1, y - 12); ctx.lineTo(x1, y + 12); ctx.stroke();
    const mx = x0 + (x1 - x0) * (d.t ? d.t.scale : 0.5);
    ctx.strokeStyle = "#c0352b"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(mx, y, 26, 23, -0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#545b6b"; ctx.font = `700 34px ${hand}`;
    ctx.fillText("Line", x0, y + 56);
    ctx.textAlign = "right"; ctx.fillText("Web", x1, y + 56); ctx.textAlign = "left";
    y += 120;

    recapLines(d).forEach(([k, v]) => {
      ctx.fillStyle = "#545b6b"; ctx.font = `600 24px ${body}`;
      ctx.fillText(k.toUpperCase(), L, y); y += 42;
      ctx.fillStyle = "#1f2638"; ctx.font = `32px ${body}`;
      y = wrap(ctx, v, L, y, W - L - 90, 44) + 26;
    });
    y += 20;
    y += 30;
    ctx.fillStyle = "#c0352b"; ctx.font = `700 38px ${hand}`;
    ctx.fillText("nonlinearthinkers.senvor.dev", L, y);
    return y + 90;
  }

  async function saveImage() {
    sound.click();
    try {
      await Promise.all(["700 50px Fraunces", "32px 'Source Sans 3'", "700 40px Caveat"].map(f => document.fonts.load(f)));
    } catch (e) { /* draw with fallback fonts */ }
    const d = recapData();
    const W = 1080;
    const c = document.createElement("canvas");
    c.width = W; c.height = 2400;
    const ctx = c.getContext("2d");
    if (!ctx) { status.textContent = "Your browser cannot draw the image. Try \"Copy as text\" instead."; return; }
    const need = paint(ctx, W, 2400, d);
    c.height = Math.max(1350, need);
    paint(c.getContext("2d"), W, c.height, d);

    try {
      const a = document.createElement("a");
      a.download = "my-non-linear-run.png";
      a.href = c.toDataURL("image/png");
      document.body.append(a);
      a.click();
      a.remove();
      status.textContent = "Saved. Check your downloads.";
    } catch (e) {
      status.textContent = "Could not save the image here. Try \"Copy as text\" instead.";
    }
  }
}

export function mountNotes(root) {
  root.classList.add("stack");
  root.append(make("h3", "This is a model, not real data"));
  root.append(make("p", "Every student, mark and cutoff here is invented to show a mechanism. It is not a measurement of real Indian students or boards.", "note"));
  const limits = [
    "Real students are not two clean types; thinking styles overlap and change.",
    "Real exams differ by board, subject and examiner. Many allow equivalent answers.",
    "The numbers (penalties, time, coaching boosts) are my assumptions, not research findings.",
    "Wealth, language, gender, caste and geography also shape results and are not modelled.",
    "Redesigned assessments bring their own bias, cost and workload problems."
  ];
  const ul = make("ul");
  limits.forEach(t => ul.append(make("li", t)));
  root.append(ul);

  root.append(make("h3", "Read further"));
  const links = [
    ["National Education Policy 2020 (Ministry of Education, India)", "https://www.education.gov.in/nep"],
    ["CBSE marking scheme, Class 10, 2025: general instructions to examiners", "https://www.cbse.gov.in/cbsenew/Marking-Scheme/2025/X/X%20_011_MS_Manipuri.pdf"],
    ["CBSE 2026 board exams: what changes under NEP 2020 (Business Today)", "https://www.businesstoday.in/education/exams/story/cbse-2026-board-exams-heres-what-majorly-changes-for-class-10-and-class-12-students-under-nep-2020-515841-2026-02-12"],
    ["Burdett (2017): how much do high-stakes exams in India, Pakistan, Nigeria and Uganda test beyond recall?", "https://www.gov.uk/research-for-development-outputs/rise-working-paper-17-018-review-of-high-stakes-examination-instruments-in-primary-and-secondary-school-in-developing-countries"],
    ["ASER reports (Pratham): what children can actually read and do", "https://asercentre.org"],
    ["PARAKH: the national assessment centre set up under NEP 2020", "https://parakh.ncert.gov.in/"]
  ];
  const watch = [
    ["Taare Zameen Par (2007), directed by Aamir Khan: the film this essay starts and ends with", "https://en.wikipedia.org/wiki/Taare_Zameen_Par"]
  ];
  const ol = make("ul");
  links.forEach(([text, href]) => {
    const li = make("li");
    const a = make("a", text);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    li.append(a);
    ol.append(li);
  });
  root.append(ol);

  root.append(make("h3", "Watch"));
  const wl = make("ul");
  watch.forEach(([text, href]) => {
    const li = make("li");
    const a = make("a", text);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    li.append(a);
    wl.append(li);
  });
  root.append(wl);
}

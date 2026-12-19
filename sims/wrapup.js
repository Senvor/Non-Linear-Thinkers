import { make, button, sound } from "../js/ui.js";
import { thinker, getRun, subscribe } from "../js/state.js";
import { lean } from "./thinker.js";

const CLOSING = "Marks measure how well you walked one road on one day. They were never built to measure where a mind can go.";

function recapData() {
  const t = thinker();
  const meera = getRun("meera");
  const aarav = getRun("aarav");
  const design = getRun("design");
  return { t, meera, aarav, design };
}

function recapLines({ t, meera, aarav, design }) {
  const out = [];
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

  root.append(make("p", CLOSING, "closing"));

  draw();
  subscribe(draw);

  function draw() {
    const d = recapData();
    card.textContent = "";
    card.append(make("p", "Non-linear thinkers: my run", "eyebrow"));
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
    return ["Non-linear thinkers: my run", ...recapLines(d).map(([k, v]) => `${k}: ${v}`), "", CLOSING, "nonlinearthinkers.senvor.dev"].join("\n");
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
    const font = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.fillStyle = "#121212"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1c1c1c";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(60, 60, W - 120, H - 120, 36); else ctx.rect(60, 60, W - 120, H - 120);
    ctx.fill();
    ctx.fillStyle = "#ff7a1a"; ctx.font = `600 28px ${font}`;
    ctx.fillText("AN EXPLORABLE", 120, 150);
    ctx.fillStyle = "#ececec"; ctx.font = `700 54px ${font}`;
    let y = wrap(ctx, "Non-linear thinkers: my run", 120, 225, W - 240, 64);

    y += 30;
    const grad = ctx.createLinearGradient(120, 0, W - 120, 0);
    grad.addColorStop(0, "#4cc9f0"); grad.addColorStop(1, "#ff7a1a");
    ctx.fillStyle = grad; ctx.fillRect(120, y, W - 240, 14);
    const mx = 120 + (W - 240) * (d.t ? d.t.scale : 0.5);
    ctx.fillStyle = "#ececec"; ctx.beginPath(); ctx.arc(mx, y + 7, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9a9a9a"; ctx.font = `28px ${font}`;
    ctx.fillText("Line", 120, y + 70);
    ctx.textAlign = "right"; ctx.fillText("Web", W - 120, y + 70); ctx.textAlign = "left";
    y += 130;

    recapLines(d).forEach(([k, v]) => {
      ctx.fillStyle = "#ff7a1a"; ctx.font = `600 30px ${font}`;
      ctx.fillText(k, 120, y); y += 46;
      ctx.fillStyle = "#ececec"; ctx.font = `32px ${font}`;
      y = wrap(ctx, v, 120, y, W - 240, 44) + 24;
    });
    y += 20;
    ctx.fillStyle = "#ececec"; ctx.font = `italic 600 34px ${font}`;
    y = wrap(ctx, CLOSING, 120, y, W - 240, 48);
    y += 40;
    ctx.fillStyle = "#9a9a9a"; ctx.font = `28px ${font}`;
    ctx.fillText("nonlinearthinkers.senvor.dev", 120, y);
    return y + 100;
  }

  function saveImage() {
    sound.click();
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
    ["ASER reports (Pratham): what children can actually read and do", "https://asercentre.org"],
    ["PARAKH: the national assessment centre set up under NEP 2020", "https://parakh.ncert.gov.in/"]
  ];
  const watch = [
    ["Taare Zameen Par (2007), directed by Aamir Khan: the film that runs through this essay", "https://en.wikipedia.org/wiki/Taare_Zameen_Par"]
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

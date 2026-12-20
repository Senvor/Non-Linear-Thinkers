import { make, button, sound } from "../js/ui.js";
import { thinker, getRun, subscribe } from "../js/state.js";
import { lean } from "./thinker.js";

// [what, author, licence, licence url, file page, background removed?]
const CREDITS = [
  ["Darsheel Safary (Ishaan)", "Bollywood Hungama", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0", "https://commons.wikimedia.org/wiki/File:DarsheelSafary.jpg", true],
  ["Aamir Khan (Mr Nikumbh)", "Bollywood Hungama", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0", "https://commons.wikimedia.org/wiki/File:AamirKhan.jpg", true],
  ["Kitchen funnel", "Donovan Govan", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0", "https://commons.wikimedia.org/wiki/File:Kitchen_Funnel.jpg", true],
  ["Finger signpost at a fork in the road, Hardcake Hall", "Roger Templeman", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0", "https://commons.wikimedia.org/wiki/File:Finger_signpost_at_fork_in_road_at_Hardcake_Hall_-_geograph.org.uk_-_7724976.jpg"],
  ["Used wooden paintbrushes", "dejankrsmanovic", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0", "https://commons.wikimedia.org/wiki/File:Various_Used_Wooden_Paintbrushes_-_41511977320.jpg", true],
  ["Wilf Perreault painting in his studio", "Wilf Perreault", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0", "https://commons.wikimedia.org/wiki/File:Wilf-_painting_in_his_studio_2007_sm.jpg"]
];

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
    ctx.fillStyle = "#1f2638"; ctx.font = `italic 600 36px ${display}`;
    y = wrap(ctx, CLOSING, L, y, W - L - 90, 50);
    y += 50;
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
  root.append(make("h3", "Photo credits"));
  const cl = make("ul", "", "credits");
  CREDITS.forEach(([what, by, lic, licUrl, page, cut]) => {
    const li = make("li");
    const a = make("a", what);
    a.href = page; a.target = "_blank"; a.rel = "noopener";
    const l = make("a", lic);
    l.href = licUrl; l.target = "_blank"; l.rel = "noopener";
    li.append(a, document.createTextNode(` by ${by}, `), l, document.createTextNode(`, via Wikimedia Commons${cut ? "; background removed" : ""}.`));
    cl.append(li);
  });
  root.append(cl);
  root.append(make("p", "The photos of Darsheel Safary and Aamir Khan are of the actors at public events, not film stills. The drawings of Ishaan's father, the strict teacher, Meera and Aarav are original illustrations inspired by the film.", "note"));
}

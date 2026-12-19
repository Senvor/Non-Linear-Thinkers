// A small Ishaan who walks down the margin as you read.
// His pencil trail runs straight through the exam sections and wanders in the curious ones.
// Everything moves with transform (walker) or stroke-dashoffset (trail), once per frame at most.

const NS = "http://www.w3.org/2000/svg";
const KIND = { intro: "wander", exam: "straight", cost: "straight", fix: "wander", end: "wander" };
const SAYS = {
  intro: ["b or d? Who decided?", "The window is more interesting.", "I was on a planet just now."],
  exam: ["Red again.", "Everyone says I'm lazy.", "I knew it in my head."],
  cost: ["They're sending me away.", "I miss home.", "I don't feel like drawing."],
  fix: ["Someone noticed!", "Letters stay still now. Mostly.", "Mr Nikumbh gets it."],
  end: ["I painted this!", "First prize!", "Look, it's me."]
};

const BODY = `
<g class="w-body">
  <g class="w-legs"><path class="w-leg l1" d="M17 40 L15 54"/><path class="w-leg l2" d="M23 40 L25 54"/></g>
  <path class="w-shirt" d="M10 41 C10 30 14 26 20 26 C26 26 30 30 30 41 Z"/>
  <path class="w-tie" d="M19 27 L21 27 L21.6 35 L20 37 L18.4 35 Z"/>
  <circle class="w-head" cx="20" cy="15" r="9.5"/>
  <path class="w-hair" d="M10.5 15 C9 7 14 3 20 3 C27 3 31 8 29.5 15 L28 11 L26 14 L24.5 9 L22 12 L20 8 L18 12 L15.5 9 L14 13 L12 10 Z"/>
  <circle class="w-eye" cx="16.5" cy="16" r="1.2"/><circle class="w-eye" cx="23.5" cy="16" r="1.2"/>
  <path class="w-mouth m-curious" d="M18 21 C19 22 21 22 22 21"/>
  <path class="w-mouth m-sad" d="M17 22.5 C19 20.5 21 20.5 23 22.5"/>
  <path class="w-mouth m-smile" d="M16.5 20.5 C18.5 23.5 21.5 23.5 23.5 20.5"/>
</g>
<g class="prop p-intro"><text x="-2" y="8">b</text><text x="33" y="6">d</text><text x="34" y="30">q</text></g>
<g class="prop p-exam"><rect x="28" y="28" width="11" height="13" rx="1"/><path class="red" d="M30 31 L37 38 M37 31 L30 38"/></g>
<g class="prop p-cost"><rect x="27" y="36" width="13" height="10" rx="2"/><path d="M31 36 C31 32 36 32 36 36"/></g>
<g class="prop p-fix"><path d="M28 39 L28 30 L38 28 L38 37 Z"/><path d="M30 32 L36 31 M30 35 L35 34"/></g>
<g class="prop p-end"><path d="M29 37 L37 25"/><path class="paint" d="M37 25 C39 22 42 22 41 25 C40 27 38 27 37 25 Z"/><path class="streak" d="M-4 48 Q6 43 14 47"/></g>`;

export function mountWalker() {
  const chapters = [...document.querySelectorAll(".chapter")];
  if (!chapters.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "walker";
  btn.setAttribute("aria-label", "Ishaan walks down the margin with you. Tap him.");
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-6 0 52 58");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<g class="w-flip">${BODY}</g>`;
  const bubble = document.createElement("span");
  bubble.className = "w-bubble";
  bubble.setAttribute("role", "status");
  btn.append(svg, bubble);
  document.body.append(btn);
  const flip = svg.querySelector(".w-flip");

  // one trail per chapter, drawn in the margin
  const trails = chapters.map(ch => {
    const t = document.createElementNS(NS, "svg");
    t.setAttribute("class", "trail");
    t.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("pathLength", "1000");
    const twigs = document.createElementNS(NS, "path");
    twigs.setAttribute("class", "twigs");
    t.append(path, twigs);
    ch.prepend(t);
    return { ch, t, path, twigs, kind: KIND[ch.id] || "straight", top: 0, h: 0 };
  });

  let geo = { base: 40, amp: 0, size: 44 };

  const offset = (tr, y) => {
    if (tr.kind !== "wander" || !geo.amp || still) return 0;
    const env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, y / tr.h))), 2);
    return geo.amp * env * (0.72 * Math.sin(y / 74) + 0.28 * Math.sin(y / 21 + 1.3));
  };

  function layout() {
    const left = parseFloat(getComputedStyle(chapters[0]).paddingLeft) || 48;
    const wide = innerWidth >= 1100;
    const margin = left - 22;
    geo = wide
      ? { base: Math.max(40, left - 160), amp: Math.min(40, Math.max(0, left - 210)), size: 46 }
      : { base: Math.max(13, margin / 2), amp: 0, size: Math.max(22, Math.min(30, margin - 4)) };
    btn.style.setProperty("--w", geo.size + "px");
    trails.forEach(tr => {
      tr.top = tr.ch.offsetTop;
      tr.h = tr.ch.offsetHeight;
      tr.t.setAttribute("width", Math.ceil(margin));
      tr.t.setAttribute("height", tr.h);
      tr.t.setAttribute("viewBox", `0 0 ${Math.ceil(margin)} ${tr.h}`);
      let d = "";
      let tw = "";
      for (let y = 0; y <= tr.h; y += 6) {
        const x = geo.base + offset(tr, y);
        d += (y ? " L" : "M") + x.toFixed(1) + " " + y;
        if (tr.kind === "wander" && wide && !still && y % 420 === 210) {
          const s = Math.sin(y) > 0 ? 1 : -1;
          tw += ` M${x.toFixed(1)} ${y} q${14 * s} -14 ${26 * s} -6 q${10 * s} 8 ${2 * s} 14 q${-8 * s} 2 ${-8 * s} -6`;
        }
      }
      tr.path.setAttribute("d", d);
      tr.twigs.setAttribute("d", tw);
    });
    frame();
  }

  let lastX = null;
  let pose = "";
  let walkTimer = 0;
  let queued = false;

  function frame() {
    queued = false;
    const docY = scrollY + innerHeight * 0.46;
    let cur = trails[0];
    for (const tr of trails) if (docY >= tr.top) cur = tr;
    const yIn = Math.max(0, Math.min(cur.h, docY - cur.top));
    const x = geo.base + offset(cur, yIn);
    const first = trails[0].top;
    const visible = docY >= first + 40;
    btn.classList.toggle("away", !visible);
    btn.style.transform = `translate3d(${(x - geo.size / 2).toFixed(1)}px, 0, 0)`;
    if (lastX !== null && Math.abs(x - lastX) > 0.4) flip.classList.toggle("left", x < lastX);
    lastX = x;
    const p = cur.ch.id;
    if (p !== pose) {
      pose = p;
      btn.dataset.pose = p;
      bubble.textContent = "";
      btn.classList.remove("talk");
    }
    trails.forEach(tr => {
      const done = Math.max(0, Math.min(1, (docY - tr.top) / tr.h));
      tr.path.style.strokeDashoffset = String(1000 * (1 - done));
    });
  }

  function onScroll() {
    if (!still) {
      btn.classList.add("walking");
      clearTimeout(walkTimer);
      walkTimer = setTimeout(() => btn.classList.remove("walking"), 180);
    }
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }

  let said = 0;
  let talkTimer = 0;
  btn.addEventListener("click", () => {
    const lines = SAYS[pose] || SAYS.intro;
    bubble.textContent = lines[said++ % lines.length];
    btn.classList.remove("hop");
    void btn.offsetWidth;
    btn.classList.add("hop", "talk");
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => btn.classList.remove("talk"), 2400);
  });

  addEventListener("scroll", onScroll, { passive: true });
  let rz = 0;
  addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
  if ("ResizeObserver" in window) {
    let pending = false;
    const ro = new ResizeObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; layout(); });
    });
    chapters.forEach(c => ro.observe(c));
  }
  document.fonts?.ready.then(layout);
  layout();
}

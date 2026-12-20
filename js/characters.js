// The people in the essay: real photos for Ishaan and Nikumbh, original inline-SVG drawings for the rest.
// Loose ink lines over a slightly offset colour wash, like a sketch coloured in.
// Inspired by Taare Zameen Par's characters by role and props, not by the actors' faces.

import { face } from "./faces.js";

const NS = "http://www.w3.org/2000/svg";

const HEAD = "M60 22 C75 22 83 33 82 47 C81 61 72 70 60 70 C47 70 38 61 38 47 C38 33 46 22 60 22 Z";
const BODY = "M22 120 C24 94 40 80 60 80 C80 80 96 94 98 120 Z";
const NECK = "M54 66 L54 82 L66 82 L66 66 Z";
const SKIN = "#f0cda6";

const wash = (d, c, extra = "") => `<path class="wash" d="${d}" fill="${c}" ${extra}/>`;
const line = (d, cls = "ln") => `<path class="${cls}" d="${d}"/>`;
const eyes = (y = 48) => `<circle class="pupil" cx="51" cy="${y}" r="2.2"/><circle class="pupil" cx="69" cy="${y}" r="2.2"/>`;
const MOUTH = {
  smile: "M51 58 C55 63 65 63 69 58",
  grin: "M50 57 C54 65 66 65 70 57 Z",
  frown: "M52 62 C56 58 64 58 68 62",
  flat: "M53 60 L67 60",
  small: "M56 59 C58 61 62 61 64 59"
};

const PEOPLE = {
  ishaan: {
    alt: "Drawing of Ishaan: a small boy with messy hair in a blue school shirt and red tie, paint on his fingertips, letters b, d, p and q floating around his head.",
    draw: () =>
      wash(BODY, "#9cc3e6") + line(BODY) +
      wash(NECK, SKIN) + line(NECK) +
      line("M50 82 L60 92 L70 82") +
      wash("M57 88 L63 88 L65 106 L60 112 L55 106 Z", "#d9482b") + line("M57 88 L63 88 L65 106 L60 112 L55 106 Z") +
      wash(HEAD, SKIN) + line(HEAD) +
      wash("M37 46 C33 30 44 18 60 18 C76 17 88 28 83 46 L80 38 L76 44 L72 34 L66 40 L62 31 L56 39 L50 32 L46 42 L42 36 Z", "#2b2b33") +
      line("M37 46 C33 30 44 18 60 18 C76 17 88 28 83 46 L80 38 L76 44 L72 34 L66 40 L62 31 L56 39 L50 32 L46 42 L42 36 Z") +
      eyes(49) + line(MOUTH.small) +
      line("M90 120 C92 106 96 98 100 90") +
      wash("M95 86 C95 80 105 80 106 86 C107 92 97 94 95 86 Z", SKIN) + line("M95 86 C95 80 105 80 106 86 C107 92 97 94 95 86 Z") +
      `<circle cx="97" cy="80" r="2.6" fill="#d98a1c"/><circle cx="102" cy="78.5" r="2.6" fill="#2a5caa"/><circle cx="106.5" cy="81" r="2.6" fill="#c0352b"/>` +
      `<g class="floaty"><text x="14" y="34" class="ltr" fill="#c0352b">b</text><text x="96" y="30" class="ltr" fill="#2a5caa">d</text><text x="10" y="70" class="ltr" fill="#2a5caa">p</text><text x="22" y="100" class="ltr" fill="#c0352b">q</text></g>`
  },
  nikumbh: {
    alt: "Drawing of Nikumbh, the art teacher: a smiling young man in a flat cap and a bright striped scarf over a mustard shirt.",
    draw: () =>
      wash(BODY, "#efc46f") + line(BODY) +
      wash(NECK, SKIN) + line(NECK) +
      wash(HEAD, SKIN) + line(HEAD) +
      wash("M40 80 Q60 94 80 80 L82 90 Q60 104 38 90 Z", "#d9482b") + line("M40 80 Q60 94 80 80 L82 90 Q60 104 38 90 Z") +
      line("M47 86 L45 95 M56 90 L55 99 M66 90 L67 99", "ln thin") +
      wash("M66 94 L74 120 L64 120 L60 96 Z", "#3f9a5a") + line("M66 94 L74 120 L64 120 L60 96 Z") +
      wash("M36 40 C36 22 50 15 62 15 C76 15 86 25 85 38 C70 33 52 34 36 40 Z", "#2a5caa") + line("M36 40 C36 22 50 15 62 15 C76 15 86 25 85 38 C70 33 52 34 36 40 Z") +
      line("M78 36 Q94 37 99 44 Q88 43 80 41") +
      `<circle cx="60" cy="16" r="3" fill="#d98a1c"/>` +
      eyes(49) + line("M47 43 Q51 41 55 43 M65 43 Q69 41 73 43", "ln thin") + line(MOUTH.grin) +
      `<circle cx="45" cy="56" r="3.5" fill="#c0352b" opacity=".22"/><circle cx="75" cy="56" r="3.5" fill="#c0352b" opacity=".22"/>`
  },
  father: {
    alt: "Drawing of Ishaan's father: a stern man in an office shirt and tie, frowning, holding up a report card covered in red marks.",
    draw: () =>
      wash(BODY, "#e9ebef") + line(BODY) +
      wash(NECK, SKIN) + line(NECK) +
      line("M50 82 L60 92 L70 82") +
      wash("M57 88 L63 88 L65 108 L60 114 L55 108 Z", "#3b4256") + line("M57 88 L63 88 L65 108 L60 114 L55 108 Z") +
      wash(HEAD, SKIN) + line(HEAD) +
      wash("M38 44 C36 28 46 20 60 20 C75 20 85 28 82 44 C78 34 70 29 60 29 C50 29 42 34 38 44 Z", "#2b2b33") + line("M38 44 C36 28 46 20 60 20 C75 20 85 28 82 44 C78 34 70 29 60 29 C50 29 42 34 38 44 Z") +
      eyes(50) + line("M45 41 L56 45 M75 41 L64 45") +
      wash("M51 56 Q60 52 69 56 Q60 59 51 56 Z", "#2b2b33") + line(MOUTH.frown) +
      wash("M70 84 L106 82 L108 114 L72 116 Z", "#fffdf6") + line("M70 84 L106 82 L108 114 L72 116 Z") +
      line("M76 92 L100 91 M76 99 L96 98 M76 106 L99 105", "ln thin") +
      line("M82 94 L92 104 M92 94 L82 104", "red") + `<ellipse cx="99" cy="107" rx="7" ry="5" class="red"/>`
  },
  teacher: {
    alt: "Drawing of a strict schoolteacher: hair in a tight bun, glasses, a firm straight mouth, holding a long ruler and a red pen.",
    draw: () =>
      wash(BODY, "#c98aa0") + line(BODY) +
      wash(NECK, SKIN) + line(NECK) +
      wash(HEAD, SKIN) + line(HEAD) +
      wash("M38 46 C36 28 46 21 60 21 C74 21 84 28 82 46 C78 34 70 30 60 30 C50 30 42 34 38 46 Z", "#2b2b33") + line("M38 46 C36 28 46 21 60 21 C74 21 84 28 82 46 C78 34 70 30 60 30 C50 30 42 34 38 46 Z") +
      `<circle cx="60" cy="15" r="8" fill="#2b2b33"/>` +
      eyes(49) + `<circle class="ln" cx="51" cy="49" r="6.5"/><circle class="ln" cx="69" cy="49" r="6.5"/>` + line("M57.5 49 L62.5 49") +
      line("M44 39 L56 41 M76 39 L64 41") + line(MOUTH.flat) +
      wash("M12 112 L42 64 L48 68 L18 116 Z", "#e7cf8e") + line("M12 112 L42 64 L48 68 L18 116 Z") +
      line("M20 104 L23 106 M25 96 L28 98 M30 88 L33 90 M35 80 L38 82", "ln thin") +
      line("M92 118 L106 84", "red thick") + line("M104 88 L108 78", "ln")
  }
};

export function portrait(who) {
  const p = PEOPLE[who];
  if (!p) return null;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 120 120");
  svg.setAttribute("class", "portrait");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", p.alt);
  svg.innerHTML = p.draw();
  return svg;
}

// Real photos, freely licensed (CC BY 3.0, Bollywood Hungama via Wikimedia Commons), of the actors who played
// Ishaan and Nikumbh. Credited in the last section and the README. Everyone else stays drawn.
const PHOTOS = {
  ishaan: { src: "assets/photos/ishaan-darsheel-safary.webp", alt: "Darsheel Safary, who played Ishaan, in 2008, smiling in a red cap." },
  nikumbh: { src: "assets/photos/nikumbh-aamir-khan.webp", alt: "Aamir Khan, who played Mr Nikumbh, in 2008." }
};

// Fill every <figure class="cameo" data-who="..."> on the page.
export function mountCameos() {
  document.querySelectorAll(".cameo[data-who]").forEach(fig => {
    const whos = fig.dataset.who.split(" ");
    const box = document.createElement("div");
    box.className = "cameo-art";
    whos.forEach(w => {
      if (w === "meera" || w === "aarav") {
        const name = w[0].toUpperCase() + w.slice(1);
        const f = face(name);
        f.setAttribute("role", "img");
        f.removeAttribute("aria-hidden");
        f.setAttribute("aria-label", `Drawing of ${name}, one of the two students you play in section 3.`);
        box.append(f);
      } else if (PHOTOS[w]) {
        const img = document.createElement("img");
        img.className = "portrait photo";
        img.src = PHOTOS[w].src; img.alt = PHOTOS[w].alt;
        img.loading = "lazy"; img.decoding = "async";
        box.append(img);
      } else {
        const s = portrait(w);
        if (s) box.append(s);
      }
    });
    fig.prepend(box);
  });
}

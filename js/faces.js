// Small hand-drawn portraits for the students in section 3. Inline SVG, no images.
// Each face is a few wobbly strokes on purpose: it should look drawn in a margin.

const NS = "http://www.w3.org/2000/svg";

const HEAD = "M32 15 C44 14 51 23 50 35 C49 47 41 54 32 54 C22 54 14 47 14 35 C14 23 21 15 32 15 Z";
const EYES = '<circle class="eye" cx="25.5" cy="35" r="1.9"/><circle class="eye" cx="38.5" cy="35" r="1.9"/>';
const CHEEKS = '<circle class="cheek" cx="21" cy="42" r="3.2"/><circle class="cheek" cx="43" cy="42" r="3.2"/>';

const PARTS = {
  // two plaits and a small compass-point hair clip: she takes things apart
  Meera: {
    back: '<path class="hair" d="M15 34 C10 44 12 56 9 62 L15 62 C17 54 16 46 18 40 Z"/><path class="hair" d="M49 34 C54 44 52 56 55 62 L49 62 C47 54 48 46 46 40 Z"/>',
    hair: '<path class="hair" d="M14 34 C12 20 22 11 33 12 C44 12 53 20 50 34 C46 26 40 22 32 21 C25 22 18 26 14 34 Z"/>',
    face: '<path class="line" d="M27 45 C30 48 35 48 37 45"/>',
    extra: '<path class="accent" d="M42 17 l4 -5 l1 6 z"/>'
  },
  // neat side parting, round glasses: likes knowing exactly what is wanted
  Aarav: {
    back: "",
    hair: '<path class="hair" d="M14 32 C13 19 23 12 34 13 C45 14 51 22 50 31 C44 25 36 22 26 24 C21 25 17 28 14 32 Z"/><path class="line" d="M26 15 C24 19 23 21 24 24" stroke="#f6efdf"/>',
    face: '<circle class="line" cx="25.5" cy="35" r="5"/><circle class="line" cx="38.5" cy="35" r="5"/><path class="line" d="M30.5 35 h3"/><path class="line" d="M28 46 C31 47.5 34 47.5 36 46"/>',
    extra: ""
  },
  // hair everywhere, a pencil behind the ear: solves things sideways
  Kabir: {
    back: "",
    hair: '<path class="hair" d="M13 33 L11 24 L17 26 L16 16 L23 21 L26 11 L31 19 L36 10 L39 19 L46 13 L45 22 L53 21 L50 29 L52 34 C46 26 39 22 32 22 C24 22 18 26 13 33 Z"/>',
    face: '<path class="line" d="M26 45 C29 49 35 48 38 44"/>',
    extra: '<path class="accent" d="M48 26 L58 14"/>'
  },
  // high ponytail, steady small smile
  Isha: {
    back: '<path class="hair" d="M44 14 C54 10 60 18 56 28 C55 22 51 19 46 19 Z"/>',
    hair: '<path class="hair" d="M14 33 C13 20 22 12 33 12 C44 12 52 20 50 33 C47 26 41 21 32 21 C24 21 17 26 14 33 Z"/>',
    face: '<path class="line" d="M28 45 C30 47 34 47 36 45"/>',
    extra: ""
  }
};

export function face(name, size = "") {
  const p = PARTS[name] || PARTS.Kabir;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("class", ("face " + size).trim());
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = p.back +
    `<path class="skin" d="${HEAD}"/><path class="line" d="${HEAD}"/>` +
    p.hair + EYES + CHEEKS + p.face + p.extra;
  return svg;
}

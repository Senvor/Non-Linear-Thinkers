export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export const median = a => {
  const b = [...a].sort((x, y) => x - y);
  return b[Math.floor(b.length / 2)];
};
export const isNonLinear = s => s.style >= 0.5;

const bell = rand => (rand() + rand() + rand()) / 3;

export function makeStudents(n = 100, seed = 7) {
  const rand = makeRng(seed);
  const list = [];
  for (let i = 0; i < n; i++) {
    const nonLinear = rand() < 0.45;
    const style = nonLinear ? 0.6 + rand() * 0.35 : 0.05 + rand() * 0.35;
    const understanding = clamp(0.25 + bell(rand) * 0.7);
    const recall = clamp(0.3 * understanding + 0.25 * (1 - style) + 0.25 * rand() + 0.1);
    const speed = clamp(0.3 + bell(rand) * 0.5);
    list.push({ id: i, style, understanding, recall, speed });
  }
  return list;
}

export const TODAY = { keywordShare: 0.6, time: 0.85, openness: 0.25, coaching: 40, partialCredit: false };

export function scoreStudent(s, rules, rand = Math.random) {
  const need = 0.7 + 0.2 * s.style - 0.5 * (s.speed - 0.5);
  const attempted = clamp(rules.time / need);

  const boost = 0.35 * (1 - Math.exp(-rules.coaching / 30));
  const recall = clamp(s.recall + boost * (1 - 0.5 * s.style));

  const penalty = s.style * (1 - rules.openness) * 0.35 * (rules.partialCredit ? 0.3 : 1);
  const originality = 0.1 * rules.openness * s.style;
  const method = clamp(s.understanding * (1 - penalty) + originality);

  const raw = rules.keywordShare * recall + (1 - rules.keywordShare) * method;
  const noise = (rand() - 0.5) * 2 * (0.02 + 0.06 * rules.openness);
  return clamp(attempted * raw + noise) * 100;
}

export function runClass(students, rules, seed = 1) {
  const rand = makeRng(seed);
  const rows = students.map(s => ({ s, score: scoreStudent(s, rules, rand) }));
  rows.sort((a, b) => b.score - a.score);
  const med = median(students.map(s => s.understanding));
  const weakFrom = Math.floor(rows.length * 0.7);
  rows.forEach((r, i) => {
    r.rank = i;
    r.weak = i >= weakFrom;
    r.mislabelled = r.weak && r.s.understanding > med;
  });
  return rows;
}

export function summary(rows) {
  const lin = rows.filter(r => !isNonLinear(r.s)).map(r => r.score);
  const non = rows.filter(r => isNonLinear(r.s)).map(r => r.score);
  return {
    topNonLinear: rows.slice(0, 20).filter(r => isNonLinear(r.s)).length,
    weak: rows.filter(r => r.weak).length,
    mislabelled: rows.filter(r => r.mislabelled).length,
    avgLinear: mean(lin),
    avgNonLinear: mean(non)
  };
}

export function pearson(xs, ys) {
  const mx = mean(xs), my = mean(ys);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}

// ---- "Someone like you" ----
// A virtual student built from the reader's place on the line-to-web scale.
// We assume they understand the topic a bit better than the class median (0.7),
// so any low rank comes from the marking, not from what they know.
export function youStudent(scale) {
  const style = clamp(0.05 + 0.9 * scale);
  const understanding = 0.7;
  return {
    id: "you", style, understanding,
    recall: clamp(0.3 * understanding + 0.25 * (1 - style) + 0.125 + 0.1),
    speed: 0.55
  };
}

// Rank (1 = top) of a score among a list of scores.
export const rankOf = (score, scores) => 1 + scores.filter(x => x > score).length;

export function rankYou(scale, students, rules, seed = 1) {
  const rows = runClass(students, rules, seed);
  const you = scoreStudent(youStudent(scale), rules, () => 0.5);
  return rankOf(you, rows.map(r => r.score));
}

// ---- The pipeline (Class 10 boards -> stream -> entrance) ----
// prep = practice at reproducing the expected answer; und = real understanding (both 0-100).
// A gate's mark mixes them: kw is how much of the mark comes from exact keywords and steps.
export const PIPE_RULES = { boardsKw: 0.7, streamCut: 60, entranceKw: 0.85, seatCut: 70, scienceBoost: 8 };

export const gateMark = (prep, und, kw) => Math.round(clamp((kw * prep + (1 - kw) * und) / 100) * 100);

// p = { prepB, undB, prepE, undE }: state at boards time and at entrance time (before any stream bonus)
export function runPipeline(p, rules = PIPE_RULES) {
  const boards = gateMark(p.prepB, p.undB, rules.boardsKw);
  const science = boards >= rules.streamCut;
  const entrance = gateMark(Math.min(100, p.prepE + (science ? rules.scienceBoost : 0)), p.undE, rules.entranceKw);
  return { boards, science, entrance, seat: entrance >= rules.seatCut };
}

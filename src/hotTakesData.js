// ── Hot Takes Night: questions and scoring ────────────────────────────────────
// Each pair is one principle asked twice: once aimed at men, once at women,
// each time in the form that really applies to that gender (his finances,
// her housework, and so on). Round 1 asks one version of every pair; Round 2
// asks the twin, in a different order. Logic = the same answer both times.
// A "double standard" = answering the two versions differently.

export const PAIRS = [
  { id: "headofhome", topic: "Who heads the home",
    a: { text: "A wife earns more than her husband, makes the better decisions and provides for the family. Should she be the head of the home?", yesFavors: "W" },
    b: { text: "A husband earns more than his wife, makes the better decisions and provides for the family. Should he be the head of the home?", yesFavors: "M" } },
  { id: "bodycount", topic: "Body count vs bank account",
    a: { text: "Is it fair for a man to reject a woman just because of her body count?", yesFavors: "M" },
    b: { text: "Is it fair for a woman to reject a man just because he’s broke?", yesFavors: "W" } },
  { id: "broke", topic: "Investing with no guarantee",
    a: { text: "Should a woman agree to build with a broke man, with no guarantee he’ll stay loyal once he makes it?", yesFavors: "M" },
    b: { text: "Should a man sponsor his girlfriend’s education or japa, with no guarantee she’ll stay loyal once she makes it?", yesFavors: "W" } },
  { id: "cheat", topic: "Forgiving a cheater",
    a: { text: "A husband cheated once, but he is otherwise a great father and provider. Should his wife forgive him and stay?", yesFavors: "M" },
    b: { text: "A wife cheated once, but she is otherwise a great mother and provider. Should her husband forgive her and stay?", yesFavors: "W" } },
  { id: "tradition", topic: "Selective traditionalism",
    a: { text: "A man can’t fully provide, but he still wants a traditional wife who cooks, cleans and submits. Is that fair?", yesFavors: "M" },
    b: { text: "A woman won’t cook or clean, but she still wants a traditional husband who pays for everything. Is that fair?", yesFavors: "W" } },
  { id: "phone", topic: "Checking their phone",
    a: { text: "Should a husband have the right to go through his wife’s phone whenever he wants?", yesFavors: "M" },
    b: { text: "Should a wife have the right to go through her husband’s phone whenever she wants?", yesFavors: "W" } },
  { id: "upkeep", topic: "Upkeep vs wife duties",
    a: { text: "Should a boyfriend pay for his girlfriend’s hair, nails and upkeep before marriage?", yesFavors: "W" },
    b: { text: "Should a girlfriend cook, clean and do her boyfriend’s laundry before marriage?", yesFavors: "M" } },
  { id: "jobless", topic: "Stopped doing their part",
    a: { text: "A husband has refused to look for work for three years and his wife now pays for everything. Is she justified in leaving him?", yesFavors: "W" },
    b: { text: "A wife has refused to cook, clean or care for the home for three years and her husband now does everything. Is he justified in leaving her?", yesFavors: "M" } },
  { id: "career", topic: "Sacrificing a career",
    a: { text: "Should a wife give up her career to raise the children?", yesFavors: "M" },
    b: { text: "Should a husband turn down a big promotion in another city so his wife can keep her career?", yesFavors: "W" } },
  { id: "stepchild", topic: "A child from before",
    a: { text: "Should a man be expected to accept and raise his partner’s child from a previous relationship?", yesFavors: "W" },
    b: { text: "Should a woman be expected to accept and raise her partner’s child from a previous relationship?", yesFavors: "M" } },
  { id: "tenyears", topic: "The ten-year partner",
    a: { text: "A woman supported her broke boyfriend for ten years. Now he is rich and wants to marry someone else. Does he owe her marriage?", yesFavors: "W" },
    b: { text: "A man supported his broke girlfriend for ten years. Now she is rich and wants to marry someone else. Does she owe him marriage?", yesFavors: "M" } },
  { id: "crying", topic: "Not fitting the script",
    a: { text: "Is a man less attractive if he cries in front of his partner?", yesFavors: "W" },
    b: { text: "Is a woman less attractive if she’s loud, outspoken and always argues back?", yesFavors: "M" } },
];

// Which version goes in Round 1 (mixed so Round 1 is about men and women equally).
const R1_VERSION = ["a", "a", "a", "a", "b", "a", "b", "a", "b", "a", "a", "b"];
// Round 2 order, so a mirror never comes straight after its original.
const R2_ORDER = [7, 3, 11, 0, 9, 5, 1, 10, 4, 8, 2, 6];

export const ROUND1 = PAIRS.map((p, i) => ({ qid: `${p.id}_${R1_VERSION[i]}`, pair: p.id, v: R1_VERSION[i], text: p[R1_VERSION[i]].text }));
export const ROUND2 = R2_ORDER.map(i => {
  const p = PAIRS[i]; const v = R1_VERSION[i] === "a" ? "b" : "a";
  return { qid: `${p.id}_${v}`, pair: p.id, v, text: p[v].text };
});

export const DOUBLE_STANDARD_THRESHOLD = 3; // 3+ double standards out of 12 = "chose emotion over logic"
export const TIE_MARGIN = 0.5;              // averages closer than this = tie

const round1 = x => Math.round(x * 10) / 10;
const ok = v => v === "yes" || v === "no"; // "skip" = ran out of time, counts as unanswered

export function scorePerson(r) {
  const ans = r.answers || {};
  let complete = 0, flips = 0, favM = 0, favW = 0;
  const flipped = {};
  for (const p of PAIRS) {
    const A = ans[`${p.id}_a`], B = ans[`${p.id}_b`];
    if (!ok(A) || !ok(B)) continue;
    complete++;
    if (A !== B) {
      flips++; flipped[p.id] = true;
      const favored = A === "yes" ? p.a.yesFavors : p.b.yesFavors;
      if (favored === "M") favM++; else favW++;
    }
  }
  const ownSide = r.gender === "M" ? favM : r.gender === "W" ? favW : 0;
  // Scale to "out of 12" so people who missed a question are judged fairly.
  const scaled = complete ? (flips / complete) * PAIRS.length : 0;
  return { complete, flips, scaled, favM, favW, ownSide, flipped };
}

export function computeResults(responses) {
  const people = responses.filter(r => (r.gender === "M" || r.gender === "W"));
  const scored = people.map(r => ({ r, s: scorePerson(r) })).filter(x => x.s.complete > 0);
  const group = g => {
    const xs = scored.filter(x => x.r.gender === g);
    const n = xs.length;
    const avg = n ? xs.reduce((t, x) => t + x.s.scaled, 0) / n : 0;
    const emotional = xs.filter(x => x.s.scaled >= DOUBLE_STANDARD_THRESHOLD).length;
    const flips = xs.reduce((t, x) => t + x.s.flips, 0);
    const own = xs.reduce((t, x) => t + x.s.ownSide, 0);
    const ratingN = xs.filter(x => Number(x.r.rating) > 0);
    const rating = ratingN.length ? ratingN.reduce((t, x) => t + Number(x.r.rating), 0) / ratingN.length : 0;
    const perPair = {};
    for (const p of PAIRS) {
      const done = xs.filter(x => ok(x.r.answers?.[`${p.id}_a`]) && ok(x.r.answers?.[`${p.id}_b`]));
      perPair[p.id] = done.length ? Math.round(100 * done.filter(x => x.s.flipped[p.id]).length / done.length) : null;
    }
    return { n, avg: round1(avg), emotional, flips, ownPct: flips ? Math.round(100 * own / flips) : null, rating: round1(rating), perPair };
  };
  const M = group("M"), W = group("W");
  let verdict = "tie", winner = null;
  if (!M.n || !W.n) verdict = "waiting";
  else if (Math.abs(M.avg - W.avg) >= TIE_MARGIN) { verdict = "winner"; winner = M.avg > W.avg ? "M" : "W"; }
  const predictions = { M: 0, W: 0, same: 0 };
  people.forEach(r => { if (predictions[r.prediction] !== undefined) predictions[r.prediction]++; });
  const confidentButEmotional = scored.filter(x => Number(x.r.rating) >= 8 && x.s.scaled >= DOUBLE_STANDARD_THRESHOLD).length;
  // Room-wide "yes" rate on each version, for the reveal.
  const yesRate = {};
  for (const p of PAIRS) for (const v of ["a", "b"]) {
    const qid = `${p.id}_${v}`;
    const got = people.filter(r => ok(r.answers?.[qid]));
    yesRate[qid] = got.length ? Math.round(100 * got.filter(r => r.answers[qid] === "yes").length / got.length) : null;
  }
  return { M, W, verdict, winner, gap: round1(Math.abs(M.avg - W.avg)), predictions, confidentButEmotional, yesRate, total: people.length };
}

// Fake room for rehearsing. Everyone gets a random tendency to flip toward
// their own side, the same range for men and women, so no verdict is baked in.
export function simulateRoom(nMen = 15, nWomen = 15) {
  const out = [];
  const make = gender => {
    const bias = Math.random() * 0.45;
    const answers = {};
    for (const p of PAIRS) {
      const base = Math.random() < 0.5 ? "yes" : "no";
      answers[`${p.id}_a`] = base;
      let other = base;
      if (Math.random() < bias) {
        // flip in the direction that favours the person's own gender
        other = p.b.yesFavors === gender ? "yes" : "no";
        answers[`${p.id}_a`] = p.a.yesFavors === gender ? "yes" : "no";
      }
      answers[`${p.id}_b`] = other;
    }
    return { gender, prediction: ["M", "W", "same"][Math.floor(Math.random() * 3)], rating: 3 + Math.floor(Math.random() * 8), answers };
  };
  for (let i = 0; i < nMen; i++) out.push(make("M"));
  for (let i = 0; i < nWomen; i++) out.push(make("W"));
  return out;
}

// ── Hot Takes Night: questions and scoring ────────────────────────────────────
// Each pair is one hot take asked twice: once about a man, once about a woman.
// Round 1 asks one version of every pair; Round 2 asks the mirror version,
// in a different order. Logic = giving the same answer both times.
// A "double standard" = answering the two versions differently.

export const PAIRS = [
  { id: "rent", topic: "Who pays the rent",
    a: { text: "A husband earns ₦5 million a month. His wife earns ₦300,000. Should he pay the rent alone?", yesFavors: "W" },
    b: { text: "A wife earns ₦5 million a month. Her husband earns ₦300,000. Should she pay the rent alone?", yesFavors: "M" } },
  { id: "cook", topic: "Cooking after work",
    a: { text: "A husband and wife both work full-time and get home at the same time. Should the wife be the one expected to cook?", yesFavors: "M" },
    b: { text: "A husband and wife both work full-time and get home at the same time. Should the husband be the one expected to cook?", yesFavors: "W" } },
  { id: "cantcook", topic: "Can’t cook",
    a: { text: "A woman cannot cook at all. Is she unprepared for marriage?", yesFavors: "M" },
    b: { text: "A man cannot cook at all. Is he unprepared for marriage?", yesFavors: "W" } },
  { id: "finalsay", topic: "Pays the bills, gets the final say",
    a: { text: "A husband pays 100% of the household bills. Should he get the final say on big decisions?", yesFavors: "M" },
    b: { text: "A wife pays 100% of the household bills. Should she get the final say on big decisions?", yesFavors: "W" } },
  { id: "allowance", topic: "Monthly allowance",
    a: { text: "Should a boyfriend give his girlfriend a monthly allowance before marriage?", yesFavors: "W" },
    b: { text: "Should a girlfriend give her boyfriend a monthly allowance before marriage?", yesFavors: "M" } },
  { id: "blacktax", topic: "Black tax for the in-laws",
    a: { text: "Should a wife be expected to send money to her husband’s extended family?", yesFavors: "M" },
    b: { text: "Should a husband be expected to send money to his wife’s extended family?", yesFavors: "W" } },
  { id: "relatives", topic: "Relatives moving in",
    a: { text: "Should a husband need his wife’s permission before inviting his relatives to stay in their house?", yesFavors: "W" },
    b: { text: "Should a wife need her husband’s permission before inviting her relatives to stay in their house?", yesFavors: "M" } },
  { id: "cheat", topic: "Forgiving a cheater",
    a: { text: "A husband cheated once, but he is otherwise a great father and provider. Should his wife forgive him and stay?", yesFavors: "M" },
    b: { text: "A wife cheated once, but she is otherwise a great mother and provider. Should her husband forgive her and stay?", yesFavors: "W" } },
  { id: "past", topic: "Past partners, virgin spouse",
    a: { text: "A man has had several past sexual partners but insists his wife must be a virgin. Is that fair?", yesFavors: "M" },
    b: { text: "A woman has had several past sexual partners but insists her husband must be a virgin. Is that fair?", yesFavors: "W" } },
  { id: "japa", topic: "The Japa sacrifice",
    a: { text: "A husband spent his life savings relocating his wife to the UK. Two years later she is independent and wants a divorce because she has been unhappy for years. Should she stay because of what he sacrificed?", yesFavors: "M" },
    b: { text: "A wife spent her life savings relocating her husband to the UK. Two years later he is independent and wants a divorce because he has been unhappy for years. Should he stay because of what she sacrificed?", yesFavors: "W" } },
  { id: "tenyears", topic: "The ten-year partner",
    a: { text: "A woman supported her broke boyfriend for ten years. Now he is rich and wants to marry someone else. Does he owe her marriage?", yesFavors: "W" },
    b: { text: "A man supported his broke girlfriend for ten years. Now she is rich and wants to marry someone else. Does she owe him marriage?", yesFavors: "M" } },
  { id: "sponsored", topic: "The sponsored degree",
    a: { text: "A husband paid for his wife’s degree and supported her for seven years. Now she earns five times what he earns and wants to split every bill 50/50. Is that fair?", yesFavors: "W" },
    b: { text: "A wife paid for her husband’s degree and supported him for seven years. Now he earns five times what she earns and wants to split every bill 50/50. Is that fair?", yesFavors: "M" } },
];

// Which version goes in Round 1 (mixed so Round 1 is about men and women equally).
const R1_VERSION = ["a", "a", "a", "b", "a", "a", "a", "b", "b", "b", "a", "a"];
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

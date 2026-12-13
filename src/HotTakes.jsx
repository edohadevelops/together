import { useState, useEffect, useCallback, useMemo } from "react";
import { PAIRS, ROUND1, ROUND2, computeResults, simulateRoom, DOUBLE_STANDARD_THRESHOLD } from "./hotTakesData.js";

// ── Hot Takes Night ───────────────────────────────────────────────────────────
// Host screen:  /?ht=host            (the projector: slides, live counts, verdict)
// Phones:       /?ht=play&s=CODE     (everyone answers here)
// Data lives in together_data under keys ht_<CODE>_state and ht_<CODE>_r_<id>.

const SUPA_URL = "https://sonbphyeomzzcdyuiotl.supabase.co";
const SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNvbmJwaHllb216emNkeXVpb3RsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyMzkxMjksImV4cCI6MjA4ODgxNTEyOX0.CtcZAFtqCQUOrzPBfhSfN5BZ1EQDJFVxa-FsjMX5IRg";
const H = { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, "Content-Type": "application/json" };

const parse = v => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return null; } };
async function put(key, value) {
  try {
    await fetch(`${SUPA_URL}/rest/v1/together_data`, {
      method: "POST", headers: { ...H, Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ key, value: JSON.stringify(value), updated_at: new Date().toISOString() }),
    });
    return true;
  } catch { return false; }
}
async function get(key) {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/together_data?key=eq.${encodeURIComponent(key)}&select=value`, { headers: H });
    const d = await r.json();
    return Array.isArray(d) && d.length ? parse(d[0].value) : null;
  } catch { return null; }
}
async function list(prefix) {
  try {
    const r = await fetch(`${SUPA_URL}/rest/v1/together_data?key=like.${encodeURIComponent(prefix)}*&select=key,value&limit=1000`, { headers: H });
    const d = await r.json();
    return Array.isArray(d) ? d.filter(x => x.key.startsWith(prefix)).map(x => parse(x.value)).filter(Boolean) : [];
  } catch { return []; }
}

const C = { dark: "#1A1423", card: "#2A2136", light: "#FBF6EF", soft: "#D9CFE0", muted: "#A99DB5", hot: "#F26B38", hotText: "#F2894F", blue: "#6CB4E8" };
const HEAD = "'Oswald', Arial, sans-serif";
const BODY = "'Rubik', Arial, sans-serif";

function useFonts() {
  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Oswald:wght@400..700&family=Rubik:wght@400..700&display=swap";
    document.head.appendChild(l);
    document.title = "Hot Takes Night";
    document.body.style.margin = "0";
    document.body.style.background = C.dark;
    return () => l.remove();
  }, []);
}

const newCode = () => Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 24)]).join("");
const genderWord = g => (g === "M" ? "men" : "women");

// ── Slides ────────────────────────────────────────────────────────────────────
const SLIDES = [
  { type: "title" },
  { type: "join" },
  { type: "take" },
  { type: "rules" },
  { type: "profile" },
  { type: "round", n: 1 },
  ...ROUND1.map((q, i) => ({ type: "q", q, num: i + 1 })),
  { type: "round", n: 2 },
  ...ROUND2.map((q, i) => ({ type: "q", q, num: ROUND1.length + i + 1 })),
  { type: "done" },
  { type: "reveal" },
  { type: "logic" },
  { type: "results" },
  { type: "breakdown" },
  { type: "predictions" },
  { type: "fineprint" },
  { type: "close" },
];
const FIRST_RESULT = SLIDES.findIndex(s => s.type === "reveal");
const TOTAL_Q = ROUND1.length + ROUND2.length;

// ── Entry ─────────────────────────────────────────────────────────────────────
export default function HotTakes() {
  useFonts();
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("ht");
  return mode === "host" ? <Host /> : <Player initialCode={(params.get("s") || "").toUpperCase()} />;
}

// ── Host (projector) ──────────────────────────────────────────────────────────
function Host() {
  // Start or resume an event
  const [code, setCode] = useState(() => {
    let c = localStorage.getItem("ht_host_code");
    if (!c) { c = newCode(); localStorage.setItem("ht_host_code", c); }
    return c;
  });
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState([]);
  const [simulated, setSimulated] = useState(null);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    if (!code) return;
    let alive = true;
    get(`ht_${code}_state`).then(s => { if (alive && s && Number.isInteger(s.i)) setIdx(s.i); });
    return () => { alive = false; };
  }, [code]);

  const go = useCallback(i => {
    const n = Math.max(0, Math.min(SLIDES.length - 1, i));
    setIdx(n);
    if (code) put(`ht_${code}_state`, { i: n, t: Date.now() });
  }, [code]);

  useEffect(() => {
    const onKey = e => {
      if (["ArrowRight", " ", "PageDown", "Enter"].includes(e.key)) { e.preventDefault(); go(idx + 1); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(idx - 1); }
      if (e.key === "f") document.documentElement.requestFullscreen?.();
      if (e.key === "h") setShowControls(v => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, go]);

  // Poll everyone's answers
  useEffect(() => {
    if (!code) return;
    let alive = true;
    const load = () => list(`ht_${code}_r_`).then(r => { if (alive) setResponses(r); });
    load();
    const t = setInterval(load, 3000);
    return () => { alive = false; clearInterval(t); };
  }, [code]);

  const data = simulated || responses;
  const results = useMemo(() => computeResults(data), [data]);
  const slide = SLIDES[idx];
  const joinUrl = `${window.location.origin}${window.location.pathname}?ht=play&s=${code}`;

  const startNew = () => {
    if (!window.confirm("Start a brand new event? The current code and answers will no longer show here.")) return;
    const c = newCode();
    localStorage.setItem("ht_host_code", c);
    setCode(c); setIdx(0); setResponses([]); setSimulated(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: slide.type === "take" || slide.type === "logic" ? C.hot : C.dark, color: C.soft, fontFamily: BODY, display: "flex", flexDirection: "column" }}>
      {simulated && <div style={{ background: C.blue, color: C.dark, textAlign: "center", padding: "6px", fontWeight: 600 }}>SIMULATED ROOM: 30 fake people. Turn off before the real event.</div>}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "5vh 7vw" }}>
        <HostSlide slide={slide} code={code} joinUrl={joinUrl} data={data} results={results} />
      </div>
      {showControls && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 16px", background: "#120E18", fontSize: 14, flexWrap: "wrap" }}>
          <button style={btn()} onClick={() => go(idx - 1)}>← Back</button>
          <button style={btn(true)} onClick={() => go(idx + 1)}>Next →</button>
          <span style={{ color: C.muted }}>Slide {idx + 1} / {SLIDES.length} · Code <b style={{ color: C.light }}>{code}</b> · {responses.length} joined</span>
          <span style={{ flex: 1 }} />
          <button style={btn()} onClick={() => go(FIRST_RESULT)}>Jump to results</button>
          <button style={btn()} onClick={() => setSimulated(s => (s ? null : simulateRoom()))}>{simulated ? "Stop simulation" : "Simulate 30 people"}</button>
          <button style={btn()} onClick={() => window.open(joinUrl, "_blank")}>Open a phone view</button>
          <button style={btn()} onClick={startNew}>New event</button>
          <span style={{ color: C.muted }}>Keys: → next, ← back, F fullscreen, H hide bar</span>
        </div>
      )}
    </div>
  );
}

function btn(primary) {
  return { padding: "8px 14px", borderRadius: 8, border: `1px solid ${primary ? C.hot : "#3A2F48"}`, background: primary ? C.hot : "transparent", color: primary ? C.dark : C.soft, fontWeight: 600, cursor: "pointer", fontFamily: BODY };
}

const eyebrow = (color = C.hotText) => ({ fontSize: "clamp(14px,1.4vw,26px)", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color, margin: "0 0 2vh" });
const h1 = (color = C.light) => ({ fontFamily: HEAD, fontSize: "clamp(40px,7vw,140px)", lineHeight: 1, fontWeight: 700, textTransform: "uppercase", margin: 0, color });
const h2 = (color = C.light) => ({ fontFamily: HEAD, fontSize: "clamp(30px,4vw,80px)", lineHeight: 1.05, fontWeight: 600, margin: "0 0 3vh", color });
const lead = (color = C.soft) => ({ fontSize: "clamp(18px,2.2vw,44px)", lineHeight: 1.35, margin: 0, color });
const card = { background: C.card, borderRadius: 20, padding: "3vh 2vw", flex: 1 };
const big = (color = C.hotText) => ({ fontFamily: HEAD, fontSize: "clamp(36px,5vw,110px)", lineHeight: 1, fontWeight: 700, color, margin: "0 0 1vh" });

function HostSlide({ slide, code, joinUrl, data, results }) {
  const answered = slide.type === "q" ? data.filter(r => r.answers?.[slide.q.qid]).length : 0;
  switch (slide.type) {
    case "title":
      return (<div>
        <p style={eyebrow()}>Hot Takes Night · A live social experiment</p>
        <h1 style={h1()}>Who acts on<br />emotion?</h1>
        <p style={{ ...lead(), marginTop: "4vh", maxWidth: "60vw" }}>Men or women. Tonight we don’t just argue it. We test it, all of us, live.</p>
      </div>);
    case "join":
      return (<div style={{ display: "flex", gap: "5vw", alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 300 }}>
          <p style={eyebrow()}>Phones out</p>
          <h2 style={h2()}>Join on your phone</h2>
          <p style={lead()}>Scan the code, or go to</p>
          <p style={{ ...lead(C.light), fontWeight: 600, wordBreak: "break-all", margin: "1vh 0 3vh" }}>{joinUrl}</p>
          <p style={lead()}>Event code: <span style={{ fontFamily: HEAD, color: C.hotText, fontSize: "1.6em", letterSpacing: "0.1em" }}>{code}</span></p>
          <p style={{ ...lead(C.muted), marginTop: "3vh" }}>{data.length} {data.length === 1 ? "person has" : "people have"} joined</p>
        </div>
        <div style={{ background: C.light, padding: 20, borderRadius: 20 }}>
          <img alt={`QR code to join event ${code}`} width="320" height="320" style={{ display: "block", width: "min(28vw,320px)", height: "auto" }}
            src={`https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=0&data=${encodeURIComponent(joinUrl)}`} />
        </div>
      </div>);
    case "take":
      return (<div>
        <p style={eyebrow(C.dark)}>Tonight’s hot take</p>
        <h2 style={{ ...h2(C.dark), fontSize: "clamp(36px,5.5vw,110px)" }}>“Women act on emotion more than men do.”</h2>
        <p style={{ ...lead(C.dark), maxWidth: "70vw" }}>We’ll answer 24 of the hottest takes on money, marriage and relationships. Somewhere in your answers is the truth about who lets feelings win. We’ll show you how at the end.</p>
      </div>);
    case "rules":
      return (<div>
        <p style={eyebrow()}>Before anyone gets heated</p>
        <h2 style={h2()}>Ground rules</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2vw" }}>
          {[["It’s anonymous", "No names. Only results for whole groups go on screen."],
            ["Say what you really believe", "There are no right or wrong opinions tonight. Answer honestly."],
            ["Attack ideas, not people", "Challenge the take as hard as you like. Never a person."],
            ["You can skip", "Don’t want to answer one? Just wait for the next."]].map(([t, b]) => (
            <div key={t} style={card}><p style={{ ...lead(C.light), fontWeight: 600, marginBottom: "1vh" }}>{t}</p><p style={lead()}>{b}</p></div>))}
        </div>
      </div>);
    case "profile":
      return (<div>
        <p style={eyebrow()}>On your phone now</p>
        <h2 style={h2()}>Three quick questions</h2>
        <p style={lead()}>1. Are you a man or a woman?</p>
        <p style={lead()}>2. Prediction: who will act more on emotion tonight?</p>
        <p style={lead()}>3. How logical are you, from 1 to 10?</p>
        <p style={{ ...lead(C.muted), marginTop: "4vh" }}>{data.filter(r => r.gender).length} of {data.length} done</p>
      </div>);
    case "round":
      return (<div>
        <p style={eyebrow()}>Round {slide.n} of 2</p>
        <h1 style={h1()}>{slide.n === 1 ? "Hot takes" : "More hot takes"}</h1>
        <p style={{ ...lead(), marginTop: "4vh" }}>12 questions. Yes or no. Answer on your phone as each one appears.</p>
      </div>);
    case "q":
      return (<div>
        <p style={eyebrow()}>Hot take {slide.num} of {TOTAL_Q}</p>
        <p style={{ fontFamily: HEAD, fontWeight: 600, fontSize: slide.q.text.length > 160 ? "clamp(26px,3.2vw,64px)" : "clamp(30px,4vw,80px)", lineHeight: 1.15, color: C.light, margin: 0, maxWidth: "80vw" }}>{slide.q.text}</p>
        <div style={{ display: "flex", gap: "2vw", marginTop: "6vh", alignItems: "center" }}>
          <span style={{ ...big(C.hotText), fontSize: "clamp(28px,3vw,60px)", margin: 0 }}>{answered} / {data.length}</span>
          <span style={lead(C.muted)}>answered</span>
        </div>
      </div>);
    case "done":
      return (<div>
        <p style={eyebrow()}>That’s all 24</p>
        <h1 style={h1()}>Pens down</h1>
        <p style={{ ...lead(), marginTop: "4vh", maxWidth: "65vw" }}>Now for the twist. Did anything about Round 2 feel… familiar?</p>
      </div>);
    case "reveal": {
      const show = ["rent", "cook", "cheat"].map(id => PAIRS.find(p => p.id === id));
      return (<div>
        <p style={eyebrow()}>The twist</p>
        <h2 style={h2()}>Round 2 was Round 1 with the genders swapped</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5vh" }}>
          {show.map(p => (
            <div key={p.id} style={{ display: "flex", gap: "2vw" }}>
              {["a", "b"].map(v => (
                <div key={v} style={{ ...card, padding: "2vh 1.5vw" }}>
                  <p style={{ ...lead(), fontSize: "clamp(14px,1.3vw,26px)" }}>{p[v].text}</p>
                  <p style={{ ...lead(C.hotText), fontWeight: 700, marginTop: "1vh", fontSize: "clamp(16px,1.6vw,32px)" }}>{results.yesRate[`${p.id}_${v}`] ?? "–"}% said yes</p>
                </div>))}
            </div>))}
        </div>
      </div>);
    }
    case "logic":
      return (<div>
        <p style={eyebrow(C.dark)}>How we measured it</p>
        <h2 style={{ ...h2(C.dark), fontSize: "clamp(34px,5vw,100px)" }}>Logic is consistency</h2>
        <p style={{ ...lead(C.dark), maxWidth: "72vw", marginBottom: "2vh" }}><b>Logic:</b> you apply the same principle whoever it’s about.</p>
        <p style={{ ...lead(C.dark), maxWidth: "72vw", marginBottom: "2vh" }}><b>Emotion:</b> your answer changes depending on whose side it helps.</p>
        <p style={{ ...lead(C.dark), maxWidth: "72vw" }}>Every pair you answered differently is one <b>double standard</b>. {DOUBLE_STANDARD_THRESHOLD} or more out of 12 means feelings beat logic for you tonight.</p>
      </div>);
    case "results": {
      const { M, W, verdict, winner, gap } = results;
      const col = (g, s) => (<div style={card}>
        <p style={{ ...lead(C.light), fontWeight: 600 }}>The {genderWord(g)}</p>
        <p style={{ ...big(), marginTop: "2vh" }}>{s.emotional} of {s.n}</p>
        <p style={lead()}>chose emotion over logic</p>
        <p style={{ ...lead(C.muted), marginTop: "2vh", fontSize: "clamp(14px,1.4vw,28px)" }}>Average: {s.avg} double standards out of 12{s.ownPct != null ? ` · ${s.ownPct}% of them favoured ${genderWord(g)}` : ""}</p>
      </div>);
      return (<div>
        <p style={eyebrow()}>The verdict for this room</p>
        <div style={{ display: "flex", gap: "2vw" }}>{col("M", M)}{col("W", W)}</div>
        <p style={{ fontFamily: HEAD, fontWeight: 600, fontSize: "clamp(26px,3.4vw,68px)", lineHeight: 1.1, color: C.light, marginTop: "4vh" }}>
          {verdict === "waiting" && "Waiting for answers from both men and women…"}
          {verdict === "tie" && <>Verdict: in this room tonight, the men and the women acted on emotion <span style={{ color: C.hotText }}>about equally</span>.</>}
          {verdict === "winner" && <>Verdict: in this room tonight, the <span style={{ color: C.hotText }}>{genderWord(winner)}</span> acted more on emotion, by {gap} double standards per person.</>}
        </p>
      </div>);
    }
    case "breakdown":
      return (<div>
        <p style={eyebrow()}>Where the double standards were</p>
        <h2 style={{ ...h2(), marginBottom: "2vh" }}>Who flipped on which take</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "clamp(13px,1.35vw,26px)" }}>
          <thead><tr>{["Hot take", "Men who flipped", "Women who flipped"].map(t => <th key={t} style={{ textAlign: "left", color: C.light, borderBottom: `2px solid ${C.soft}`, padding: "0.8vh 1vw" }}>{t}</th>)}</tr></thead>
          <tbody>{PAIRS.map(p => (
            <tr key={p.id}><td style={td}>{p.topic}</td><td style={td}>{results.M.perPair[p.id] ?? "–"}%</td><td style={td}>{results.W.perPair[p.id] ?? "–"}%</td></tr>))}</tbody>
        </table>
      </div>);
    case "predictions": {
      const { predictions: pr, M, W, confidentButEmotional } = results;
      return (<div>
        <p style={eyebrow()}>Remember your predictions?</p>
        <h2 style={h2()}>What we expected vs what happened</h2>
        <div style={{ display: "flex", gap: "2vw", marginTop: "2vh" }}>
          <div style={card}><p style={big()}>{pr.W}</p><p style={lead()}>predicted the women</p></div>
          <div style={card}><p style={big()}>{pr.M}</p><p style={lead()}>predicted the men</p></div>
          <div style={card}><p style={big()}>{pr.same}</p><p style={lead()}>predicted no difference</p></div>
        </div>
        <div style={{ display: "flex", gap: "2vw", marginTop: "2vw" }}>
          <div style={card}><p style={big(C.blue)}>{M.rating} vs {W.rating}</p><p style={lead()}>average self-rated logic, men vs women</p></div>
          <div style={card}><p style={big(C.blue)}>{confidentButEmotional}</p><p style={lead()}>rated themselves 8+ for logic but had {DOUBLE_STANDARD_THRESHOLD}+ double standards</p></div>
        </div>
      </div>);
    }
    case "fineprint":
      return (<div>
        <p style={eyebrow()}>Do with this what you wish</p>
        <h2 style={h2()}>The fine print</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2vw" }}>
          {[["This room, tonight", "The verdict is about the people here. It says nothing about all men or all women."],
            ["Small groups swing", "With about 15 people per group, two or three people can flip the result."],
            ["Some differences can be argued", "Someone may say culture or roles justify a different answer. That’s the debate."],
            ["Some may have noticed", "Anyone who spotted the mirror in Round 2 could have stayed consistent on purpose."]].map(([t, b]) => (
            <div key={t} style={card}><p style={{ ...lead(C.light), fontWeight: 600, marginBottom: "1vh" }}>{t}</p><p style={lead()}>{b}</p></div>))}
        </div>
      </div>);
    case "close":
      return (<div>
        <p style={eyebrow()}>The takeaway</p>
        <h1 style={{ ...h1(), maxWidth: "75vw" }}>Emotion isn’t the enemy of logic</h1>
        <p style={{ ...lead(), marginTop: "4vh", maxWidth: "60vw" }}>The real test is whether your principles stay the same when the genders switch. Now let’s talk.</p>
      </div>);
    default: return null;
  }
}
const td = { padding: "0.7vh 1vw", borderBottom: "1px solid #3A2F48", color: C.soft };

// ── Player (phone) ────────────────────────────────────────────────────────────
function Player({ initialCode }) {
  const [code, setCode] = useState(initialCode);
  const [typed, setTyped] = useState("");
  const [pid] = useState(() => {
    let id = localStorage.getItem("ht_pid");
    if (!id) { id = Math.random().toString(36).slice(2, 10); localStorage.setItem("ht_pid", id); }
    return id;
  });
  const [me, setMe] = useState(null);
  const [idx, setIdx] = useState(null);
  const key = code ? `ht_${code}_r_${pid}` : null;

  // Load or create my row
  useEffect(() => {
    if (!key) return;
    let alive = true;
    get(key).then(r => {
      if (!alive) return;
      const row = r || { answers: {}, joined: Date.now() };
      setMe(row);
      if (!r) put(key, row);
    });
    return () => { alive = false; };
  }, [key]);

  // Follow the host's slide
  useEffect(() => {
    if (!code) return;
    let alive = true;
    const load = () => get(`ht_${code}_state`).then(s => { if (alive) setIdx(s && Number.isInteger(s.i) ? s.i : 0); });
    load();
    const t = setInterval(load, 2000);
    return () => { alive = false; clearInterval(t); };
  }, [code]);

  const save = next => { setMe(next); put(key, next); };

  const wrap = children => (
    <div style={{ minHeight: "100vh", background: C.dark, color: C.soft, fontFamily: BODY, padding: "28px 22px", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
      <p style={{ ...eyebrow(), fontSize: 13 }}>Hot Takes Night{code ? ` · ${code}` : ""}</p>
      {children}
    </div>
  );

  if (!code) return wrap(<>
    <h2 style={{ ...h2(), fontSize: 36 }}>Enter the event code</h2>
    <input value={typed} onChange={e => setTyped(e.target.value.toUpperCase().slice(0, 4))} placeholder="ABCD" autoFocus
      style={{ fontSize: 40, fontFamily: HEAD, letterSpacing: "0.2em", padding: "12px 16px", borderRadius: 12, border: "none", background: C.light, color: C.dark, width: "100%", boxSizing: "border-box" }} />
    <button style={{ ...bigBtn(true), marginTop: 16 }} disabled={typed.length !== 4} onClick={() => setCode(typed)}>Join</button>
  </>);

  if (!me || idx === null) return wrap(<p style={{ fontSize: 20 }}>Connecting…</p>);

  const slide = SLIDES[idx] || SLIDES[0];
  const profileDone = me.gender && me.prediction && me.rating;
  const profileOpen = idx >= SLIDES.findIndex(s => s.type === "profile");

  if (profileOpen && !profileDone && slide.type !== "done" && idx < FIRST_RESULT) {
    return wrap(<>
      <h2 style={{ ...h2(), fontSize: 30 }}>About you</h2>
      <Choice label="I am a" value={me.gender} options={[["M", "Man"], ["W", "Woman"]]} onPick={v => save({ ...me, gender: v })} />
      <Choice label="Prediction: who will act more on emotion tonight?" value={me.prediction} options={[["M", "The men"], ["W", "The women"], ["same", "No real difference"]]} onPick={v => save({ ...me, prediction: v })} />
      <p style={{ fontSize: 18, color: C.light, fontWeight: 600, margin: "18px 0 8px" }}>How logical are you, honestly? {me.rating ? <span style={{ color: C.hotText }}>{me.rating}/10</span> : null}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8 }}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
          <button key={n} onClick={() => save({ ...me, rating: n })} style={{ ...bigBtn(me.rating === n), padding: "12px 0", fontSize: 20 }}>{n}</button>))}
      </div>
      <p style={{ color: C.muted, fontSize: 15, marginTop: 18 }}>{profileDone ? "All set. Watch the screen." : "Answer all three to continue."}</p>
    </>);
  }

  if (slide.type === "q") {
    const cur = me.answers?.[slide.q.qid];
    const pick = v => save({ ...me, answers: { ...(me.answers || {}), [slide.q.qid]: v } });
    return wrap(<>
      <p style={{ color: C.muted, fontSize: 15, margin: "0 0 10px" }}>Hot take {slide.num} of {TOTAL_Q}</p>
      <p style={{ fontFamily: HEAD, fontSize: slide.q.text.length > 160 ? 24 : 28, lineHeight: 1.2, color: C.light, margin: "0 0 28px" }}>{slide.q.text}</p>
      <div style={{ display: "flex", gap: 12 }}>
        <button style={bigBtn(cur === "yes")} onClick={() => pick("yes")}>Yes</button>
        <button style={bigBtn(cur === "no")} onClick={() => pick("no")}>No</button>
      </div>
      <p style={{ color: C.muted, fontSize: 15, marginTop: 18 }}>{cur ? "Locked in. You can change it until the host moves on." : "Tap your answer."}</p>
    </>);
  }

  const msg = idx < SLIDES.findIndex(s => s.type === "profile") ? ["You’re in!", "Keep your phone open. Questions will appear here when the host starts."]
    : slide.type === "round" ? [`Round ${slide.n}`, "Get ready. The first question is coming."]
    : idx >= SLIDES.findIndex(s => s.type === "done") ? ["You’re done!", "Eyes on the screen for the results."]
    : ["Hang tight", "Watch the screen."];
  return wrap(<>
    <h2 style={{ ...h2(), fontSize: 36 }}>{msg[0]}</h2>
    <p style={{ fontSize: 20, lineHeight: 1.4 }}>{msg[1]}</p>
  </>);
}

function Choice({ label, value, options, onPick }) {
  return (<div style={{ marginBottom: 6 }}>
    <p style={{ fontSize: 18, color: C.light, fontWeight: 600, margin: "18px 0 8px" }}>{label}</p>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {options.map(([v, t]) => <button key={v} onClick={() => onPick(v)} style={{ ...bigBtn(value === v), flex: "1 1 40%", fontSize: 18, padding: "14px 10px" }}>{t}</button>)}
    </div>
  </div>);
}

function bigBtn(active) {
  return { flex: 1, padding: "22px 0", fontSize: 26, fontWeight: 700, fontFamily: HEAD, borderRadius: 14, cursor: "pointer",
    border: `2px solid ${active ? C.hot : "#3A2F48"}`, background: active ? C.hot : C.card, color: active ? C.dark : C.light };
}

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
const Q_SECONDS = 30;        // most time anyone gets on one hot take
const TALK_LIMIT_MIN = 7;    // your slot
const QUESTIONS = [...ROUND1, ...ROUND2];
const SLIDES = [
  { type: "join" },
  { type: "take" },
  { type: "quiz" },
  { type: "reveal" },
  { type: "results" },
  { type: "breakdown" },
  { type: "close" },
];
const QUIZ_IDX = SLIDES.findIndex(s => s.type === "quiz");
const FIRST_RESULT = SLIDES.findIndex(s => s.type === "reveal");
const TOTAL_Q = QUESTIONS.length;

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
  const [now, setNow] = useState(() => Date.now());
  const [quizStart, setQuizStart] = useState(null);
  const [startedAt, setStartedAt] = useState(null);

  useEffect(() => {
    if (!code) return;
    let alive = true;
    get(`ht_${code}_state`).then(s => { if (alive && s && Number.isInteger(s.i)) setIdx(s.i); });
    return () => { alive = false; };
  }, [code]);

  const go = useCallback(i => {
    const n = Math.max(0, Math.min(SLIDES.length - 1, i));
    setIdx(n);
    if (n === QUIZ_IDX) setQuizStart(q => q || Date.now());
    if (n > 0) setStartedAt(s => s || Date.now());
    if (code) put(`ht_${code}_state`, { i: n, t: Date.now() });
  }, [code]);

  // Clock for the talk and the quiz
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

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
  const mmss = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  const quizTime = quizStart ? mmss(Math.floor((now - quizStart) / 1000)) : "0:00";
  const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0;
  const clock = mmss(elapsed);
  const joinUrl = `${window.location.origin}${window.location.pathname}?ht=play&s=${code}`;

  const startNew = () => {
    if (!window.confirm("Start a brand new event? The current code and answers will no longer show here.")) return;
    const c = newCode();
    localStorage.setItem("ht_host_code", c);
    setCode(c); setIdx(0); setResponses([]); setSimulated(null); setStartedAt(null); setQuizStart(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: slide.type === "take" ? C.hot : C.dark, color: C.soft, fontFamily: BODY, display: "flex", flexDirection: "column" }}>
      {simulated && <div style={{ background: C.blue, color: C.dark, textAlign: "center", padding: "6px", fontWeight: 600 }}>SIMULATED ROOM: 30 fake people. Turn off before the real event.</div>}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "5vh 7vw" }}>
        <HostSlide slide={slide} code={code} joinUrl={joinUrl} data={data} results={results} quizTime={quizTime} />
      </div>
      {showControls && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 16px", background: "#120E18", fontSize: 14, flexWrap: "wrap" }}>
          <button style={btn()} onClick={() => go(idx - 1)}>← Back</button>
          <button style={btn(true)} onClick={() => go(idx + 1)}>Next →</button>
          <span style={{ color: C.muted }}>Slide {idx + 1} / {SLIDES.length} · Code <b style={{ color: C.light }}>{code}</b> · {responses.length} joined · <b style={{ color: elapsed > TALK_LIMIT_MIN * 60 ? C.hot : C.light }}>⏱ {clock} / {TALK_LIMIT_MIN}:00</b></span>
          <span style={{ flex: 1 }} />
          <button style={btn()} onClick={() => go(FIRST_RESULT)}>Jump to results</button>
          <button style={btn()} onClick={() => setSimulated(s => (s ? null : simulateRoom()))}>{simulated ? "Stop simulation" : "Simulate 30 people"}</button>
          <button style={btn()} onClick={() => window.open(joinUrl, "_blank")}>Open a phone view</button>
          <button style={btn()} onClick={startNew}>New event</button>
          <span style={{ color: C.muted }}>Keys: → next · ← back · F fullscreen · H hide bar</span>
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

function HostSlide({ slide, code, joinUrl, data, results, quizTime }) {
  const N = PAIRS.length;
  switch (slide.type) {
    case "join":
      return (<div style={{ display: "flex", gap: "5vw", alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <p style={eyebrow()}>Hot Takes Night · live experiment</p>
          <h1 style={{ ...h1(), fontSize: "clamp(36px,6vw,120px)" }}>Who acts on emotion?</h1>
          <p style={{ ...lead(), margin: "3vh 0 1vh" }}>Scan to join, or enter code</p>
          <p style={{ fontFamily: HEAD, color: C.hotText, fontSize: "clamp(40px,5vw,100px)", letterSpacing: "0.12em", margin: 0 }}>{code}</p>
          <p style={{ ...lead(C.muted), fontSize: "clamp(13px,1.2vw,22px)", wordBreak: "break-all", marginTop: "1vh" }}>{joinUrl}</p>
          <p style={{ ...lead(C.light), marginTop: "3vh" }}>{data.length} {data.length === 1 ? "person has" : "people have"} joined</p>
        </div>
        <div style={{ background: C.light, padding: 16, borderRadius: 20 }}>
          <img alt={`QR code to join event ${code}`} width="320" height="320" style={{ display: "block", width: "min(30vw,340px)", height: "auto" }}
            src={`https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=0&data=${encodeURIComponent(joinUrl)}`} />
        </div>
      </div>);
    case "take":
      return (<div>
        <p style={eyebrow(C.dark)}>Tonight’s hot take</p>
        <h2 style={{ ...h2(C.dark), fontSize: "clamp(34px,5.5vw,110px)" }}>“Women act on emotion more than men do.”</h2>
        <p style={{ ...lead(C.dark), maxWidth: "72vw" }}>{N * 2} hot takes on your phone. Yes or no, up to {Q_SECONDS} seconds each. It’s anonymous, so say what you really believe. Somewhere in your answers is the truth.</p>
      </div>);
    case "quiz": {
      const people = data.filter(r => r.gender);
      const done = r => QUESTIONS.filter(q => r.answers?.[q.qid]).length;
      const finished = people.filter(r => done(r) === TOTAL_Q).length;
      const answersIn = people.reduce((t, r) => t + done(r), 0);
      const row = (g, color) => {
        const xs = people.filter(r => r.gender === g);
        const pct = xs.length ? Math.round(100 * xs.reduce((t, r) => t + done(r), 0) / (xs.length * TOTAL_Q)) : 0;
        return (<div style={{ marginBottom: "2.5vh" }}>
          <p style={{ ...lead(C.light), fontSize: "clamp(16px,1.8vw,34px)", marginBottom: "1vh" }}>{genderWord(g) === "men" ? "Men" : "Women"} · {xs.length} playing · {pct}% through</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {xs.map((r, i) => (<div key={i} style={{ width: "clamp(26px,3vw,56px)", height: "clamp(26px,3vw,56px)", borderRadius: 8, background: C.card, overflow: "hidden", display: "flex", alignItems: "flex-end" }}>
              <div style={{ width: "100%", height: `${100 * done(r) / TOTAL_Q}%`, background: color, transition: "height 0.4s" }} />
            </div>))}
          </div>
        </div>);
      };
      let hot = null;
      for (const q of ROUND1) {
        const y = results.yesRate[q.qid];
        const n = people.filter(r => r.answers?.[q.qid] === "yes" || r.answers?.[q.qid] === "no").length;
        if (y == null || n < 3) continue;
        if (!hot || Math.abs(y - 50) < Math.abs(hot.y - 50)) hot = { q, y };
      }
      return (<div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "2vw", flexWrap: "wrap" }}>
          <p style={{ ...eyebrow(), margin: 0 }}>Answer on your phone · up to {Q_SECONDS}s per take</p>
          <span style={{ fontFamily: HEAD, color: C.muted, fontSize: "clamp(18px,2vw,40px)" }}>⏱ {quizTime}</span>
        </div>
        <h2 style={{ ...h2(), margin: "1vh 0 3vh" }}>{finished === people.length && people.length > 0 ? "Everyone’s done!" : `${finished} of ${people.length} finished`} <span style={{ color: C.hotText }}>· {answersIn} answers in</span></h2>
        {row("M", C.blue)}
        {row("W", C.hot)}
        {hot && (<div style={{ ...card, marginTop: "1vh" }}>
          <p style={{ ...eyebrow(C.muted), marginBottom: "1vh" }}>Most divided take so far</p>
          <p style={{ ...lead(C.light), fontSize: "clamp(16px,1.8vw,34px)" }}>{hot.q.text}</p>
          <div style={{ display: "flex", height: "clamp(22px,2.4vw,44px)", borderRadius: 10, overflow: "hidden", marginTop: "1.5vh", fontWeight: 700, fontSize: "clamp(13px,1.3vw,24px)" }}>
            <div style={{ width: `${hot.y}%`, background: C.hot, color: C.dark, display: "flex", alignItems: "center", paddingLeft: 10, whiteSpace: "nowrap" }}>{hot.y >= 12 ? `${hot.y}% yes` : ""}</div>
            <div style={{ flex: 1, background: "#3A2F48", color: C.light, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 10, whiteSpace: "nowrap" }}>{hot.y <= 88 ? `${100 - hot.y}% no` : ""}</div>
          </div>
        </div>)}
      </div>);
    }
    case "reveal": {
      const show = ["headofhome", "crying"].map(id => PAIRS.find(p => p.id === id));
      return (<div>
        <p style={eyebrow()}>The twist</p>
        <h2 style={{ ...h2(), marginBottom: "2vh" }}>Every take had a twin aimed at the other gender</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5vh" }}>
          {show.map(p => (
            <div key={p.id} style={{ display: "flex", gap: "2vw", flexWrap: "wrap" }}>
              {["a", "b"].map(v => (
                <div key={v} style={{ ...card, padding: "2vh 1.5vw", minWidth: 240 }}>
                  <p style={{ ...lead(), fontSize: "clamp(14px,1.3vw,26px)" }}>{p[v].text}</p>
                  <p style={{ ...lead(C.hotText), fontWeight: 700, marginTop: "1vh", fontSize: "clamp(16px,1.7vw,34px)" }}>{results.yesRate[`${p.id}_${v}`] ?? "–"}% said yes</p>
                </div>))}
            </div>))}
        </div>
        <p style={{ ...lead(C.light), marginTop: "3vh" }}><b>Logic</b> = holding both genders to the same standard. <b style={{ color: C.hotText }}>Emotion</b> = changing it when it helps your side. {DOUBLE_STANDARD_THRESHOLD}+ double standards out of {N} = emotion won.</p>
      </div>);
    }
    case "results": {
      const { M, W, verdict, winner, gap, predictions: pr } = results;
      const col = (g, s) => (<div style={{ ...card, minWidth: 240 }}>
        <p style={{ ...lead(C.light), fontWeight: 600 }}>The {genderWord(g)}</p>
        <p style={{ ...big(), marginTop: "2vh" }}>{s.emotional} of {s.n}</p>
        <p style={lead()}>chose emotion over logic</p>
        <p style={{ ...lead(C.muted), marginTop: "2vh", fontSize: "clamp(14px,1.4vw,28px)" }}>Average: {s.avg} double standards out of {N}{s.ownPct != null ? ` · ${s.ownPct}% favoured ${genderWord(g)}` : ""}</p>
      </div>);
      return (<div>
        <p style={eyebrow()}>The verdict for this room</p>
        <div style={{ display: "flex", gap: "2vw", flexWrap: "wrap" }}>{col("M", M)}{col("W", W)}</div>
        <p style={{ fontFamily: HEAD, fontWeight: 600, fontSize: "clamp(24px,3.3vw,66px)", lineHeight: 1.1, color: C.light, marginTop: "4vh" }}>
          {verdict === "waiting" && "Waiting for answers from both men and women…"}
          {verdict === "tie" && <>Verdict: in this room tonight, the men and the women acted on emotion <span style={{ color: C.hotText }}>about equally</span>.</>}
          {verdict === "winner" && <>Verdict: in this room tonight, the <span style={{ color: C.hotText }}>{genderWord(winner)}</span> acted more on emotion.</>}
        </p>
        <p style={{ ...lead(C.muted), marginTop: "2vh", fontSize: "clamp(14px,1.4vw,28px)" }}>
          {verdict === "winner" ? `Gap: ${gap} double standards per person. ` : ""}Predictions: {pr.W} said women, {pr.M} said men, {pr.same} said no difference.
        </p>
      </div>);
    }
    case "breakdown":
      return (<div>
        <p style={eyebrow()}>Where the double standards were</p>
        <h2 style={{ ...h2(), marginBottom: "2vh" }}>Who flipped on which take</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "clamp(15px,1.8vw,34px)" }}>
          <thead><tr>{["Hot take", "Men who flipped", "Women who flipped"].map(t => <th key={t} style={{ textAlign: "left", color: C.light, borderBottom: `2px solid ${C.soft}`, padding: "1vh 1vw" }}>{t}</th>)}</tr></thead>
          <tbody>{PAIRS.map(p => (
            <tr key={p.id}><td style={td}>{p.topic}</td><td style={td}>{results.M.perPair[p.id] ?? "–"}%</td><td style={td}>{results.W.perPair[p.id] ?? "–"}%</td></tr>))}</tbody>
        </table>
      </div>);
    case "close":
      return (<div>
        <p style={eyebrow()}>The takeaway</p>
        <h1 style={{ ...h1(), maxWidth: "80vw", fontSize: "clamp(34px,6vw,120px)" }}>Emotion isn’t the enemy of logic</h1>
        <p style={{ ...lead(), marginTop: "4vh", maxWidth: "70vw" }}>The real test is whether your principles stay the same when the genders switch.</p>
        <p style={{ ...lead(C.muted), marginTop: "3vh", maxWidth: "70vw", fontSize: "clamp(14px,1.4vw,28px)" }}>Fine print: this verdict is about this room tonight, not all men or all women. With small groups, two or three people can flip the result.</p>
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
  const profileDone = me.gender && me.prediction;

  if (idx >= FIRST_RESULT) return wrap(<>
    <h2 style={{ ...h2(), fontSize: 36 }}>You’re done!</h2>
    <p style={{ fontSize: 20, lineHeight: 1.4 }}>Eyes on the screen for the verdict.</p>
  </>);

  if (!profileDone) {
    return wrap(<>
      <h2 style={{ ...h2(), fontSize: 30 }}>You’re in! Two quick taps</h2>
      <Choice label="I am a" value={me.gender} options={[["M", "Man"], ["W", "Woman"]]} onPick={v => save({ ...me, gender: v })} />
      <Choice label="Prediction: who will act more on emotion tonight?" value={me.prediction} options={[["M", "The men"], ["W", "The women"], ["same", "No real difference"]]} onPick={v => save({ ...me, prediction: v })} />
    </>);
  }

  if (slide.type === "quiz") {
    const pos = QUESTIONS.findIndex(q => !me.answers?.[q.qid]);
    if (pos === -1) return wrap(<>
      <h2 style={{ ...h2(), fontSize: 36 }}>All {TOTAL_Q} done!</h2>
      <p style={{ fontSize: 20, lineHeight: 1.4 }}>Watch the screen while everyone else finishes.</p>
    </>);
    const q = QUESTIONS[pos];
    const answer = v => save({ ...me, answers: { ...(me.answers || {}), [q.qid]: v } });
    return wrap(<QuizQuestion key={q.qid} q={q} num={pos + 1} onAnswer={answer} />);
  }

  return wrap(<>
    <h2 style={{ ...h2(), fontSize: 36 }}>All set</h2>
    <p style={{ fontSize: 20, lineHeight: 1.4 }}>Keep this page open. The hot takes will appear here when the host starts.</p>
  </>);
}

function QuizQuestion({ q, num, onAnswer }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const fire = useRef(onAnswer);
  useEffect(() => { fire.current = onAnswer; });
  useEffect(() => {
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n - start >= Q_SECONDS * 1000) { clearInterval(t); fire.current("skip"); }
    }, 250);
    return () => clearInterval(t);
  }, [start]);
  const left = Math.max(0, Math.ceil(Q_SECONDS - (now - start) / 1000));
  return (<>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "0 0 10px" }}>
      <p style={{ color: C.muted, fontSize: 15, margin: 0 }}>Hot take {num} of {TOTAL_Q}</p>
      <p style={{ fontFamily: HEAD, fontSize: 22, margin: 0, color: left <= 5 ? C.hot : C.muted }}>{left}s</p>
    </div>
    <div style={{ height: 6, background: C.card, borderRadius: 3, marginBottom: 18, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${100 * (num - 1) / TOTAL_Q}%`, background: C.hot }} />
    </div>
    <p style={{ fontFamily: HEAD, fontSize: q.text.length > 160 ? 24 : 28, lineHeight: 1.2, color: C.light, margin: "0 0 28px" }}>{q.text}</p>
    <div style={{ display: "flex", gap: 12 }}>
      <button style={bigBtn(false)} onClick={() => onAnswer("yes")}>Yes</button>
      <button style={bigBtn(false)} onClick={() => onAnswer("no")}>No</button>
    </div>
    <p style={{ color: C.muted, fontSize: 15, marginTop: 18 }}>Go with your gut. Out of time = skipped.</p>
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

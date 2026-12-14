// ── Becoming Us ─────────────────────────────────────────────────────────────
// A shared space for Amen & Gloria: this week's plan, 2027 goals, "Becoming You"
// worksheets, marriage plan, prayers & testimonies, a photo Locket and analytics.
// Data lives in the same `together_data` table as the rest of Together, under keys
// that all start with `us_` so nothing else is touched.
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { CATEGORIES, DAYS, TABLE, TABLE_COLS, WEEK_GOAL, OPTION_BANK } from "./becomingUsSchedule.js";
import { CHURCH_DAYS, SESSIONS } from "./churchPrayers.js";

const SB_URL = "https://sonbphyeomzzcdyuiotl.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNvbmJwaHllb216emNkeXVpb3RsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyMzkxMjksImV4cCI6MjA4ODgxNTEyOX0.CtcZAFtqCQUOrzPBfhSfN5BZ1EQDJFVxa-FsjMX5IRg";
const H = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" };

// kvGet returns { ok, value }. ok=false means the network/DB failed (NOT "no data").
async function kvGet(key) {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/together_data?key=eq.${encodeURIComponent(key)}&select=value`, { headers: H });
    if (!r.ok) return { ok: false };
    const d = await r.json();
    return { ok: true, value: Array.isArray(d) && d.length ? JSON.parse(d[0].value) : null };
  } catch { return { ok: false }; }
}
async function kvGetMany(keys) {
  if (!keys.length) return {};
  try {
    const list = encodeURIComponent("(" + keys.map(k => `"${k}"`).join(",") + ")");
    const r = await fetch(`${SB_URL}/rest/v1/together_data?key=in.${list}&select=key,value`, { headers: H });
    if (!r.ok) return {};
    const out = {};
    (await r.json()).forEach(row => { try { out[row.key] = JSON.parse(row.value); } catch { /* skip unreadable row */ } });
    return out;
  } catch { return {}; }
}
async function kvSet(key, value) {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/together_data`, { method: "POST", headers: H,
      body: JSON.stringify({ key, value: JSON.stringify(value), updated_at: new Date().toISOString() }) });
    return r.ok;
  } catch { return false; }
}
async function kvDel(key) {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/together_data?key=eq.${encodeURIComponent(key)}`, { method: "DELETE", headers: H });
    if (!r.ok) await kvSet(key, null);
  } catch { await kvSet(key, null); }
}

// Never writes until the first read succeeded, so a failed connection can't overwrite real data.
function useKV(key, init) {
  const [val, setVal] = useState(init);
  const [state, setState] = useState("loading"); // loading | ready | offline
  const ref = useRef(init); const okRef = useRef(false);
  useEffect(() => {
    let live = true; okRef.current = false;
    kvGet(key).then(r => {
      if (!live) return;
      if (!r.ok) { setState("offline"); return; }
      if (r.value !== null) { ref.current = r.value; setVal(r.value); }
      okRef.current = true; setState("ready");
    });
    return () => { live = false; };
  }, [key]);
  const save = useCallback((next) => {
    if (!okRef.current) return;
    const v = typeof next === "function" ? next(ref.current) : next;
    ref.current = v; setVal(v); kvSet(key, v);
  }, [key]);
  return [val, save, state];
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const tmh = s => { const [a, b] = s.split(":").map(Number); return a + b / 60; };
const fmtDate = d => d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";

const AREAS = ["Spiritual", "Health", "Money", "Work or school", "Relationships", "Character", "Joy"];
const GOAL_AREAS = ["Vision 2027", "Marriage", "Savings", "Vision boards", "Rest and joy", "Spiritual life", "Structure"];
const PRAYER_AREAS = ["Marriage", "Wedding", "School", "Career", "Money", "Health", "Family", "Ministry", "Peace", "Other"];
const TABS = [["week", "📅 Week"], ["goals", "🎯 Goals"], ["you", "🌱 Becoming You"], ["marriage", "💍 Marriage"], ["prayer", "🙏 Prayer 2027"], ["testimony", "✨ What God did"], ["locket", "📸 Locket"], ["stats", "📊 Analytics"], ["review", "📝 Review"]];
const COLOR = { A: "#E8A838", B: "#E84E8A", both: "#3DBF8A" };

// ── tiny UI kit (uses Together's theme object T) ────────────────────────────
function useUI(T) {
  return useMemo(() => ({
    card: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 16, boxShadow: T.cardShadow, marginBottom: 14 },
    inp: { width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.inputBg, color: T.text, fontFamily: "'DM Sans',sans-serif", fontSize: 14, outline: "none" },
    btn: (c, ghost) => ({ padding: "9px 14px", borderRadius: 10, border: `1px solid ${c || T.accent}`, background: ghost ? "transparent" : (c || T.accent), color: ghost ? (c || T.accent) : T.accentFg, fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer" }),
    lbl: { display: "block", fontSize: 11, fontWeight: 700, color: T.textSub, textTransform: "uppercase", letterSpacing: "0.08em", margin: "10px 0 4px" },
    h: { fontFamily: "'DM Serif Display',serif", fontSize: 20, color: T.text, margin: "0 0 8px" },
    sub: { fontSize: 13, color: T.textSub, lineHeight: 1.5 },
  }), [T]);
}
function Bar({ pct, color, T, h = 10 }) {
  return <div style={{ background: T.inputBg, borderRadius: 99, height: h, overflow: "hidden" }}><div style={{ width: Math.max(0, Math.min(100, pct)) + "%", height: "100%", background: color || T.accent, transition: "width .3s" }} /></div>;
}
function Banner({ state, T }) {
  if (state === "ready") return null;
  return <div style={{ padding: "8px 12px", borderRadius: 10, marginBottom: 12, fontSize: 13, background: state === "offline" ? "#E8483822" : T.inputBg, color: state === "offline" ? "#E84838" : T.textSub }}>
    {state === "offline" ? "Can't reach the database. Saving is paused so nothing gets overwritten. Check your connection and reopen this tab." : "Loading…"}</div>;
}


// ── Week views (event-based ones tick blocks directly) ──────────────────────
const W_START = 5, W_END = 24;
function laneify(evs) {
  const sorted = evs.map((e, idx) => ({ ...e, idx })).sort((a, b) => tmh(a.s) - tmh(b.s));
  let cluster = [], cEnd = -1, ends = [];
  const close = () => { const n = Math.max(1, ends.length); cluster.forEach(e => { e.lanes = n; }); };
  sorted.forEach(e => {
    if (tmh(e.s) >= cEnd - 1e-6) { close(); cluster = []; ends = []; }
    let i = ends.findIndex(x => x <= tmh(e.s) + 1e-6); if (i < 0) i = ends.length;
    ends[i] = tmh(e.e); e.lane = i; cluster.push(e); cEnd = Math.max(cEnd, tmh(e.e));
  });
  close();
  return sorted;
}
const hourLabel = h => { const H = h % 12 || 12; return H + (h >= 12 && h < 24 ? " PM" : " AM"); };
function EventBlock({ e, d, done, tick, style, choice }) {
  const k = `e:${d.key}:${e.idx}`, on = !!done[k];
  return <button onClick={() => tick(k)} title={`${e.t} ${e.s} to ${e.e}`}
    style={{ position: "absolute", overflow: "hidden", textAlign: "left", cursor: "pointer", border: "2px solid rgba(0,0,0,.25)", borderRadius: 8, padding: "3px 5px", color: "#fff", fontSize: 11, lineHeight: 1.2, fontFamily: "'DM Sans',sans-serif", background: CATEGORIES[e.c].color, opacity: on ? 0.45 : 1, ...style }}>
    <b style={{ textDecoration: on ? "line-through" : "none" }}>{on ? "✓ " : ""}{e.t}</b><div style={{ opacity: .85, fontSize: 10 }}>{e.s}–{e.e}{e.o ? " · " + (choice?.[`${d.key}:${e.idx}`] || "pick one") : ""}</div></button>;
}
function HorizontalView({ T, done, tick, choice }) {
  const HW = 64, ROWH = 84, w = (W_END - W_START) * HW;
  const hours = Array.from({ length: W_END - W_START }, (_, i) => W_START + i);
  return <div style={{ overflowX: "auto", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, marginBottom: 14 }}>
    <div style={{ minWidth: "max-content" }}>
      <div style={{ display: "flex", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ flex: "0 0 74px" }} />
        {hours.map(h => <div key={h} style={{ flex: `0 0 ${HW}px`, fontSize: 10, color: T.textSub, padding: "6px 0 6px 3px", borderLeft: `1px solid ${T.border}` }}>{hourLabel(h)}</div>)}
      </div>
      {DAYS.map(d => <div key={d.key} style={{ display: "flex", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ flex: "0 0 74px", padding: 8, position: "sticky", left: 0, background: T.surface, zIndex: 2, borderRight: `1px solid ${T.border}` }}>
          <div style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{d.name} {d.date.replace("Dec ", "")}</div><div style={{ fontSize: 10, color: T.textSub }}>{d.theme}</div></div>
        <div style={{ position: "relative", height: ROWH, width: w, flex: "0 0 auto", backgroundImage: `linear-gradient(to right, ${T.border} 1px, transparent 1px)`, backgroundSize: `${HW}px 100%` }}>
          {laneify(d.events).map(e => <EventBlock key={e.idx} e={e} d={d} done={done} tick={tick} choice={choice}
            style={{ left: (tmh(e.s) - W_START) * HW, width: Math.max(22, (tmh(e.e) - tmh(e.s)) * HW), top: (e.lane * ROWH) / e.lanes, height: ROWH / e.lanes }} />)}
        </div></div>)}
    </div></div>;
}
function CalendarView({ T, done, tick, choice }) {
  const CP = 56, CH = (W_END - W_START) * CP;
  return <div style={{ overflowX: "auto", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, marginBottom: 14 }}>
    <div style={{ display: "grid", gridTemplateColumns: "48px repeat(7, minmax(120px, 1fr))", minWidth: 900 }}>
      <div />
      {DAYS.map(d => <div key={d.key} style={{ padding: 8, borderLeft: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}><div style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{d.name} {d.date.replace("Dec ", "")}</div><div style={{ fontSize: 10, color: T.textSub }}>{d.theme}</div></div>)}
      <div style={{ position: "relative", height: CH }}>{Array.from({ length: W_END - W_START }, (_, i) => <div key={i} style={{ position: "absolute", top: i * CP, right: 4, fontSize: 10, color: T.textSub, transform: "translateY(-50%)" }}>{i ? hourLabel(W_START + i) : ""}</div>)}</div>
      {DAYS.map(d => <div key={d.key} style={{ position: "relative", height: CH, borderLeft: `1px solid ${T.border}`, backgroundImage: `linear-gradient(to bottom, ${T.border} 1px, transparent 1px)`, backgroundSize: `100% ${CP}px` }}>
        {laneify(d.events).map(e => <EventBlock key={e.idx} e={e} d={d} done={done} tick={tick} choice={choice}
          style={{ top: (tmh(e.s) - W_START) * CP, height: Math.max(18, (tmh(e.e) - tmh(e.s)) * CP), left: `${(e.lane * 100) / e.lanes}%`, width: `${100 / e.lanes}%` }} />)}
      </div>)}
    </div></div>;
}

// ── WEEK ────────────────────────────────────────────────────────────────────
function WeekTab({ T, ui }) {
  const [done, setDone, st] = useKV("us_week_done", {});
  const [income, setIncome, st2] = useKV("us_week_income", {});
  const [choice, setChoice, st3] = useKV("us_week_choice", {});
  const todayStr = today();
  const startIdx = DAYS.findIndex(d => `2026-12-${d.date.replace("Dec ", "").padStart(2, "0")}` === todayStr);
  const [di, setDi] = useState(startIdx >= 0 ? startIdx : 0);
  const [wview, setWview] = useState(() => { try { return localStorage.getItem("together_us_weekview") || "table"; } catch { return "table"; } });
  const pickView = v => { setWview(v); try { localStorage.setItem("together_us_weekview", v); } catch { /* storage unavailable */ } };
  const day = DAYS[di];
  const listRef = useRef(null);
  const tick = k => setDone(d => ({ ...d, [k]: !d[k] }));
  const dayDone = name => { const d = DAYS.find(x => x.name === name); const n = d.events.filter((_, i) => done[`e:${d.key}:${i}`]).length; return `${n}/${d.events.length} done`; };
  const totalBlocks = DAYS.reduce((n, d) => n + d.events.length, 0);
  const doneBlocks = Object.entries(done).filter(([k, v]) => v && k.startsWith("e:")).length;
  const earned = Object.values(income).reduce((n, v) => n + (Number(v) || 0), 0);
  return <div>
    <Banner state={[st, st2, st3].includes("offline") ? "offline" : [st, st2, st3].every(x => x === "ready") ? "ready" : "loading"} T={T} />
    <div style={ui.card}>
      <div style={ui.h}>Becoming You Week · Dec 14 to 20</div>
      <div style={ui.sub}>In the table, tap a block to open that day. In the timetable and calendar, tap a block to check it off. Prayer 5 to 6 AM and 10:30 PM, work 6 to 10 AM, planning Mon to Thu, evening deliveries. Slots with choices let you pick one: tap an option in the day list below.</div>
      <div style={{ margin: "12px 0 4px", fontSize: 12, color: T.textSub }}>Whole week: {doneBlocks} of {totalBlocks} steps done</div>
      <Bar pct={(doneBlocks / totalBlocks) * 100} T={T} />
      <label style={ui.lbl}>How do you want to see the week?</label>
      <select style={ui.inp} value={wview} onChange={e => pickView(e.target.value)} aria-label="Week view">
        <option value="table">Table: big color blocks (at a glance)</option>
        <option value="horizontal">Horizontal timetable: days as rows, time across</option>
        <option value="calendar">Calendar: days as columns, time down</option>
        <option value="day">Day checklist only</option>
      </select>
    </div>
    {wview === "horizontal" && <HorizontalView T={T} done={done} tick={tick} choice={choice} />}
    {wview === "calendar" && <CalendarView T={T} done={done} tick={tick} choice={choice} />}
    {wview === "table" && <div style={{ ...ui.card, overflowX: "auto", padding: 10 }}>
      <table style={{ borderCollapse: "separate", borderSpacing: 5, minWidth: 760, width: "100%", tableLayout: "fixed" }}>
        <thead><tr><th style={{ width: 54 }} />{TABLE_COLS.map((c, i) => <th key={i} style={{ color: T.textSub, fontSize: 12, padding: 4 }}>{c}</th>)}</tr></thead>
        <tbody>{TABLE.map(r => <tr key={r.day}>
          <th style={{ color: T.text, fontSize: 14, textAlign: "left" }}>{r.day}<div style={{ fontSize: 10, color: T.textSub, fontWeight: 400 }}>Dec {r.date}</div><div style={{ fontSize: 10, color: "#3DBF8A", fontWeight: 700 }}>{dayDone(r.day)}</div></th>
          {r.cells.map((c, i) => <td key={i} colSpan={c.span || 1} onClick={() => { setDi(DAYS.findIndex(d => d.name === r.day)); setTimeout(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }}
            style={{ background: CATEGORIES[c.c].color, color: "#fff", borderRadius: 12, padding: "8px 6px", textAlign: "center", cursor: "pointer", height: 104, verticalAlign: "middle" }}>
            <div style={{ fontSize: 22 }}>{c.i}</div>
            <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>{c.t}</div>
            {c.s && <div style={{ fontSize: 10, opacity: 0.9, marginTop: 2 }}>{c.s}</div>}</td>)}
        </tr>)}</tbody>
      </table>
    </div>}
    <div style={ui.card} ref={listRef}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {DAYS.map((d, i) => <button key={d.key} onClick={() => setDi(i)} style={{ ...ui.btn(T.accent, i !== di), padding: "6px 12px" }}>{d.name} {d.date.replace("Dec ", "")}</button>)}
      </div>
      <div style={{ ...ui.h, fontSize: 17 }}>{day.name} {day.date} · {day.theme}</div>
      {day.events.map((e, i) => { const k = `e:${day.key}:${i}`; return <div key={i} onClick={() => tick(k)} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 4px", borderBottom: `1px solid ${T.border}`, cursor: "pointer", opacity: done[k] ? 0.55 : 1 }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${CATEGORIES[e.c].color}`, background: done[k] ? CATEGORIES[e.c].color : "transparent", color: "#fff", fontSize: 13, textAlign: "center", lineHeight: "18px", flexShrink: 0 }}>{done[k] ? "✓" : ""}</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: T.text, fontSize: 14, fontWeight: 600, textDecoration: done[k] ? "line-through" : "none" }}>{e.t}</div>
          <div style={{ fontSize: 12, color: T.textSub }}>{e.s} to {e.e} · {CATEGORIES[e.c].label}{e.n ? " · " + e.n : ""}</div>
          {e.o && <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
            {e.o.map(o => { const on = choice[`${day.key}:${i}`] === o; return <button key={o} onClick={ev => { ev.stopPropagation(); setChoice(c => ({ ...c, [`${day.key}:${i}`]: on ? null : o })); }}
              style={{ padding: "5px 10px", borderRadius: 99, border: `1.5px solid ${CATEGORIES[e.c].color}`, background: on ? CATEGORIES[e.c].color : "transparent", color: on ? "#fff" : T.text, fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "left" }}>{on ? "✓ " : ""}{o}</button>; })}
            {!choice[`${day.key}:${i}`] && <span style={{ fontSize: 11, color: T.textSub, alignSelf: "center" }}>pick one when you decide</span>}</div>}
        </div></div>; })}
      <label style={ui.lbl}>Delivery income for {day.name} ($){day.goal ? ` · goal $${day.goal}` : " · no deliveries planned"}</label>
      <input style={{ ...ui.inp, maxWidth: 160 }} type="number" min="0" value={income[day.key] ?? ""} onChange={e => setIncome(v => ({ ...v, [day.key]: e.target.value }))} placeholder="0" />
      <div style={{ marginTop: 12, fontSize: 12, color: T.textSub }}>Week total ${earned} of ${WEEK_GOAL.toLocaleString()} goal</div>
      <Bar pct={(earned / WEEK_GOAL) * 100} color="#3DBF8A" T={T} />
    </div>
    <div style={ui.card}>
      <div style={ui.h}>Options bank</div>
      <div style={ui.sub}>Everything we might do, by theme. Swap any of these into an open slot.</div>
      {OPTION_BANK.map(g => <div key={g.el} style={{ marginTop: 10 }}>
        <div style={{ color: T.text, fontWeight: 700, fontSize: 14 }}>{g.el}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>{g.items.map(x => <span key={x} style={{ padding: "4px 10px", borderRadius: 99, background: T.inputBg, color: T.text, fontSize: 12 }}>{x}</span>)}</div></div>)}
      <div style={{ ...ui.sub, marginTop: 10 }}>Hours, tickets and openings are not confirmed. Check before you go.</div>
    </div>
  </div>;
}

// ── GOALS ───────────────────────────────────────────────────────────────────
function GoalsTab({ T, ui }) {
  const [goals, setGoals, st] = useKV("us_goals", []);
  const [f, setF] = useState({ area: GOAL_AREAS[0], title: "", target: "", due: "" });
  const add = () => { if (!f.title.trim()) return; setGoals(g => [...g, { ...f, id: uid(), progress: 0, done: false }]); setF({ ...f, title: "", target: "", due: "" }); };
  const upd = (id, p) => setGoals(g => g.map(x => x.id === id ? { ...x, ...p } : x));
  const avg = goals.length ? Math.round(goals.reduce((n, g) => n + (g.done ? 100 : g.progress), 0) / goals.length) : 0;
  return <div>
    <Banner state={st} T={T} />
    <div style={ui.card}><div style={ui.h}>2027 goals</div>
      <div style={ui.sub}>One place for everything you want next year. Pick an area, write the goal, give it a target and a date.</div>
      <div style={{ margin: "10px 0 4px", fontSize: 12, color: T.textSub }}>Overall progress {avg}%</div><Bar pct={avg} T={T} />
      <label style={ui.lbl}>Area</label>
      <select style={ui.inp} value={f.area} onChange={e => setF({ ...f, area: e.target.value })}>{GOAL_AREAS.map(a => <option key={a}>{a}</option>)}</select>
      <label style={ui.lbl}>Goal</label><input style={ui.inp} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="e.g. Court wedding in March" />
      <label style={ui.lbl}>How will we know it's done?</label><input style={ui.inp} value={f.target} onChange={e => setF({ ...f, target: e.target.value })} placeholder="Target or measure" />
      <label style={ui.lbl}>Due date</label><input style={ui.inp} type="date" value={f.due} onChange={e => setF({ ...f, due: e.target.value })} />
      <div style={{ marginTop: 12 }}><button style={ui.btn()} onClick={add}>Add goal</button></div>
    </div>
    {GOAL_AREAS.map(a => { const list = goals.filter(g => g.area === a); if (!list.length) return null; return <div key={a} style={ui.card}>
      <div style={{ ...ui.h, fontSize: 16 }}>{a}</div>
      {list.map(g => <div key={g.id} style={{ padding: "10px 0", borderTop: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
          <div style={{ color: T.text, fontWeight: 600, textDecoration: g.done ? "line-through" : "none" }}>{g.title}</div>
          <button style={{ ...ui.btn("#E84838", true), padding: "2px 8px" }} onClick={() => setGoals(x => x.filter(y => y.id !== g.id))}>✕</button></div>
        <div style={ui.sub}>{g.target}{g.due ? ` · due ${fmtDate(g.due)}` : ""}</div>
        <input type="range" min="0" max="100" step="5" value={g.done ? 100 : g.progress} onChange={e => upd(g.id, { progress: Number(e.target.value), done: Number(e.target.value) === 100 })} style={{ width: "100%", marginTop: 6 }} />
        <div style={{ fontSize: 12, color: T.textSub }}>{g.done ? 100 : g.progress}%</div></div>)}
    </div>; })}
  </div>;
}

// ── BECOMING YOU ────────────────────────────────────────────────────────────
const blankYou = () => ({
  ratings: Object.fromEntries(AREAS.map(a => [a, { now: 5, becoming: 8 }])),
  proud: "", drains: "", iam: ["", "", "", "", ""], start: ["", "", ""], stop: ["", "", ""], nonneg: "",
  flaw: { name: "", trigger: "", cost: "", replace: "", scripture: "", who: "", checkin: "" },
  sin: { name: "", trigger: "", cost: "", replace: "", scripture: "", who: "", checkin: "" },
  history: [],
});
function YouTab({ T, ui, names, activeUser }) {
  const [who, setWho] = useState(activeUser || "A");
  return <div>
    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
      {["A", "B"].map(u => <button key={u} style={ui.btn(COLOR[u], who !== u)} onClick={() => setWho(u)}>{names[u]}</button>)}
    </div>
    <YouForm key={who} who={who} mine={who === (activeUser || "A")} T={T} ui={ui} names={names} />
  </div>;
}
function Radar({ ratings, T }) {
  const n = AREAS.length, R = 90, c = 120;
  const pt = (i, v) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [c + Math.cos(a) * R * v / 10, c + Math.sin(a) * R * v / 10]; };
  const poly = k => AREAS.map((a, i) => pt(i, ratings[a][k]).join(",")).join(" ");
  return <svg viewBox="0 0 240 240" style={{ width: "100%", maxWidth: 300 }}>
    {[2, 4, 6, 8, 10].map(r => <polygon key={r} points={AREAS.map((a, i) => pt(i, r).join(",")).join(" ")} fill="none" stroke={T.border} />)}
    <polygon points={poly("becoming")} fill="#3DBF8A22" stroke="#3DBF8A" strokeWidth="2" />
    <polygon points={poly("now")} fill="#E8A83833" stroke="#E8A838" strokeWidth="2" />
    {AREAS.map((a, i) => { const [x, y] = pt(i, 11.6); return <text key={a} x={x} y={y} fontSize="8" fill={T.textSub} textAnchor="middle" dominantBaseline="middle">{a}</text>; })}
  </svg>;
}
function Field({ label, value, onChange, area, ro, ui }) {
  return <div><label style={ui.lbl}>{label}</label>
    {area ? <textarea style={{ ...ui.inp, minHeight: 64 }} value={value} disabled={ro} onChange={e => onChange(e.target.value)} /> : <input style={ui.inp} value={value} disabled={ro} onChange={e => onChange(e.target.value)} />}</div>;
}
function YouForm({ who, mine, T, ui, names }) {
  const [d, setD, st] = useKV(`us_becoming_${who}`, blankYou());
  const data = { ...blankYou(), ...d, flaw: { ...blankYou().flaw, ...(d.flaw || {}) }, sin: { ...blankYou().sin, ...(d.sin || {}) } };
  const ro = !mine;
  const set = p => setD({ ...data, ...p });
  const arr = (k, i, v) => set({ [k]: data[k].map((x, j) => j === i ? v : x) });
  const pat = (k, f, v) => set({ [k]: { ...data[k], [f]: v } });
  const snap = () => set({ history: [...(data.history || []), { date: today(), ratings: JSON.parse(JSON.stringify(data.ratings)) }] });
  const FP = { ro, ui };
  const pattern = (k, title, hint) => <div style={ui.card}><div style={ui.h}>{title}</div><div style={ui.sub}>{hint}</div>
    <Field {...FP} label="What is it?" value={data[k].name} onChange={v => pat(k, "name", v)} />
    <Field {...FP} label="What triggers it?" value={data[k].trigger} onChange={v => pat(k, "trigger", v)} />
    <Field {...FP} label="What does it cost me?" value={data[k].cost} onChange={v => pat(k, "cost", v)} />
    <Field {...FP} label="Replacement habit or virtue" value={data[k].replace} onChange={v => pat(k, "replace", v)} />
    <Field {...FP} label="Scripture to hold" value={data[k].scripture} onChange={v => pat(k, "scripture", v)} />
    <Field {...FP} label="Who holds me accountable, and when" value={data[k].who} onChange={v => pat(k, "who", v)} />
    <Field {...FP} label="Weekly check-in day" value={data[k].checkin} onChange={v => pat(k, "checkin", v)} /></div>;
  return <div>
    <Banner state={st} T={T} />
    {ro && <div style={{ ...ui.sub, marginBottom: 10 }}>You're viewing {names[who]}'s page. Only {names[who]} edits it.</div>}
    <div style={ui.card}><div style={ui.h}>Who I am today and who I'm becoming</div>
      <div style={ui.sub}>Rate each area from 1 to 10. Gold is today, green is who you're becoming.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 10 }}>
        <Radar ratings={data.ratings} T={T} />
        <div style={{ flex: 1, minWidth: 240 }}>
          {AREAS.map(a => <div key={a} style={{ marginBottom: 6 }}>
            <div style={{ fontSize: 12, color: T.text, fontWeight: 600 }}>{a}</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 11, color: T.textSub }}>
              <span>Now {data.ratings[a].now}</span>
              <input type="range" min="1" max="10" disabled={ro} value={data.ratings[a].now} onChange={e => set({ ratings: { ...data.ratings, [a]: { ...data.ratings[a], now: Number(e.target.value) } } })} style={{ flex: 1 }} />
              <span>Goal {data.ratings[a].becoming}</span>
              <input type="range" min="1" max="10" disabled={ro} value={data.ratings[a].becoming} onChange={e => set({ ratings: { ...data.ratings, [a]: { ...data.ratings[a], becoming: Number(e.target.value) } } })} style={{ flex: 1 }} /></div></div>)}
          {!ro && <button style={ui.btn("#3DBF8A")} onClick={snap}>Save today's scores to history</button>}
        </div></div></div>
    <div style={ui.card}>
      <Field {...FP} label="What am I proud of?" value={data.proud} onChange={v => set({ proud: v })} area />
      <Field {...FP} label="What drains me?" value={data.drains} onChange={v => set({ drains: v })} area />
      <label style={ui.lbl}>Five "I am" statements for 2027</label>
      {data.iam.map((x, i) => <input key={i} style={{ ...ui.inp, marginBottom: 6 }} disabled={ro} value={x} onChange={e => arr("iam", i, e.target.value)} placeholder={`I am…`} />)}
      <label style={ui.lbl}>3 habits to start</label>
      {data.start.map((x, i) => <input key={i} style={{ ...ui.inp, marginBottom: 6 }} disabled={ro} value={x} onChange={e => arr("start", i, e.target.value)} />)}
      <label style={ui.lbl}>3 habits to stop</label>
      {data.stop.map((x, i) => <input key={i} style={{ ...ui.inp, marginBottom: 6 }} disabled={ro} value={x} onChange={e => arr("stop", i, e.target.value)} />)}
      <Field {...FP} label="One non-negotiable" value={data.nonneg} onChange={v => set({ nonneg: v })} /></div>
    {pattern("flaw", "One character flaw to work on this year", "Ask each other: what do you see in me? It might be impatience, pride, avoidance, or being critical.")}
    {pattern("sin", "One sin pattern to work on", "A pattern, not a one-time slip. Be specific about the behavior.")}
  </div>;
}

// ── MARRIAGE ────────────────────────────────────────────────────────────────
const MARRIAGE_STEPS = [
  "Talk to Missouri State's international student office or an immigration attorney before setting a date",
  "Pick the target window for the court wedding, and why",
  "Decide where we'll live and study next year",
  "Decide if we still want a larger ceremony later, and when",
  "Set the budget",
  "Choose witnesses (we need 2)",
  "Choose an officiant (Springfield Municipal Judges' office: 417-864-1890)",
  "Both apply in person for the license: Recorder of Deeds, 940 N Boonville Ave, Mon to Fri 8:00 to 4:30, photo ID and proof of age ($51)",
  "Ceremony within 30 days of the license",
  "Return the signed license within 15 days",
  "Outfits and photographer",
  "Tell family and friends",
];
function MarriageTab({ T, ui }) {
  const [m, setM, st] = useKV("us_marriage", { window: "", date: "", where: "", larger: "", budget: "", notes: "", steps: {} });
  const set = p => setM(x => ({ ...x, ...p }));
  const n = MARRIAGE_STEPS.filter((_, i) => m.steps?.[i]).length;
  const F = (label, k, type) => <div><label style={ui.lbl}>{label}</label><input style={ui.inp} type={type || "text"} value={m[k] || ""} onChange={e => set({ [k]: e.target.value })} /></div>;
  return <div><Banner state={st} T={T} />
    <div style={ui.card}><div style={ui.h}>Our court wedding</div>
      <div style={ui.sub}>Rules can change, so confirm with the Recorder of Deeds. Keep ID and Social Security numbers out of this app.</div>
      <div style={{ margin: "10px 0 4px", fontSize: 12, color: T.textSub }}>{n} of {MARRIAGE_STEPS.length} steps done</div><Bar pct={(n / MARRIAGE_STEPS.length) * 100} color="#E84E8A" T={T} />
      {F("Target window (month or range)", "window")}{F("Date, when set", "date", "date")}{F("Where we'll live and study", "where")}{F("Larger ceremony later?", "larger")}{F("Budget", "budget")}
      <label style={ui.lbl}>Notes and conversations to have</label>
      <textarea style={{ ...ui.inp, minHeight: 80 }} value={m.notes || ""} onChange={e => set({ notes: e.target.value })} /></div>
    <div style={ui.card}><div style={ui.h}>Checklist</div>
      {MARRIAGE_STEPS.map((s, i) => <div key={i} onClick={() => set({ steps: { ...(m.steps || {}), [i]: !m.steps?.[i] } })} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: `1px solid ${T.border}`, cursor: "pointer", opacity: m.steps?.[i] ? 0.55 : 1 }}>
        <div style={{ width: 20, height: 20, borderRadius: 6, border: "2px solid #E84E8A", background: m.steps?.[i] ? "#E84E8A" : "transparent", color: "#fff", textAlign: "center", fontSize: 12, lineHeight: "16px", flexShrink: 0 }}>{m.steps?.[i] ? "✓" : ""}</div>
        <div style={{ color: T.text, fontSize: 14, textDecoration: m.steps?.[i] ? "line-through" : "none" }}>{s}</div></div>)}
    </div></div>;
}

// ── PRAYER SLIDESHOW (for the TV) ───────────────────────────────────────────
// Full-screen, big text, one prayer point per slide. Keys: arrows / space / Enter = next,
// Backspace = back, P = auto-play on/off, F = full screen, Esc = close. Tap right/left side on a touch screen.
function Slideshow({ slides, title, onClose, onSeen }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(0);        // seconds per slide, 0 = manual
  const [bar, setBar] = useState(true);       // controls visible
  const hideT = useRef(null);
  const n = slides.length;
  const go = useCallback(d => setI(x => {
    const nx = Math.max(0, Math.min(n - 1, x + d));
    if (d > 0 && onSeen && slides[x]?.key) onSeen(slides[x].key);
    return nx;
  }), [n, slides, onSeen]);
  const wake = () => { setBar(true); clearTimeout(hideT.current); hideT.current = setTimeout(() => setBar(false), 3500); };
  const fs = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch { /* ignore */ } };
  useEffect(() => {
    const k = e => {
      if (["ArrowRight", "ArrowDown", " ", "Enter", "PageDown"].includes(e.key)) { e.preventDefault(); go(1); }
      else if (["ArrowLeft", "ArrowUp", "Backspace", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
      else if (e.key === "Escape") onClose();
      else if (e.key === "f" || e.key === "F") fs();
      else if (e.key === "p" || e.key === "P") setAuto(a => a ? 0 : 20);
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(n - 1);
      wake();
    };
    window.addEventListener("keydown", k);
    const t0 = setTimeout(wake, 0);
    return () => { clearTimeout(t0); window.removeEventListener("keydown", k); clearTimeout(hideT.current); };
  }, [go, n, onClose]);
  useEffect(() => { if (!auto) return; const t = setInterval(() => go(1), auto * 1000); return () => clearInterval(t); }, [auto, go]);
  useEffect(() => { // keep the TV awake and leave full screen on exit
    let lock; try { navigator.wakeLock?.request("screen").then(l => { lock = l; }).catch(() => {}); } catch { /* ignore */ }
    return () => { try { lock?.release(); if (document.fullscreenElement) document.exitFullscreen(); } catch { /* ignore */ } };
  }, []);
  const s = slides[i] || {};
  const big = s.type === "point" || s.type === "declare" || s.type === "req";
  const fz = big ? (s.text.length > 150 ? "clamp(26px,3.6vw,56px)" : s.text.length > 90 ? "clamp(30px,4.4vw,70px)" : "clamp(34px,5.4vw,88px)") : "clamp(34px,5.6vw,92px)";
  const btn = { background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.25)", color: "#fff", borderRadius: 10, padding: "8px 16px", fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" };
  return <div onMouseMove={wake} onTouchStart={wake} role="dialog" aria-label="Prayer slideshow"
    style={{ position: "fixed", inset: 0, zIndex: 9999, color: "#fff", fontFamily: "'DM Sans',sans-serif", cursor: bar ? "default" : "none",
      background: s.type === "declare" ? "radial-gradient(circle at 50% 40%,#5a3b12,#1b1206 75%)" : s.type === "title" ? "radial-gradient(circle at 50% 40%,#3b2a7a,#120d2b 75%)" : "radial-gradient(circle at 50% 40%,#1f2250,#0a0b1e 80%)" }}>
    <div onClick={() => go(-1)} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "30%" }} />
    <div onClick={() => go(1)} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "70%" }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "6vh 8vw", pointerEvents: "none" }}>
      {s.label && <div style={{ fontSize: "clamp(16px,2vw,30px)", letterSpacing: ".14em", textTransform: "uppercase", color: "#c9b6ff", marginBottom: "3.5vh" }}>{s.label}</div>}
      {s.type === "title" ? <>
        <div style={{ fontSize: "clamp(18px,2.4vw,36px)", color: "#ffd479", letterSpacing: ".1em", marginBottom: "3vh" }}>{s.kicker}</div>
        <div style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: fz, lineHeight: 1.15, fontWeight: 700 }}>{s.text}</div>
        {s.sub && <div style={{ marginTop: "4vh", fontSize: "clamp(16px,2vw,30px)", color: "#b9bde8" }}>{s.sub}</div>}
      </> : s.type === "end" ? <>
        <div style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(48px,9vw,150px)" }}>Amen</div>
        <div style={{ marginTop: "3vh", fontSize: "clamp(18px,2.4vw,36px)", color: "#b9bde8" }}>{s.text}</div>
      </> : <>
        <div style={{ fontSize: fz, lineHeight: 1.3, fontStyle: s.type === "declare" ? "italic" : "normal", fontWeight: 500, maxWidth: "1500px" }}>{s.type === "declare" ? `"${s.text}"` : s.text}</div>
        {s.sub && <div style={{ marginTop: "3.5vh", fontSize: "clamp(16px,2vw,30px)", color: "#b9bde8", maxWidth: "1300px", whiteSpace: "pre-wrap" }}>{s.sub}</div>}
      </>}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "rgba(255,255,255,.12)" }}>
      <div style={{ width: `${n > 1 ? (i / (n - 1)) * 100 : 100}%`, height: "100%", background: "#ffd479", transition: "width .3s" }} /></div>
    <div style={{ position: "absolute", left: "2vw", bottom: "2.2vh", fontSize: "clamp(13px,1.4vw,20px)", color: "#8f94c9" }}>{title}  ·  {i + 1} / {n}</div>
    <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8, opacity: bar ? 1 : 0, transition: "opacity .4s", pointerEvents: bar ? "auto" : "none" }}>
      <button style={btn} onClick={() => go(-1)} aria-label="Previous">◀ Back</button>
      <button style={btn} onClick={() => go(1)} aria-label="Next">Next ▶</button>
      <button style={btn} onClick={() => setAuto(a => a === 0 ? 20 : a === 20 ? 40 : 0)}>{auto ? `Auto ${auto}s` : "Auto: off"}</button>
      <button style={btn} onClick={fs}>Full screen</button>
      <button style={{ ...btn, background: "rgba(232,78,138,.35)" }} onClick={onClose}>✕ Close</button>
    </div>
  </div>;
}

// Points of one piece of a session: [{key, g, t, d}]
function piecePoints(piece) {
  const d = CHURCH_DAYS.find(x => x.id === piece.id); if (!d || d.missing || piece.only) return [];
  return d.points.map((p, i) => ({ ...p, key: `${d.id}:${i}`, d })).filter(p => !piece.part || (p.g && piece.part.toLowerCase().includes(p.g.toLowerCase())));
}
const sessionPoints = ss => ss.pieces.flatMap(piecePoints);
// Build the slides for one themed session (a morning or night prayer made from one or more church days).
function sessionSlides(ss, theme, when) {
  const out = [{ type: "title", kicker: `${when.toUpperCase()} · ${theme.toUpperCase()}`, text: ss.title, sub: ss.focus }];
  const decls = [];
  ss.pieces.forEach((pc, pi) => {
    const d = CHURCH_DAYS.find(x => x.id === pc.id); if (!d || d.missing) return;
    if (!pc.only) {
      if (ss.pieces.length > 1) out.push({ type: "title", kicker: `PART ${pi + 1} OF ${ss.pieces.length} · ${theme.toUpperCase()}`, text: d.title, sub: d.refs });
      piecePoints(pc).forEach(p => out.push({ type: "point", key: p.key, label: p.g || `${theme} · ${d.title}`, text: p.t, sub: "" }));
    }
    if (pc.only || !pc.part || pc.decl) d.declare.forEach(x => decls.push({ type: "declare", label: "Declare out loud", text: x }));
  });
  if (decls.length) out.push({ type: "title", kicker: theme.toUpperCase(), text: "Declare out loud", sub: "Say these together, with faith." }, ...decls);
  out.push({ type: "end", text: "In Jesus' name" });
  return out;
}

// ── PRAYER 2027 ─────────────────────────────────────────────────────────────
function ChurchPrayers({ T, ui }) {
  const [prayed, setPrayed, st] = useKV("us_church_prayed", {});
  const [open, setOpen] = useState(null);
  const [lib, setLib] = useState(false);
  const [show, setShow] = useState(null); // {title, slides}
  const total = CHURCH_DAYS.reduce((n, d) => n + d.points.length, 0);
  const got = Object.values(prayed).filter(Boolean).length;
  const tog = k => setPrayed(p => ({ ...p, [k]: !p[k] }));
  const todayKey = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()];
  const tm = SESSIONS[todayKey] || {};
  const start = (ss, theme, when) => setShow({ title: `${when}: ${ss.title}`, slides: sessionSlides(ss, theme, when) });
  const markSeen = useCallback(k => setPrayed(p => p[k] ? p : { ...p, [k]: true }), [setPrayed]);
  const count = d => d.points.filter((_, i) => prayed[`${d.id}:${i}`]).length;
  const sess = (ss, theme, when, dn) => { if (!ss) return null; const pts = sessionPoints(ss), c = pts.filter(p => prayed[p.key]).length;
    return <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0" }}>
      <span style={{ flex: "0 0 62px", fontSize: 12, color: T.textSub }}>{when === "Morning" ? "5 AM" : "10:30 PM"}</span>
      <div style={{ flex: 1, fontSize: 14, color: T.text }}><b>{ss.title}</b><div style={{ fontSize: 12, color: T.textSub }}>{ss.focus}</div></div>
      <span style={{ fontSize: 12, color: T.textSub, whiteSpace: "nowrap" }}>{pts.length ? `${c}/${pts.length}` : ""}</span>
      <button style={{ ...ui.btn("#7c5cbf"), padding: "5px 10px", fontSize: 12 }} onClick={() => start(ss, theme, `${dn} ${when.toLowerCase()}`)}>▶ Slideshow</button></div>; };
  return <div style={ui.card}>
    <Banner state={st} T={T} />
    <div style={ui.h}>Our week of prayer, built from the church's 12 days</div>
    <div style={ui.sub}>The 12 days of prayer are woven into our five themed days, so each morning and night session covers part of them inside that day's theme. Open a slideshow on the TV, press ▶, then use arrow keys, Enter or tap. Points are ticked as you move past them. {got} of {total} prayed.</div>
    <Bar pct={total ? (got / total) * 100 : 0} color="#7c5cbf" T={T} />
    {SESSIONS[todayKey] && <div style={{ margin: "10px 0 4px", padding: 10, borderRadius: 10, background: T.inputBg }}>
      <div style={{ ...ui.lbl, marginTop: 0 }}>Today · {tm.theme}</div>
      {sess(tm.am, tm.theme, "Morning", "Today")}{sess(tm.pm, tm.theme, "Night", "Today")}</div>}
    {DAYS.map(d => { const m = SESSIONS[d.key]; if (!m) return null; return <div key={d.key} style={{ borderTop: `1px solid ${T.border}`, padding: "8px 0 2px" }}>
      <div style={{ fontSize: 13, color: T.text }}><b>{d.name} {d.date.replace("Dec ", "")}</b> <span style={{ color: T.textSub }}>· {m.theme}</span></div>
      {sess(m.am, m.theme, "Morning", d.name)}{sess(m.pm, m.theme, "Night", d.name)}</div>; })}
    <div style={{ borderTop: `1px solid ${T.border}`, marginTop: 8, paddingTop: 8 }}>
      <button onClick={() => setLib(!lib)} style={{ background: "none", border: "none", cursor: "pointer", color: T.accent, fontFamily: "'DM Sans',sans-serif", fontSize: 13, padding: 0 }}>{lib ? "▲" : "▼"} Full reading library: all 12 days with their points and scriptures</button>
      {lib && CHURCH_DAYS.map(d => <div key={d.id} style={{ borderTop: `1px solid ${T.border}`, marginTop: 8 }}>
        <button onClick={() => setOpen(open === d.id ? null : d.id)} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "10px 0", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: T.text, display: "flex", justifyContent: "space-between", gap: 8 }}>
          <span><b>Church Day {d.n} · {d.month}</b><br /><span style={{ fontSize: 13 }}>{d.title}</span></span>
          <span style={{ fontSize: 12, color: T.textSub, whiteSpace: "nowrap" }}>{d.missing ? "not added" : `${count(d)}/${d.points.length}`} {open === d.id ? "▲" : "▼"}</span></button>
        {open === d.id && <div style={{ paddingBottom: 12 }}>
          {d.missing && <div style={ui.sub}>The Day 4 (April) document wasn't added yet. Send it and its prayer points will go here.</div>}
          {d.refs && <div style={{ ...ui.sub, marginBottom: 6 }}>{d.refs}</div>}
          {d.points.map((p, i) => { const k = `${d.id}:${i}`, on = !!prayed[k];
            return <div key={i}>
              {p.g && (i === 0 || d.points[i - 1].g !== p.g) && <div style={{ ...ui.lbl, color: "#7c5cbf" }}>{p.g}</div>}
              <div onClick={() => tog(k)} style={{ display: "flex", gap: 10, padding: "6px 0", cursor: "pointer", alignItems: "flex-start" }}>
                <div style={{ flex: "0 0 20px", height: 20, borderRadius: 6, border: "2px solid #7c5cbf", background: on ? "#7c5cbf" : "transparent", color: "#fff", fontSize: 12, textAlign: "center", lineHeight: "16px" }}>{on ? "✓" : ""}</div>
                <div style={{ fontSize: 14, color: T.text, lineHeight: 1.45, textDecoration: on ? "line-through" : "none", opacity: on ? .6 : 1 }}>{p.t}</div></div></div>; })}
          {d.declare.length > 0 && <div style={{ marginTop: 8, padding: 10, borderRadius: 10, background: T.inputBg }}>
            <div style={{ ...ui.lbl, marginTop: 0 }}>Declare out loud</div>
            {d.declare.map((x, i) => <div key={i} style={{ fontSize: 14, color: T.text, fontStyle: "italic", padding: "2px 0" }}>"{x}"</div>)}</div>}
        </div>}
      </div>)}
    </div>
    {show && <Slideshow title={show.title} slides={show.slides} onSeen={markSeen} onClose={() => setShow(null)} />}
  </div>;
}

function PrayerTab({ T, ui, names, activeUser }) {
  const [list, setList, st] = useKV("us_prayers", []);
  const [decl, setDecl, st2] = useKV("us_declarations", []);
  const [f, setF] = useState({ title: "", body: "", area: PRAYER_AREAS[0] });
  const [dtext, setDtext] = useState("");
  const [filter, setFilter] = useState("All");
  const [ans, setAns] = useState(null); // {id, note}
  const add = () => { if (!f.title.trim()) return; setList(l => [...l, { ...f, id: uid(), by: activeUser || "A", createdAt: today(), answered: false }]); setF({ ...f, title: "", body: "" }); };
  const markAnswered = () => { setList(l => l.map(p => p.id === ans.id ? { ...p, answered: true, answeredAt: today(), answerNote: ans.note } : p)); setAns(null); };
  const open = list.filter(p => !p.answered && (filter === "All" || p.area === filter));
  const [reqShow, setReqShow] = useState(false);
  const reqSlides = useMemo(() => [{ type: "title", kicker: "OUR PRAYER REQUESTS FOR 2027", text: "What we are asking God for", sub: `${list.filter(p => !p.answered).length} open` },
    ...list.filter(p => !p.answered).map(p => ({ type: "req", label: p.area, text: p.title, sub: p.body || "" })), { type: "end", text: "In Jesus' name" }], [list]);
  return <div><Banner state={st === "ready" && st2 === "ready" ? "ready" : (st === "offline" || st2 === "offline" ? "offline" : "loading")} T={T} />
    <ChurchPrayers T={T} ui={ui} />
    <div style={ui.card}><div style={ui.h}>Prayer requests for 2027</div>
      {reqShow && <Slideshow title="Our requests" slides={reqSlides} onClose={() => setReqShow(false)} />}
      {list.some(p => !p.answered) && <div style={{ marginBottom: 8 }}><button style={ui.btn("#7c5cbf", true)} onClick={() => setReqShow(true)}>▶ Slideshow of our open requests</button></div>}
      <div style={ui.sub}>Write it down now. When God answers, mark it answered and say how. It moves to "What God did" so you can look back.</div>
      <label style={ui.lbl}>Area</label>
      <select style={ui.inp} value={f.area} onChange={e => setF({ ...f, area: e.target.value })}>{PRAYER_AREAS.map(a => <option key={a}>{a}</option>)}</select>
      <label style={ui.lbl}>Request</label><input style={ui.inp} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="What are we asking God for?" />
      <label style={ui.lbl}>Details or scripture</label><textarea style={{ ...ui.inp, minHeight: 60 }} value={f.body} onChange={e => setF({ ...f, body: e.target.value })} />
      <div style={{ marginTop: 10 }}><button style={ui.btn()} onClick={add}>Add request</button></div></div>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
      {["All", ...PRAYER_AREAS].map(a => <button key={a} onClick={() => setFilter(a)} style={{ ...ui.btn(T.accent, filter !== a), padding: "4px 10px", fontSize: 12 }}>{a}</button>)}</div>
    {open.length === 0 && <div style={ui.sub}>No open requests{filter !== "All" ? " in " + filter : ""}.</div>}
    {open.map(p => <div key={p.id} style={ui.card}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div><div style={{ color: T.text, fontWeight: 700 }}>{p.title}</div>
          <div style={{ fontSize: 11, color: COLOR[p.by] }}>{p.area} · {names[p.by]} · {fmtDate(p.createdAt)}</div></div>
        <button style={{ ...ui.btn("#E84838", true), padding: "2px 8px", height: 28 }} onClick={() => setList(l => l.filter(x => x.id !== p.id))}>✕</button></div>
      {p.body && <div style={{ ...ui.sub, marginTop: 6 }}>{p.body}</div>}
      {ans?.id === p.id ? <div style={{ marginTop: 10 }}>
        <label style={ui.lbl}>How did God answer?</label>
        <textarea style={{ ...ui.inp, minHeight: 60 }} value={ans.note} onChange={e => setAns({ ...ans, note: e.target.value })} />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}><button style={ui.btn("#3DBF8A")} onClick={markAnswered}>Save as answered</button><button style={ui.btn(T.textSub, true)} onClick={() => setAns(null)}>Cancel</button></div></div>
        : <div style={{ marginTop: 10 }}><button style={ui.btn("#3DBF8A", true)} onClick={() => setAns({ id: p.id, note: "" })}>Mark answered ✓</button></div>}
    </div>)}
    <div style={ui.card}><div style={ui.h}>Declarations over 2027</div>
      <div style={ui.sub}>Words you speak over your future together.</div>
      <textarea style={{ ...ui.inp, minHeight: 60, marginTop: 8 }} value={dtext} onChange={e => setDtext(e.target.value)} placeholder="We declare…" />
      <div style={{ margin: "8px 0" }}><button style={ui.btn()} onClick={() => { if (!dtext.trim()) return; setDecl(l => [...l, { id: uid(), text: dtext, by: activeUser || "A", date: today() }]); setDtext(""); }}>Add declaration</button></div>
      {decl.map(d => <div key={d.id} style={{ padding: "8px 0", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div><div style={{ color: T.text, fontSize: 14, fontStyle: "italic" }}>"{d.text}"</div><div style={{ fontSize: 11, color: COLOR[d.by] }}>{names[d.by]} · {fmtDate(d.date)}</div></div>
        <button style={{ ...ui.btn("#E84838", true), padding: "2px 8px", height: 28 }} onClick={() => setDecl(l => l.filter(x => x.id !== d.id))}>✕</button></div>)}
    </div></div>;
}

// ── WHAT GOD DID (testimonies + gratitude) ──────────────────────────────────
function TestimonyTab({ T, ui, names, activeUser }) {
  const [prayers, , st] = useKV("us_prayers", []);
  const [grat, setGrat, st2] = useKV("us_gratitude", []);
  const [t, setT] = useState("");
  const answered = prayers.filter(p => p.answered).sort((a, b) => (b.answeredAt || "").localeCompare(a.answeredAt || ""));
  return <div><Banner state={st === "ready" && st2 === "ready" ? "ready" : (st === "offline" || st2 === "offline" ? "offline" : "loading")} T={T} />
    <div style={ui.card}><div style={ui.h}>What God has done for us</div>
      <div style={ui.sub}>{answered.length} answered prayer{answered.length === 1 ? "" : "s"} and {grat.length} thank-you note{grat.length === 1 ? "" : "s"}. Look back here when you need to remember.</div></div>
    {answered.map(p => <div key={p.id} style={{ ...ui.card, borderLeft: "4px solid #3DBF8A" }}>
      <div style={{ color: T.text, fontWeight: 700 }}>✨ {p.title}</div>
      <div style={{ fontSize: 11, color: T.textSub }}>Asked {fmtDate(p.createdAt)} · Answered {fmtDate(p.answeredAt)} · {p.area}</div>
      {p.answerNote && <div style={{ ...ui.sub, color: T.text, marginTop: 6 }}>{p.answerNote}</div>}</div>)}
    <div style={ui.card}><div style={ui.h}>Thank-you notes</div>
      <textarea style={{ ...ui.inp, minHeight: 60 }} value={t} onChange={e => setT(e.target.value)} placeholder="Today I'm thankful for…" />
      <div style={{ margin: "8px 0" }}><button style={ui.btn("#3DBF8A")} onClick={() => { if (!t.trim()) return; setGrat(l => [{ id: uid(), text: t, by: activeUser || "A", date: today() }, ...l]); setT(""); }}>Save</button></div>
      {grat.map(g => <div key={g.id} style={{ padding: "8px 0", borderTop: `1px solid ${T.border}` }}>
        <div style={{ color: T.text, fontSize: 14 }}>{g.text}</div><div style={{ fontSize: 11, color: COLOR[g.by] }}>{names[g.by]} · {fmtDate(g.date)}</div></div>)}</div></div>;
}

// ── LOCKET (photos) ─────────────────────────────────────────────────────────
function shrink(file, max, q) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const img = new Image();
      img.onerror = rej;
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", q));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const LOCKET_TAGS = ["California trip", "Wedding", "Branson", "Vision board", "Date night", "Us", "Family"];
function LocketTab({ T, ui, names, activeUser }) {
  const [mem, setMem, st] = useKV("us_memories", []);
  const [thumbs, setThumbs] = useState({});
  const [busy, setBusy] = useState("");
  const [meta, setMeta] = useState({ caption: "", place: "", tag: LOCKET_TAGS[0], date: today() });
  const [view, setView] = useState(null); // {id, src}
  const [tagF, setTagF] = useState("All");
  const fileRef = useRef(null);
  useEffect(() => {
    const need = mem.filter(m => !thumbs[m.id]).map(m => "us_thumb_" + m.id);
    if (!need.length) return;
    kvGetMany(need).then(r => setThumbs(t => { const n = { ...t }; Object.entries(r).forEach(([k, v]) => { n[k.replace("us_thumb_", "")] = v; }); return n; }));
  }, [mem]); // eslint-disable-line
  const upload = async files => {
    if (!files.length || st !== "ready") return;
    const added = [];
    for (let i = 0; i < files.length; i++) {
      setBusy(`Saving photo ${i + 1} of ${files.length}…`);
      try {
        const full = await shrink(files[i], 1280, 0.72), th = await shrink(files[i], 360, 0.65);
        const id = uid();
        const ok1 = await kvSet("us_photo_" + id, full), ok2 = await kvSet("us_thumb_" + id, th);
        if (!ok1 || !ok2) { setBusy("A photo didn't save. Check your connection and try again."); continue; }
        added.push({ id, ...meta, by: activeUser || "A", addedAt: today() });
        setThumbs(t => ({ ...t, [id]: th }));
      } catch { setBusy("Couldn't read one of the photos."); }
    }
    if (added.length) { setMem(m => [...added, ...m]); setBusy(""); }
    if (fileRef.current) fileRef.current.value = "";
  };
  const open = async m => { setView({ id: m.id, src: thumbs[m.id] }); const r = await kvGet("us_photo_" + m.id); if (r.ok && r.value) setView(v => v && v.id === m.id ? { ...v, src: r.value } : v); };
  const del = async id => { if (!window.confirm("Delete this photo for both of you?")) return; setMem(m => m.filter(x => x.id !== id)); setView(null); await kvDel("us_photo_" + id); await kvDel("us_thumb_" + id); };
  const tags = ["All", ...Array.from(new Set(mem.map(m => m.tag)))];
  const shown = mem.filter(m => tagF === "All" || m.tag === tagF).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const cur = view && mem.find(m => m.id === view.id);
  return <div><Banner state={st} T={T} />
    <div style={ui.card}><div style={ui.h}>Our Locket</div>
      <div style={ui.sub}>Photos from the trip and the year, shared between you two. Each photo is shrunk before it's saved.</div>
      <label style={ui.lbl}>Caption</label><input style={ui.inp} value={meta.caption} onChange={e => setMeta({ ...meta, caption: e.target.value })} placeholder="What's happening in this one?" />
      <label style={ui.lbl}>Place</label><input style={ui.inp} value={meta.place} onChange={e => setMeta({ ...meta, place: e.target.value })} placeholder="e.g. Tina's Wedding Chapel" />
      <label style={ui.lbl}>Album</label>
      <select style={ui.inp} value={meta.tag} onChange={e => setMeta({ ...meta, tag: e.target.value })}>{LOCKET_TAGS.map(t => <option key={t}>{t}</option>)}</select>
      <label style={ui.lbl}>Date</label><input style={ui.inp} type="date" value={meta.date} onChange={e => setMeta({ ...meta, date: e.target.value })} />
      <div style={{ marginTop: 12 }}>
        <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => upload(Array.from(e.target.files))} />
        <button style={ui.btn()} disabled={st !== "ready"} onClick={() => fileRef.current?.click()}>📷 Add photos</button>
        {busy && <span style={{ marginLeft: 10, fontSize: 12, color: T.textSub }}>{busy}</span>}</div></div>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
      {tags.map(a => <button key={a} onClick={() => setTagF(a)} style={{ ...ui.btn(T.accent, tagF !== a), padding: "4px 10px", fontSize: 12 }}>{a}</button>)}</div>
    {shown.length === 0 && <div style={ui.sub}>No photos yet. Add your first one above.</div>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 10 }}>
      {shown.map(m => <div key={m.id} onClick={() => open(m)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden", cursor: "pointer" }}>
        <div style={{ aspectRatio: "1/1", background: T.inputBg }}>{thumbs[m.id] && <img alt={m.caption || "photo"} src={thumbs[m.id]} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}</div>
        <div style={{ padding: 8 }}><div style={{ fontSize: 12, color: T.text, fontWeight: 600 }}>{m.caption || m.tag}</div><div style={{ fontSize: 10, color: T.textSub }}>{fmtDate(m.date)}{m.place ? " · " + m.place : ""}</div></div></div>)}</div>
    {view && cur && <div onClick={() => setView(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.88)", zIndex: 1000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <img alt={cur.caption || "photo"} src={view.src} style={{ maxWidth: "100%", maxHeight: "75vh", borderRadius: 10 }} onClick={e => e.stopPropagation()} />
      <div style={{ color: "#fff", marginTop: 10, textAlign: "center" }} onClick={e => e.stopPropagation()}>
        <div style={{ fontWeight: 700 }}>{cur.caption}</div><div style={{ fontSize: 12, opacity: .8 }}>{fmtDate(cur.date)}{cur.place ? " · " + cur.place : ""} · added by {names[cur.by]}</div>
        <button style={{ ...ui.btn("#E84838", true), marginTop: 10 }} onClick={() => del(cur.id)}>Delete photo</button></div></div>}
  </div>;
}

// ── ANALYTICS ───────────────────────────────────────────────────────────────
function StatsTab({ T, ui, names }) {
  const [done, , s1] = useKV("us_week_done", {});
  const [income, , s2] = useKV("us_week_income", {});
  const [goals, , s3] = useKV("us_goals", []);
  const [prayers, , s4] = useKV("us_prayers", []);
  const [grat, , s5] = useKV("us_gratitude", []);
  const [yA, , s6] = useKV("us_becoming_A", null);
  const [yB, , s7] = useKV("us_becoming_B", null);
  const [mem, , s8] = useKV("us_memories", []);
  const [cp, , s9] = useKV("us_church_prayed", {});
  const states = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
  const hrs = { prayer: [0, 0], plan: [0, 0], work: [0, 0], outing: [0, 0] };
  DAYS.forEach(d => d.events.forEach((e, i) => { const h = tmh(e.e) - tmh(e.s); if (hrs[e.c]) { hrs[e.c][1] += h; if (done[`e:${d.key}:${i}`]) hrs[e.c][0] += h; } }));
  const earned = Object.values(income).reduce((n, v) => n + (Number(v) || 0), 0);
  const gAvg = goals.length ? Math.round(goals.reduce((n, g) => n + (g.done ? 100 : g.progress), 0) / goals.length) : 0;
  const ans = prayers.filter(p => p.answered).length;
  const tiles = [["Answered prayers", `${ans} of ${prayers.length}`], ["Thank-you notes", grat.length], ["Goals avg progress", gAvg + "%"], ["Photos in Locket", mem.length], ["Church prayer points prayed", `${Object.values(cp).filter(Boolean).length} of ${CHURCH_DAYS.reduce((n, d) => n + d.points.length, 0)}`]];
  const gap = y => { if (!y?.ratings) return null; const v = AREAS.map(a => y.ratings[a].becoming - y.ratings[a].now); const i = v.indexOf(Math.max(...v)); return v[i] > 0 ? `${AREAS[i]} (${v[i]} points to grow)` : null; };
  const trend = y => (y?.history || []).map(h => ({ date: h.date, avg: AREAS.reduce((n, a) => n + h.ratings[a].now, 0) / AREAS.length }));
  return <div><Banner state={states.includes("offline") ? "offline" : states.every(s => s === "ready") ? "ready" : "loading"} T={T} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10, marginBottom: 14 }}>
      {tiles.map(([l, v]) => <div key={l} style={{ ...ui.card, marginBottom: 0, textAlign: "center" }}><div style={{ fontSize: 24, fontWeight: 700, color: T.text }}>{v}</div><div style={ui.sub}>{l}</div></div>)}</div>
    <div style={ui.card}><div style={ui.h}>This week, hours done vs planned</div>
      {[["prayer", "🙏 Prayer"], ["plan", "🧠 Planning"], ["work", "🛵 Deliveries"], ["outing", "🎉 Outings and fun"]].map(([k, l]) => <div key={k} style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 13, color: T.text, display: "flex", justifyContent: "space-between" }}><span>{l}</span><span>{hrs[k][0].toFixed(1)} of {hrs[k][1].toFixed(1)} h</span></div>
        <Bar pct={hrs[k][1] ? (hrs[k][0] / hrs[k][1]) * 100 : 0} color={CATEGORIES[k].color} T={T} /></div>)}</div>
    <div style={ui.card}><div style={ui.h}>Delivery income</div>
      <div style={{ fontSize: 13, color: T.text }}>${earned} of ${WEEK_GOAL.toLocaleString()} goal</div><Bar pct={(earned / WEEK_GOAL) * 100} color="#3DBF8A" T={T} />
      <div style={{ display: "flex", gap: 6, marginTop: 10, alignItems: "flex-end", height: 80 }}>
        {DAYS.map(d => { const v = Number(income[d.key]) || 0; return <div key={d.key} style={{ flex: 1, textAlign: "center" }}>
          <div style={{ height: Math.min(60, (v / 300) * 60), background: "#3DBF8A", borderRadius: 4, minHeight: v ? 3 : 0 }} /><div style={{ fontSize: 10, color: T.textSub }}>{d.name}</div></div>; })}</div></div>
    <div style={ui.card}><div style={ui.h}>Becoming You</div>
      {[["A", yA], ["B", yB]].map(([u, y]) => <div key={u} style={{ padding: "8px 0", borderTop: `1px solid ${T.border}` }}>
        <div style={{ color: COLOR[u], fontWeight: 700 }}>{names[u]}</div>
        <div style={ui.sub}>{y ? (gap(y) ? "Biggest gap: " + gap(y) : "No gaps set yet") : "Not started"}{y?.flaw?.name ? ` · Flaw: ${y.flaw.name}` : ""}{y?.sin?.name ? ` · Sin pattern: ${y.sin.name}` : ""}</div>
        {trend(y).length > 0 && <div style={{ fontSize: 12, color: T.textSub }}>Average score over time: {trend(y).map(t => `${fmtDate(t.date)} ${t.avg.toFixed(1)}`).join("  →  ")}</div>}</div>)}</div>
  </div>;
}

// ── WEEKLY REVIEW ───────────────────────────────────────────────────────────
function ReviewTab({ T, ui, names, activeUser }) {
  const [list, setList, st] = useKV("us_reviews", []);
  const [f, setF] = useState({ wins: "", lessons: "", thanks: "", next: "" });
  const save = () => { if (!Object.values(f).some(v => v.trim())) return; setList(l => [{ id: uid(), date: today(), by: activeUser || "A", ...f }, ...l]); setF({ wins: "", lessons: "", thanks: "", next: "" }); };
  const q = [["wins", "What went well this week?"], ["lessons", "What did we learn or need to change?"], ["thanks", "What are we thankful to God for?"], ["next", "What are the top 3 things for next week?"]];
  return <div><Banner state={st} T={T} />
    <div style={ui.card}><div style={ui.h}>Sunday review</div>
      {q.map(([k, l]) => <div key={k}><label style={ui.lbl}>{l}</label><textarea style={{ ...ui.inp, minHeight: 60 }} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>)}
      <div style={{ marginTop: 10 }}><button style={ui.btn()} onClick={save}>Save review</button></div></div>
    {list.map(r => <div key={r.id} style={ui.card}><div style={{ fontSize: 12, color: COLOR[r.by] }}>{names[r.by]} · {fmtDate(r.date)}</div>
      {q.map(([k, l]) => r[k] ? <div key={k} style={{ marginTop: 6 }}><div style={{ fontSize: 11, color: T.textSub, fontWeight: 700 }}>{l}</div><div style={{ color: T.text, fontSize: 14, whiteSpace: "pre-wrap" }}>{r[k]}</div></div> : null)}</div>)}
  </div>;
}

// ── ROOT ────────────────────────────────────────────────────────────────────
export default function BecomingUsApp({ names, T, activeUser, onBack }) {
  const ui = useUI(T);
  const [tab, setTab] = useState(() => { try { return localStorage.getItem("together_us_tab") || "week"; } catch { return "week"; } });
  const pick = t => { setTab(t); try { localStorage.setItem("together_us_tab", t); } catch { /* storage unavailable */ } };
  const common = { T, ui, names, activeUser };
  return <div style={{ position: "fixed", inset: 0, background: T.bg, overflowY: "auto", fontFamily: "'DM Sans',sans-serif", color: T.text }}>
    <div style={{ position: "sticky", top: 0, zIndex: 5, background: T.topbar, backdropFilter: "blur(8px)", borderBottom: `1px solid ${T.border}`, padding: "10px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, maxWidth: 980, margin: "0 auto" }}>
        <button style={ui.btn(T.textSub, true)} onClick={onBack}>← Back</button>
        <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 22, color: T.accent }}>Becoming Us 💞</div></div>
      <div className="us-tabs" style={{ display: "flex", gap: 6, overflowX: "auto", maxWidth: 980, margin: "8px auto 0", paddingBottom: 2 }}>
        {TABS.map(([k, l]) => <button key={k} onClick={() => pick(k)} style={{ ...ui.btn(T.accent, tab !== k), whiteSpace: "nowrap", padding: "6px 12px" }}>{l}</button>)}</div>
      <select className="us-tabs-select" value={tab} onChange={e => pick(e.target.value)} aria-label="Section"
        style={{ ...ui.inp, display: "none", maxWidth: 980, margin: "8px auto 0", fontWeight: 600 }}>
        {TABS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "16px 14px 60px" }}>
      {tab === "week" && <WeekTab {...common} />}
      {tab === "goals" && <GoalsTab {...common} />}
      {tab === "you" && <YouTab {...common} />}
      {tab === "marriage" && <MarriageTab {...common} />}
      {tab === "prayer" && <PrayerTab {...common} />}
      {tab === "testimony" && <TestimonyTab {...common} />}
      {tab === "locket" && <LocketTab {...common} />}
      {tab === "stats" && <StatsTab {...common} />}
      {tab === "review" && <ReviewTab {...common} />}
    </div></div>;
}

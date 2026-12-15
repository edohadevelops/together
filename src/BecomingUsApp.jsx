// ── Becoming Us ─────────────────────────────────────────────────────────────
// A shared space for Amen & Gloria: this week's plan, 2027 goals, "Becoming You"
// worksheets, marriage plan, prayers & testimonies, a photo Locket and analytics.
// Data lives in the same `together_data` table as the rest of Together, under keys
// that all start with `us_` so nothing else is touched.
import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { YR_SESSIONS, YR_TOTAL, GOAL_AREAS_YR } from "./yearReview.js";
import { CATEGORIES, DAYS, WEEK_GOAL, OPTION_BANK } from "./becomingUsSchedule.js";
import { CHURCH_DAYS, SESSIONS, SHORT, SCRIPT_V, OLD_SCRIPT } from "./churchPrayers.js";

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
const TABS = [["week", "📅 Week"], ["yearreview", "🧭 Year Review"], ["goals", "🎯 Goals"], ["you", "🌱 Becoming You"], ["marriage", "💍 Marriage"], ["prayer", "🙏 Prayer 2027"], ["testimony", "✨ What God did"], ["locket", "📸 Locket"], ["stats", "📊 Analytics"], ["review", "📝 Review"]];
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
// The week is editable: blocks are stored in `us_week_plan` (seeded from the default schedule on first edit).
const seedPlan = () => Object.fromEntries(DAYS.map(d => [d.key, d.events.map((e, i) => ({ ...e, id: `${d.key}${i}` }))]));
const hm = h => { const m = Math.round(h * 60), H = Math.min(23, Math.floor(m / 60)), M = m >= 1440 ? 59 : m % 60; return `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`; };
function usePlan() {
  const [saved, setSaved, st] = useKV("us_week_plan", null);
  const plan = useMemo(() => DAYS.map(d => ({ ...d, events: [...(saved?.[d.key] || seedPlan()[d.key])].sort((a, b) => tmh(a.s) - tmh(b.s)) })), [saved]);
  const edit = useCallback(fn => setSaved(prev => { const n = JSON.parse(JSON.stringify(prev || seedPlan())); fn(n); return n; }), [setSaved]);
  return [plan, edit, st, setSaved];
}
const CAT_ICON = { prayer: "🙏", plan: "🧠", work: "🛵", outing: "🎉", meal: "🍽️", rest: "🛋️", travel: "🚗", church: "⛪", wind: "🌙" };
const TCOLS = [["5–6 AM", 5, 6], ["6–10 AM", 6, 10], ["10–1:30", 10, 13.5], ["1:30–5 PM", 13.5, 17], ["5–10:30 PM", 17, 22.5], ["10:30 PM +", 22.5, 25]];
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
function EventBlock({ e, done, tick, style, choice, drag }) {
  const k = `e:${e.id}`, on = !!done[k];
  return <div role="button" tabIndex={0} draggable={!!drag} onDragStart={drag ? ev => drag.start(ev, e) : undefined} onClick={() => tick(k)} onKeyDown={ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tick(k); } }} title={`${e.t} ${e.s} to ${e.e}`}
    style={{ position: "absolute", overflow: "hidden", textAlign: "left", cursor: drag ? "grab" : "pointer", border: "2px solid rgba(0,0,0,.25)", borderRadius: 8, padding: "3px 5px", color: "#fff", fontSize: 11, lineHeight: 1.2, fontFamily: "'DM Sans',sans-serif", background: CATEGORIES[e.c].color, opacity: on ? 0.45 : 1, boxSizing: "border-box", ...style }}>
    <b style={{ textDecoration: on ? "line-through" : "none" }}>{on ? "✓ " : ""}{e.t}</b><div style={{ opacity: .85, fontSize: 10 }}>{e.s}–{e.e}{e.o ? " · " + (choice?.[e.id] || "pick one") : ""}</div></div>;
}
function HorizontalView({ T, plan, done, tick, choice, dnd }) {
  const HW = 64, ROWH = 84, w = (W_END - W_START) * HW;
  const hours = Array.from({ length: W_END - W_START }, (_, i) => W_START + i);
  return <div style={{ overflowX: "auto", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, marginBottom: 14 }}>
    <div style={{ minWidth: "max-content" }}>
      <div style={{ display: "flex", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ flex: "0 0 74px" }} />
        {hours.map(h => <div key={h} style={{ flex: `0 0 ${HW}px`, fontSize: 10, color: T.textSub, padding: "6px 0 6px 3px", borderLeft: `1px solid ${T.border}` }}>{hourLabel(h)}</div>)}
      </div>
      {plan.map(d => <div key={d.key} style={{ display: "flex", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ flex: "0 0 74px", padding: 8, position: "sticky", left: 0, background: T.surface, zIndex: 2, borderRight: `1px solid ${T.border}` }}>
          <div style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{d.name} {d.date.replace("Dec ", "")}</div><div style={{ fontSize: 10, color: T.textSub }}>{d.theme}</div></div>
        <div onDragOver={ev => ev.preventDefault()} onDrop={ev => { ev.preventDefault(); const dr = dnd.ref.current; if (!dr) return; const r = ev.currentTarget.getBoundingClientRect(); dnd.move(dr, d.key, W_START + (ev.clientX - r.left - dr.offX) / HW); }} style={{ position: "relative", height: ROWH, width: w, flex: "0 0 auto", backgroundImage: `linear-gradient(to right, ${T.border} 1px, transparent 1px)`, backgroundSize: `${HW}px 100%` }}>
          {laneify(d.events).map(e => <EventBlock key={e.id} e={e} d={d} done={done} tick={tick} choice={choice} drag={dnd}
            style={{ left: (tmh(e.s) - W_START) * HW, width: Math.max(22, (tmh(e.e) - tmh(e.s)) * HW), top: (e.lane * ROWH) / e.lanes, height: ROWH / e.lanes }} />)}
        </div></div>)}
    </div></div>;
}
function CalendarView({ T, plan, done, tick, choice, dnd }) {
  const CP = 56, CH = (W_END - W_START) * CP;
  return <div style={{ overflowX: "auto", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, marginBottom: 14 }}>
    <div style={{ display: "grid", gridTemplateColumns: "48px repeat(7, minmax(120px, 1fr))", minWidth: 900 }}>
      <div />
      {plan.map(d => <div key={d.key} style={{ padding: 8, borderLeft: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}` }}><div style={{ color: T.text, fontWeight: 700, fontSize: 13 }}>{d.name} {d.date.replace("Dec ", "")}</div><div style={{ fontSize: 10, color: T.textSub }}>{d.theme}</div></div>)}
      <div style={{ position: "relative", height: CH }}>{Array.from({ length: W_END - W_START }, (_, i) => <div key={i} style={{ position: "absolute", top: i * CP, right: 4, fontSize: 10, color: T.textSub, transform: "translateY(-50%)" }}>{i ? hourLabel(W_START + i) : ""}</div>)}</div>
      {plan.map(d => <div key={d.key} onDragOver={ev => ev.preventDefault()} onDrop={ev => { ev.preventDefault(); const dr = dnd.ref.current; if (!dr) return; const r = ev.currentTarget.getBoundingClientRect(); dnd.move(dr, d.key, W_START + (ev.clientY - r.top - dr.offY) / CP); }} style={{ position: "relative", height: CH, borderLeft: `1px solid ${T.border}`, backgroundImage: `linear-gradient(to bottom, ${T.border} 1px, transparent 1px)`, backgroundSize: `100% ${CP}px` }}>
        {laneify(d.events).map(e => <EventBlock key={e.id} e={e} d={d} done={done} tick={tick} choice={choice} drag={dnd}
          style={{ top: (tmh(e.s) - W_START) * CP, height: Math.max(18, (tmh(e.e) - tmh(e.s)) * CP), left: `${(e.lane * 100) / e.lanes}%`, width: `${100 / e.lanes}%` }} />)}
      </div>)}
    </div></div>;
}

// ── WEEK ────────────────────────────────────────────────────────────────────
function EventEditor({ e, day, ui, T, onSave, onDelete, onCancel }) {
  const [x, setX] = useState({ ...e, day, opts: (e.o || []).join(", ") });
  const set = o => setX(v => ({ ...v, ...o }));
  return <div onClick={ev => ev.stopPropagation()} style={{ background: T.inputBg, borderRadius: 12, padding: 10, margin: "6px 0" }}>
    <label style={{ ...ui.lbl, marginTop: 0 }}>Title</label><input style={ui.inp} value={x.t} onChange={ev => set({ t: ev.target.value })} />
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 110px" }}><label style={ui.lbl}>Day</label><select style={ui.inp} value={x.day} onChange={ev => set({ day: ev.target.value })}>{DAYS.map(d => <option key={d.key} value={d.key}>{d.name} {d.date}</option>)}</select></div>
      <div style={{ flex: "1 1 90px" }}><label style={ui.lbl}>Start</label><input style={ui.inp} type="time" value={x.s} onChange={ev => set({ s: ev.target.value })} /></div>
      <div style={{ flex: "1 1 90px" }}><label style={ui.lbl}>End</label><input style={ui.inp} type="time" value={x.e} onChange={ev => set({ e: ev.target.value })} /></div>
      <div style={{ flex: "1 1 130px" }}><label style={ui.lbl}>Type</label><select style={ui.inp} value={x.c} onChange={ev => set({ c: ev.target.value })}>{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></div></div>
    <label style={ui.lbl}>Note</label><input style={ui.inp} value={x.n || ""} onChange={ev => set({ n: ev.target.value })} />
    <label style={ui.lbl}>Options to pick from (separate with commas, leave empty if none)</label><input style={ui.inp} value={x.opts} onChange={ev => set({ opts: ev.target.value })} placeholder="this, this, this" />
    <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
      <button style={ui.btn()} onClick={() => { if (!x.t.trim() || !x.s || !x.e || tmh(x.e) <= tmh(x.s)) return; const { day: dk, opts, ...rest } = x; const o = opts.split(",").map(v => v.trim()).filter(Boolean); const ev = { ...rest }; if (o.length) ev.o = o; else delete ev.o; if (!ev.n) delete ev.n; onSave(ev, dk); }}>Save</button>
      <button style={ui.btn(T.accent, true)} onClick={onCancel}>Cancel</button>
      {onDelete && <button style={ui.btn("#d6457a", true)} onClick={onDelete}>Delete block</button>}</div>
    {tmh(x.e) <= tmh(x.s) && <div style={{ ...ui.sub, color: "#d6457a" }}>End time must be after the start time.</div>}
  </div>;
}

function WeekTab({ T, ui }) {
  const [done, setDone, st] = useKV("us_week_done", {});
  const [income, setIncome, st2] = useKV("us_week_income", {});
  const [choice, setChoice, st3] = useKV("us_week_choice", {});
  const [plan, edit, st4, setSaved] = usePlan();
  const todayStr = today();
  const startIdx = DAYS.findIndex(d => `2026-12-${d.date.replace("Dec ", "").padStart(2, "0")}` === todayStr);
  const [di, setDi] = useState(startIdx >= 0 ? startIdx : 0);
  const [wview, setWview] = useState(() => { try { return localStorage.getItem("together_us_weekview") || "table"; } catch { return "table"; } });
  const [editId, setEditId] = useState(null);   // block being edited, or "new"
  const [confirmReset, setConfirmReset] = useState(false);
  const pickView = v => { setWview(v); try { localStorage.setItem("together_us_weekview", v); } catch { /* storage unavailable */ } };
  const day = plan[di];
  const listRef = useRef(null);
  const dragRef = useRef(null);
  const tick = k => setDone(d => ({ ...d, [k]: !d[k] }));
  // move a block to a day (and a start time, if given), keeping its length
  const moveBlock = useCallback((id, dayKey, startH) => edit(n => {
    let ev = null; for (const k of Object.keys(n)) { const i = n[k].findIndex(x => x.id === id); if (i >= 0) { ev = n[k].splice(i, 1)[0]; break; } }
    if (!ev) return;
    if (startH != null) { const dur = tmh(ev.e) - tmh(ev.s); const s0 = Math.max(0, Math.min(24 - dur, Math.round(startH * 4) / 4)); ev.s = hm(s0); ev.e = hm(s0 + dur); }
    n[dayKey].push(ev);
  }), [edit]);
  const dnd = { ref: dragRef,
    start: (ev, e) => { const r = ev.currentTarget.getBoundingClientRect(); dragRef.current = { id: e.id, offX: ev.clientX - r.left, offY: ev.clientY - r.top }; try { ev.dataTransfer.setData("text/plain", e.id); ev.dataTransfer.effectAllowed = "move"; } catch { /* ignore */ } },
    move: (dr, dayKey, startH) => { moveBlock(dr.id, dayKey, startH); dragRef.current = null; } };
  const saveBlock = (ev, dk) => { edit(n => { for (const k of Object.keys(n)) { const i = n[k].findIndex(x => x.id === ev.id); if (i >= 0) { n[k].splice(i, 1); break; } } n[dk].push(ev); }); setEditId(null); const ni = DAYS.findIndex(d => d.key === dk); if (ni >= 0) setDi(ni); };
  const delBlock = id => { edit(n => { for (const k of Object.keys(n)) n[k] = n[k].filter(x => x.id !== id); }); setEditId(null); };
  const dayDone = name => { const d = plan.find(x => x.name === name); const n = d.events.filter(e => done[`e:${e.id}`]).length; return `${n}/${d.events.length} done`; };
  const totalBlocks = plan.reduce((n, d) => n + d.events.length, 0);
  const ids = new Set(plan.flatMap(d => d.events.map(e => `e:${e.id}`)));
  const doneBlocks = Object.entries(done).filter(([k, v]) => v && ids.has(k)).length;
  const earned = Object.values(income).reduce((n, v) => n + (Number(v) || 0), 0);
  const table = plan.map(d => ({ d, cells: TCOLS.map(([, a, b]) => d.events.filter(e => tmh(e.s) >= a && tmh(e.s) < b)) }));
  const st5 = [st, st2, st3, st4];
  return <div>
    <Banner state={st5.includes("offline") ? "offline" : st5.every(x => x === "ready") ? "ready" : "loading"} T={T} />
    <div style={ui.card}>
      <div style={ui.h}>Becoming You Week · Dec 14 to 20</div>
      <div style={ui.sub}>Everything here can be changed and it saves. In the timetable and calendar, drag a block to another day or time. In the day list, tap ✎ to edit a block, change its day or time, delete it, or add a new one. Tap a block to check it off. Slots with choices let you pick one in the day list.</div>
      <div style={{ margin: "12px 0 4px", fontSize: 12, color: T.textSub }}>Whole week: {doneBlocks} of {totalBlocks} steps done</div>
      <Bar pct={totalBlocks ? (doneBlocks / totalBlocks) * 100 : 0} T={T} />
      <label style={ui.lbl}>How do you want to see the week?</label>
      <select style={ui.inp} value={wview} onChange={e => pickView(e.target.value)} aria-label="Week view">
        <option value="table">Table: big color blocks (at a glance)</option>
        <option value="horizontal">Horizontal timetable: days as rows, time across (drag blocks)</option>
        <option value="calendar">Calendar: days as columns, time down (drag blocks)</option>
        <option value="day">Day checklist only</option>
      </select>
    </div>
    {wview === "horizontal" && <HorizontalView T={T} plan={plan} done={done} tick={tick} choice={choice} dnd={dnd} />}
    {wview === "calendar" && <CalendarView T={T} plan={plan} done={done} tick={tick} choice={choice} dnd={dnd} />}
    {wview === "table" && <div style={{ ...ui.card, overflowX: "auto", padding: 10 }}>
      <table style={{ borderCollapse: "separate", borderSpacing: 5, minWidth: 760, width: "100%", tableLayout: "fixed" }}>
        <thead><tr><th style={{ width: 54 }} />{TCOLS.map(([c], i) => <th key={i} style={{ color: T.textSub, fontSize: 12, padding: 4 }}>{c}</th>)}</tr></thead>
        <tbody>{table.map(({ d, cells }) => <tr key={d.key}>
          <th style={{ color: T.text, fontSize: 14, textAlign: "left" }}>{d.name}<div style={{ fontSize: 10, color: T.textSub, fontWeight: 400 }}>{d.date}</div><div style={{ fontSize: 10, color: "#3DBF8A", fontWeight: 700 }}>{dayDone(d.name)}</div></th>
          {cells.map((evs, i) => { const f = evs[0]; return <td key={i} onClick={() => { setDi(plan.findIndex(x => x.key === d.key)); setTimeout(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }}
            style={{ background: f ? CATEGORIES[f.c].color : T.inputBg, color: "#fff", borderRadius: 12, padding: "8px 6px", textAlign: "center", cursor: "pointer", height: 104, verticalAlign: "middle", opacity: f ? 1 : .5 }}>
            {f ? <><div style={{ fontSize: 22 }}>{CAT_ICON[f.c]}</div>
              <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>{f.t}</div>
              {f.o && <div style={{ fontSize: 10, opacity: .9, marginTop: 2 }}>{choice[f.id] || "pick one"}</div>}
              {evs.length > 1 && <div style={{ fontSize: 10, opacity: .9, marginTop: 2 }}>{evs.slice(1, 3).map(x => x.t).join(" · ")}{evs.length > 3 ? ` +${evs.length - 3}` : ""}</div>}</>
              : <div style={{ fontSize: 11, color: T.textSub }}>free</div>}</td>; })}
        </tr>)}</tbody>
      </table>
    </div>}
    <div style={ui.card} ref={listRef}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {plan.map((d, i) => <button key={d.key} onClick={() => { setDi(i); setEditId(null); }}
          onDragOver={ev => ev.preventDefault()} onDrop={ev => { ev.preventDefault(); const dr = dragRef.current; if (dr) { moveBlock(dr.id, d.key, null); dragRef.current = null; } }}
          style={{ ...ui.btn(T.accent, i !== di), padding: "6px 12px" }}>{d.name} {d.date.replace("Dec ", "")}</button>)}
      </div>
      <div style={{ ...ui.h, fontSize: 17 }}>{day.name} {day.date} · {day.theme}</div>
      <div style={{ ...ui.sub, marginBottom: 4 }}>Drag a row onto another day's button above to move it there.</div>
      {day.events.map(e => { const k = `e:${e.id}`;
        if (editId === e.id) return <EventEditor key={e.id} e={e} day={day.key} ui={ui} T={T} onSave={saveBlock} onDelete={() => delBlock(e.id)} onCancel={() => setEditId(null)} />;
        return <div key={e.id} draggable onDragStart={ev => dnd.start(ev, e)} onClick={() => tick(k)} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 4px", borderBottom: `1px solid ${T.border}`, cursor: "pointer", opacity: done[k] ? 0.55 : 1 }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${CATEGORIES[e.c].color}`, background: done[k] ? CATEGORIES[e.c].color : "transparent", color: "#fff", fontSize: 13, textAlign: "center", lineHeight: "18px", flexShrink: 0 }}>{done[k] ? "✓" : ""}</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: T.text, fontSize: 14, fontWeight: 600, textDecoration: done[k] ? "line-through" : "none" }}>{e.t}</div>
          <div style={{ fontSize: 12, color: T.textSub }}>{e.s} to {e.e} · {CATEGORIES[e.c].label}{e.n ? " · " + e.n : ""}</div>
          {e.o && <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
            {e.o.map(o => { const on = choice[e.id] === o; return <button key={o} onClick={ev => { ev.stopPropagation(); setChoice(c => ({ ...c, [e.id]: on ? null : o })); }}
              style={{ padding: "5px 10px", borderRadius: 99, border: `1.5px solid ${CATEGORIES[e.c].color}`, background: on ? CATEGORIES[e.c].color : "transparent", color: on ? "#fff" : T.text, fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "left" }}>{on ? "✓ " : ""}{o}</button>; })}
            {!choice[e.id] && <span style={{ fontSize: 11, color: T.textSub, alignSelf: "center" }}>pick one when you decide</span>}</div>}
        </div>
        <button aria-label={`Edit ${e.t}`} onClick={ev => { ev.stopPropagation(); setEditId(e.id); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: T.textSub }}>✎</button></div>; })}
      {editId === "new" ? <EventEditor e={{ id: uid(), t: "", s: "12:00", e: "13:00", c: "plan" }} day={day.key} ui={ui} T={T} onSave={saveBlock} onCancel={() => setEditId(null)} />
        : <div style={{ marginTop: 8 }}><button style={ui.btn(T.accent, true)} onClick={() => setEditId("new")}>+ Add a block to {day.name}</button></div>}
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
      <div style={{ marginTop: 12 }}>{confirmReset ? <>
        <span style={{ fontSize: 12, color: T.textSub }}>Put the whole week back to the original plan? </span>
        <button style={ui.btn("#d6457a")} onClick={() => { setSaved(null); setConfirmReset(false); }}>Yes, reset</button> <button style={ui.btn(T.accent, true)} onClick={() => setConfirmReset(false)}>No</button></>
        : <button style={ui.btn(T.accent, true)} onClick={() => setConfirmReset(true)}>Reset week to the original plan</button>}</div>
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

// Text that shrinks until it fully fits its box, so nothing on a slide is ever cut off.
function FitText({ text, max, min = 14, maxH = "60vh", style }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    let sz = max; el.style.fontSize = `${sz}px`;
    while (el.scrollHeight > el.clientHeight + 1 && sz > min) { sz -= 2; el.style.fontSize = `${sz}px`; }
  }, [text, max, min, maxH]);
  return <div ref={ref} style={{ ...style, maxHeight: maxH, overflow: "hidden" }}>{text}</div>;
}
const fitBase = () => (typeof window === "undefined" ? 1200 : Math.min(window.innerWidth, window.innerHeight * 1.78));

// Bible text for the readings (KJV, loaded from a public Bible API; falls back to just the reference).
const BIBLE = new Map();
const bibleLink = r => `https://www.biblegateway.com/passage/?search=${encodeURIComponent(r)}&version=KJV`;
function loadScripture(r) {
  if (!BIBLE.has(r)) { const o = { text: null, pages: [], p: null };
    o.p = fetch(`https://bible-api.com/${encodeURIComponent(r)}?translation=kjv`).then(x => x.ok ? x.json() : {}).then(j => {
      const vs = Array.isArray(j.verses) && j.verses.length ? j.verses.map(v => `${v.verse} ${String(v.text).replace(/\s+/g, " ").trim()}`) : (j.text || "").trim().split(/\n+/).filter(Boolean);
      o.text = vs.join(" "); o.pages = [];
      let cur = ""; vs.forEach(v => { if (cur && (cur + " " + v).length > 340) { o.pages.push(cur); cur = v; } else cur = cur ? cur + "\n" + v : v; });
      if (cur) o.pages.push(cur);
    }).catch(() => { o.text = ""; o.pages = []; });
    BIBLE.set(r, o); }
  return BIBLE.get(r);
}
function Scripture({ passage, page }) {
  const [, bump] = useState(0);
  const o = loadScripture(passage);
  useEffect(() => { let live = true; o.p.then(() => { if (live) bump(x => x + 1); }); return () => { live = false; }; }, [o]);
  const t = o.pages[page] ?? (o.text === null ? null : ""), n = (t || "").length, np = o.pages.length;
  return <>
    <div style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(24px,3.2vw,50px)", color: "#ffd479", marginBottom: "2.5vh" }}>{passage}{np > 1 ? <span style={{ fontSize: ".5em", color: "#8f94c9" }}>  ·  part {page + 1} of {np}</span> : null}</div>
    {t === null ? <div style={{ fontSize: "clamp(18px,2vw,30px)", color: "#b9bde8" }}>Loading the reading…</div>
      : t ? <FitText key={`${passage}${page}`} text={t} max={Math.round(fitBase() * (n > 260 ? 0.04 : 0.052))} maxH="58vh" style={{ lineHeight: 1.45, whiteSpace: "pre-wrap", textAlign: "left", maxWidth: 1400 }} />
      : <div style={{ fontSize: "clamp(20px,2.6vw,40px)", color: "#b9bde8" }}>Open your Bible and read {passage} together.</div>}
    {t && <div style={{ marginTop: "2vh", fontSize: "clamp(13px,1.3vw,20px)", color: "#8f94c9" }}>King James Version · take turns reading the verses</div>}
  </>;
}

// ── PRAYER SLIDESHOW (for the TV) ───────────────────────────────────────────
// Full-screen, big text, one prayer point per slide. Keys: arrows / space / Enter = next,
// Backspace = back, P = auto-play on/off, F = full screen, Esc = close. Tap right/left side on a touch screen.
function Slideshow({ slides, title, onClose, onSeen }) {
  const [pos, setPos] = useState({ i: 0, pg: 0 }); // slide index + page inside a long Bible reading
  const i = pos.i;
  const [auto, setAuto] = useState(0);        // seconds per slide, 0 = manual
  const [bar, setBar] = useState(true);       // controls visible
  const hideT = useRef(null);
  const n = slides.length;
  const go = useCallback(d => setPos(p => {
    const cur = slides[p.i];
    if (cur?.type === "scripture") { const pages = BIBLE.get(cur.passage)?.pages.length || 1, np = p.pg + d; if (np >= 0 && np < pages) return { i: p.i, pg: np }; }
    const ni = Math.max(0, Math.min(n - 1, p.i + d)); if (ni === p.i) return p;
    if (d > 0 && onSeen && cur?.key) onSeen(cur.key);
    const t = slides[ni];
    return { i: ni, pg: d < 0 && t?.type === "scripture" ? Math.max(0, (BIBLE.get(t.passage)?.pages.length || 1) - 1) : 0 };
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
      else if (e.key === "Home") setPos({ i: 0, pg: 0 });
      else if (e.key === "End") setPos({ i: n - 1, pg: 0 });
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
  useEffect(() => { slides.forEach(x => { if (x.type === "scripture") loadScripture(x.passage); }); }, [slides]);
  const s = slides[i] || {};
  const big = s.type === "point" || s.type === "declare" || s.type === "req";
  const fz = big ? (s.text.length > 150 ? "clamp(26px,3.6vw,56px)" : s.text.length > 90 ? "clamp(30px,4.4vw,70px)" : "clamp(34px,5.4vw,88px)") : "clamp(34px,5.6vw,92px)";
  const btn = { background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.25)", color: "#fff", borderRadius: 10, padding: "8px 16px", fontSize: 16, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" };
  return <div onMouseMove={wake} onTouchStart={wake} role="dialog" aria-label="Prayer slideshow"
    style={{ position: "fixed", inset: 0, zIndex: 9999, color: "#fff", fontFamily: "'DM Sans',sans-serif", cursor: bar ? "default" : "none",
      background: s.type === "scripture" ? "radial-gradient(circle at 50% 40%,#17415a,#06141d 80%)" : s.type === "declare" ? "radial-gradient(circle at 50% 40%,#5a3b12,#1b1206 75%)" : s.type === "title" ? "radial-gradient(circle at 50% 40%,#3b2a7a,#120d2b 75%)" : "radial-gradient(circle at 50% 40%,#1f2250,#0a0b1e 80%)" }}>
    <div onClick={() => go(-1)} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "30%" }} />
    <div onClick={() => go(1)} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "70%" }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "6vh 8vw", pointerEvents: "none" }}>
      {s.label && <div style={{ fontSize: "clamp(16px,2vw,30px)", letterSpacing: ".14em", textTransform: "uppercase", color: "#c9b6ff", marginBottom: "3.5vh" }}>{s.label}</div>}
      {s.type === "scripture" ? <Scripture passage={s.passage} page={pos.pg} /> : s.type === "title" ? <>
        <div style={{ fontSize: "clamp(18px,2.4vw,36px)", color: "#ffd479", letterSpacing: ".1em", marginBottom: "3vh" }}>{s.kicker}</div>
        <div style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: fz, lineHeight: 1.15, fontWeight: 700 }}>{s.text}</div>
        {s.sub && <div style={{ marginTop: "4vh", fontSize: "clamp(16px,2vw,30px)", color: "#b9bde8" }}>{s.sub}</div>}
      </> : s.type === "end" ? <>
        <div style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "clamp(48px,9vw,150px)" }}>Amen</div>
        <div style={{ marginTop: "3vh", fontSize: "clamp(18px,2.4vw,36px)", color: "#b9bde8" }}>{s.text}</div>
      </> : <>
        <FitText key={i} text={s.type === "declare" ? `"${s.text}"` : s.text} max={Math.round(fitBase() * (s.text.length > 150 ? 0.044 : s.text.length > 70 ? 0.06 : s.text.length > 36 ? 0.08 : 0.1))} maxH="62vh" style={{ lineHeight: 1.3, fontStyle: s.type === "declare" ? "italic" : "normal", fontWeight: 500, maxWidth: 1500 }} />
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

// ── Prayer plan: the church days woven into our themed days, fully editable and saved ──
function piecePoints(piece) {
  const d = CHURCH_DAYS.find(x => x.id === piece.id); if (!d || d.missing || piece.only) return [];
  return d.points.map((p, i) => ({ ...p, i, key: `${d.id}:${i}`, d })).filter(p => !piece.part || (p.g && piece.part.toLowerCase().includes(p.g.toLowerCase())));
}
function seedSession(ss, slot) {
  const pts = [], decl = [];
  ss.pieces.forEach(pc => { if (pc.own) { pc.own.forEach((o, j) => pts.push({ k: `n:${slot}:${j}`, t: o.t, f: o.f, g: "", s: "Our own" })); return; } const d = CHURCH_DAYS.find(x => x.id === pc.id); if (!d || d.missing) return;
    piecePoints(pc).forEach(p => pts.push({ k: p.key, t: SHORT[d.id]?.[p.i] || p.t, f: p.t, g: p.g, s: d.title }));
    if (pc.only || !pc.part || pc.decl) decl.push(...d.declare); });
  return { title: ss.title, focus: ss.focus, scripture: [...(ss.scripture || [])], pts, decl };
}
const seedPrayer = () => ({ nv: SCRIPT_V, ...Object.fromEntries(Object.entries(SESSIONS).map(([k, v]) => [k, { am: v.am ? seedSession(v.am, k + "am") : null, pm: v.pm ? seedSession(v.pm, k + "pm") : null }])) });
// Upgrade a plan saved before the longer readings and extra points: only untouched readings are replaced, and only missing new points are added.
function upgradePrayer(n) {
  const seed = seedPrayer();
  for (const k of Object.keys(SESSIONS)) for (const w of ["am", "pm"]) { const cur = n[k]?.[w], sd = seed[k]?.[w]; if (!cur || !sd) continue;
    if (JSON.stringify(cur.scripture) === JSON.stringify(OLD_SCRIPT[k][w])) cur.scripture = sd.scripture;
    cur.pts.forEach(x => { const m = sd.pts.find(y => y.k === x.k); if (m && m.f && x.t === m.f) x.t = m.t; });
    sd.pts.forEach((p, idx) => { if (p.k.startsWith("n:") && !cur.pts.some(x => x.k === p.k)) cur.pts.splice(Math.min(idx, cur.pts.length), 0, p); }); }
  n.nv = SCRIPT_V;
}
function usePrayerPlan() {
  const [saved, setSaved, st] = useKV("us_prayer_plan", null);
  const plan = useMemo(() => saved || seedPrayer(), [saved]);
  const edit = useCallback(fn => setSaved(prev => { const n = JSON.parse(JSON.stringify(prev || seedPrayer())); fn(n); return n; }), [setSaved]);
  useEffect(() => { if (st === "ready" && saved && saved.nv !== SCRIPT_V) edit(upgradePrayer); }, [st, saved, edit]);
  return [plan, edit, st, setSaved];
}
// Build the slides for one session: title, Bible readings, prayer points, then declarations.
function sessionSlides(ss, theme, when) {
  const out = [{ type: "title", kicker: `${when.toUpperCase()} · ${theme.toUpperCase()}`, text: ss.title, sub: ss.focus }];
  (ss.scripture || []).forEach(r => out.push({ type: "scripture", passage: r, label: "Read together" }));
  if (ss.pts.length) out.push({ type: "title", kicker: theme.toUpperCase(), text: "Let us pray", sub: ss.focus });
  ss.pts.forEach(p => out.push({ type: "point", key: p.k, label: p.g || p.s || theme, text: p.t, sub: "" }));
  if (ss.decl.length) out.push({ type: "title", kicker: theme.toUpperCase(), text: "Declare out loud", sub: "Say these together, with faith." }, ...ss.decl.map(x => ({ type: "declare", label: "Declare out loud", text: x })));
  out.push({ type: "end", text: "In Jesus' name" });
  return out;
}
// Text box that saves when you click away (so we do not save on every keystroke).
function Draft({ value, onCommit, area, style, placeholder }) {
  const [v, setV] = useState(value); const [prev, setPrev] = useState(value);
  if (value !== prev) { setPrev(value); setV(value); }
  const P = area ? "textarea" : "input";
  return <P style={style} value={v} placeholder={placeholder} onChange={e => setV(e.target.value)} onBlur={() => { if (v !== value) onCommit(v); }} />;
}
const WHEN = { am: "morning", pm: "night" };

function ChurchPrayers({ T, ui }) {
  const [prayed, setPrayed, st] = useKV("us_church_prayed", {});
  const [plan, edit, st2, setSaved] = usePrayerPlan();
  const [open, setOpen] = useState(null);
  const [lib, setLib] = useState(false);
  const [custom, setCustom] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [show, setShow] = useState(null); // {title, slides}
  const [newPt, setNewPt] = useState({});
  const pdrag = useRef(null);
  const slots = DAYS.flatMap(d => ["am", "pm"].filter(w => plan[d.key]?.[w]).map(w => ({ d: d.key, w, name: `${d.name} ${WHEN[w]}` })));
  const allPts = slots.flatMap(x => plan[x.d][x.w].pts);
  const total = allPts.length, got = allPts.filter(p => prayed[p.k]).length;
  const tog = k => setPrayed(p => ({ ...p, [k]: !p[k] }));
  const todayKey = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date().getDay()];
  const start = (ss, theme, when) => setShow({ title: `${when}: ${ss.title}`, slides: sessionSlides(ss, theme, when) });
  const markSeen = useCallback(k => setPrayed(p => p[k] ? p : { ...p, [k]: true }), [setPrayed]);
  const count = d => d.points.filter((_, i) => prayed[`${d.id}:${i}`]).length;
  const patch = (d, w, o) => edit(n => { Object.assign(n[d][w], o); });
  const movePt = (from, to) => edit(n => {
    const [pt] = n[from.d][from.w].pts.splice(from.i, 1); const arr = n[to.d][to.w].pts;
    let ti = to.i == null ? arr.length : to.i; if (from.d === to.d && from.w === to.w && from.i < ti) ti--; arr.splice(Math.max(0, ti), 0, pt); });
  const addPt = (d, w) => { const t = (newPt[`${d}${w}`] || "").trim(); if (!t) return; edit(n => { n[d][w].pts.push({ k: "c:" + uid(), t, g: "", s: "" }); }); setNewPt(x => ({ ...x, [`${d}${w}`]: "" })); };
  // Both sessions of a day as one slideshow: all the readings first, then all the prayer points, then the declarations.
  const comboBtn = (d, theme, name) => { const a = plan[d]?.am, b = plan[d]?.pm; if (!a || !b) return null;
    const ss = { title: `${theme}: morning and night together`, focus: `${a.title}, then ${b.title}.`, scripture: [...new Set([...a.scripture, ...b.scripture])], pts: [...a.pts, ...b.pts], decl: [...new Set([...a.decl, ...b.decl])] };
    return <button style={{ ...ui.btn("#7c5cbf"), padding: "6px 12px", fontSize: 13, marginTop: 6 }} onClick={() => start(ss, theme, `${name} · whole day`)}>▶ Both sessions together ({ss.scripture.length} readings, {ss.pts.length} points)</button>; };
  const refs = ss => ss.scripture.map(r => <a key={r} href={bibleLink(r)} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ color: T.accent, marginRight: 8, whiteSpace: "nowrap" }}>{r}</a>);

  const sessRow = (d, w, theme, dn) => { const ss = plan[d]?.[w]; if (!ss) return null; const c = ss.pts.filter(p => prayed[p.k]).length;
    return <div key={w}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0" }}>
        <span style={{ flex: "0 0 62px", fontSize: 12, color: T.textSub }}>{w === "am" ? "5 AM" : "10:30 PM"}</span>
        <div style={{ flex: 1, fontSize: 14, color: T.text }}><b>{ss.title}</b><div style={{ fontSize: 12, color: T.textSub }}>{ss.focus}</div>
          {ss.scripture.length > 0 && <div style={{ fontSize: 12, marginTop: 2 }}>📖 {refs(ss)}</div>}</div>
        <span style={{ fontSize: 12, color: T.textSub, whiteSpace: "nowrap" }}>{ss.pts.length ? `${c}/${ss.pts.length}` : ""}</span>
        <button style={{ ...ui.btn("#7c5cbf"), padding: "5px 10px", fontSize: 12 }} onClick={() => start(ss, theme, `${dn} ${WHEN[w]}`)}>▶ Slideshow</button></div>
      {custom && <div style={{ background: T.inputBg, borderRadius: 12, padding: 10, margin: "4px 0 10px" }}>
        <label style={{ ...ui.lbl, marginTop: 0 }}>Session title</label><Draft style={ui.inp} value={ss.title} onCommit={v => patch(d, w, { title: v })} />
        <label style={ui.lbl}>Focus</label><Draft style={ui.inp} value={ss.focus} onCommit={v => patch(d, w, { focus: v })} />
        <label style={ui.lbl}>Bible readings (separate with commas, e.g. Psalm 23, John 3:16-17)</label>
        <Draft style={ui.inp} value={ss.scripture.join(", ")} onCommit={v => patch(d, w, { scripture: v.split(",").map(x => x.trim()).filter(Boolean) })} />
        <label style={ui.lbl}>Prayer points ({ss.pts.length}): drag to reorder or to another session</label>
        <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (pdrag.current) { movePt(pdrag.current, { d, w, i: null }); pdrag.current = null; } }}
          style={{ minHeight: 20, borderRadius: 8, border: `1px dashed ${T.border}`, padding: 4 }}>
          {ss.pts.length === 0 && <div style={{ ...ui.sub, padding: 6 }}>No points. Drop one here or add below.</div>}
          {ss.pts.map((p, i) => <div key={p.k} draggable onDragStart={e => { pdrag.current = { d, w, i }; try { e.dataTransfer.setData("text/plain", p.k); e.dataTransfer.effectAllowed = "move"; } catch { /* ignore */ } }}
            onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); e.stopPropagation(); if (pdrag.current) { movePt(pdrag.current, { d, w, i }); pdrag.current = null; } }}
            style={{ display: "flex", gap: 6, alignItems: "center", padding: "3px 0" }}>
            <span title="Drag" style={{ cursor: "grab", color: T.textSub, fontSize: 16 }}>⠿</span>
            <Draft style={{ ...ui.inp, flex: 1, minWidth: 0 }} value={p.t} onCommit={v => edit(n => { n[d][w].pts[i].t = v; })} />
            <button aria-label="Move up" disabled={i === 0} onClick={() => movePt({ d, w, i }, { d, w, i: i - 1 })} style={{ background: "none", border: "none", cursor: "pointer", color: T.textSub }}>▲</button>
            <button aria-label="Move down" disabled={i === ss.pts.length - 1} onClick={() => movePt({ d, w, i }, { d, w, i: i + 2 })} style={{ background: "none", border: "none", cursor: "pointer", color: T.textSub }}>▼</button>
            <select aria-label="Move to session" value="" onChange={e => { const [d2, w2] = e.target.value.split("|"); if (d2) movePt({ d, w, i }, { d: d2, w: w2, i: null }); }} style={{ ...ui.inp, width: 84, padding: "4px 2px", fontSize: 11 }}>
              <option value="">Move to…</option>{slots.filter(x => !(x.d === d && x.w === w)).map(x => <option key={x.d + x.w} value={`${x.d}|${x.w}`}>{x.name}</option>)}</select>
            <button aria-label="Delete point" onClick={() => edit(n => { n[d][w].pts.splice(i, 1); })} style={{ background: "none", border: "none", cursor: "pointer", color: "#d6457a" }}>✕</button></div>)}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <input style={{ ...ui.inp, flex: 1 }} value={newPt[`${d}${w}`] || ""} onChange={e => setNewPt(x => ({ ...x, [`${d}${w}`]: e.target.value }))} onKeyDown={e => { if (e.key === "Enter") addPt(d, w); }} placeholder="Add our own prayer point" />
          <button style={ui.btn()} onClick={() => addPt(d, w)}>Add</button></div>
        <label style={ui.lbl}>Declarations, one per line</label>
        <Draft area style={{ ...ui.inp, minHeight: 70 }} value={ss.decl.join("\n")} onCommit={v => patch(d, w, { decl: v.split("\n").map(x => x.trim()).filter(Boolean) })} />
      </div>}
    </div>; };

  return <div style={ui.card}>
    <Banner state={[st, st2].includes("offline") ? "offline" : [st, st2].every(x => x === "ready") ? "ready" : "loading"} T={T} />
    <div style={ui.h}>Our week of prayer, built from the church's 12 days</div>
    <div style={ui.sub}>The 12 days of prayer are woven into our five themed days. Each session has Bible readings to read together, then the prayer points. Press ▶ Slideshow on the TV, then use arrow keys, Enter or tap. Points are ticked as you move past them. {got} of {total} prayed.</div>
    <Bar pct={total ? (got / total) * 100 : 0} color="#7c5cbf" T={T} />
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "10px 0" }}>
      <button style={ui.btn("#7c5cbf", !custom)} onClick={() => setCustom(!custom)}>{custom ? "✓ Done customizing" : "✎ Customize prayers"}</button>
      {custom && (confirmReset ? <><button style={ui.btn("#d6457a")} onClick={() => { setSaved(null); setConfirmReset(false); }}>Yes, reset all prayers</button><button style={ui.btn(T.accent, true)} onClick={() => setConfirmReset(false)}>No</button></>
        : <button style={ui.btn(T.accent, true)} onClick={() => setConfirmReset(true)}>Reset to the original</button>)}</div>
    {custom && <div style={ui.sub}>Edit any title, reading, point or declaration, then click away to save. Drag the ⠿ handle to reorder, or to another session, or use ▲ ▼ and Move to… on a phone.</div>}
    {!custom && SESSIONS[todayKey] && <div style={{ margin: "4px 0", padding: 10, borderRadius: 10, background: T.inputBg }}>
      <div style={{ ...ui.lbl, marginTop: 0 }}>Today · {SESSIONS[todayKey].theme}</div>
      {sessRow(todayKey, "am", SESSIONS[todayKey].theme, "Today")}{sessRow(todayKey, "pm", SESSIONS[todayKey].theme, "Today")}{comboBtn(todayKey, SESSIONS[todayKey].theme, "Today")}</div>}
    {DAYS.map(d => { const m = SESSIONS[d.key]; if (!m) return null; return <div key={d.key} style={{ borderTop: `1px solid ${T.border}`, padding: "8px 0 2px" }}>
      <div style={{ fontSize: 13, color: T.text }}><b>{d.name} {d.date.replace("Dec ", "")}</b> <span style={{ color: T.textSub }}>· {m.theme}</span></div>
      {sessRow(d.key, "am", m.theme, d.name)}{sessRow(d.key, "pm", m.theme, d.name)}{comboBtn(d.key, m.theme, d.name)}</div>; })}
    <div style={{ borderTop: `1px solid ${T.border}`, marginTop: 8, paddingTop: 8 }}>
      <button onClick={() => setLib(!lib)} style={{ background: "none", border: "none", cursor: "pointer", color: T.accent, fontFamily: "'DM Sans',sans-serif", fontSize: 13, padding: 0 }}>{lib ? "▲" : "▼"} Full reading library: the original 12 church days with scriptures</button>
      {lib && CHURCH_DAYS.map(d => <div key={d.id} style={{ borderTop: `1px solid ${T.border}`, marginTop: 8 }}>
        <button onClick={() => setOpen(open === d.id ? null : d.id)} style={{ width: "100%", textAlign: "left", background: "none", border: "none", padding: "10px 0", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: T.text, display: "flex", justifyContent: "space-between", gap: 8 }}>
          <span><b>Church Day {d.n} · {d.month}</b><br /><span style={{ fontSize: 13 }}>{d.title}</span></span>
          <span style={{ fontSize: 12, color: T.textSub, whiteSpace: "nowrap" }}>{d.missing ? "not added" : `${count(d)}/${d.points.length}`} {open === d.id ? "▲" : "▼"}</span></button>
        {open === d.id && <div style={{ paddingBottom: 12 }}>
          {d.missing && <div style={ui.sub}>The Day 4 (April) document wasn't added yet. Send it and its prayer points will go here.</div>}
          {d.refs && <div style={{ ...ui.sub, marginBottom: 6 }}>{d.refs.split(",").map(r => r.trim()).map(r => <a key={r} href={bibleLink(r)} target="_blank" rel="noreferrer" style={{ color: T.accent, marginRight: 8 }}>{r}</a>)}</div>}
          {d.points.map((p, i) => { const k = `${d.id}:${i}`, on = !!prayed[k];
            return <div key={i}>
              {p.g && (i === 0 || d.points[i - 1].g !== p.g) && <div style={{ ...ui.lbl, color: "#7c5cbf" }}>{p.g}</div>}
              <div onClick={() => tog(k)} style={{ display: "flex", gap: 10, padding: "6px 0", cursor: "pointer", alignItems: "flex-start" }}>
                <div style={{ flex: "0 0 20px", height: 20, borderRadius: 6, border: "2px solid #7c5cbf", background: on ? "#7c5cbf" : "transparent", color: "#fff", fontSize: 12, textAlign: "center", lineHeight: "16px" }}>{on ? "✓" : ""}</div>
                <div style={{ fontSize: 14, color: T.text, lineHeight: 1.45, textDecoration: on ? "line-through" : "none", opacity: on ? .6 : 1 }}>{p.t}</div></div></div>; })}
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
  const [plan] = usePlan();
  const states = [s1, s2, s3, s4, s5, s6, s7, s8, s9];
  const hrs = { prayer: [0, 0], plan: [0, 0], work: [0, 0], outing: [0, 0] };
  plan.forEach(d => d.events.forEach(e => { const h = tmh(e.e) - tmh(e.s); if (hrs[e.c]) { hrs[e.c][1] += h; if (done[`e:${e.id}`]) hrs[e.c][0] += h; } }));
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
// ── YEAR REVIEW (guided questions, saved per person, goals with action steps, PDF reports) ──
const yrKey = q => q.id2 || q.id;
const isGoals = q => q.t === "goals" || q.t === "usgoals";
const yrFilled = (q, v) => v != null && (isGoals(q) ? Array.isArray(v) && v.some(g => String(g.g || "").trim()) : q.t === "text" ? String(v).trim() !== "" : Object.values(v).some(x => String(x ?? "").trim() !== ""));
const fillP = (t, p) => String(t || "").replaceAll("{p}", p);
const SES_STYLE = { s1: ["🪞", "#8b5cf6"], s2: ["💞", "#e84e8a"], s3: ["🔭", "#2f9bd6"], s4: ["🧠", "#e8a838"], s5: ["🌿", "#3dbf8a"], s6: ["🏡", "#ee7a3c"], s7: ["🎯", "#d6457a"] };
const CHEERS = ["Honest answers grow gardens 🌱", "That took courage 💪", "Writing it down makes it real ✍️", "Look at you growing 🌟", "God sees this, and so does your future self 🙏", "One more step toward the best version of you 🚀", "Clear thinking, nice 🔥"];
const MILESTONES = { 0.25: "A quarter of the way 🌱", 0.5: "Halfway there 🔥", 0.75: "Almost done, keep going 🚀" };

const YR_CSS = `
@keyframes yrIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes yrPop{0%{transform:scale(.5);opacity:0}70%{transform:scale(1.07)}100%{transform:scale(1);opacity:1}}
@keyframes yrDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-5px)}}
@keyframes yrFall{0%{transform:translateY(-12vh) rotate(0);opacity:1}100%{transform:translateY(108vh) rotate(760deg);opacity:.9}}
@keyframes yrShine{0%{background-position:0 0}100%{background-position:200% 0}}
@keyframes yrFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.yr-in{animation:yrIn .45s ease both}.yr-pop{animation:yrPop .55s cubic-bezier(.2,.9,.3,1.2) both}
.yr-card{transition:transform .2s,box-shadow .2s}.yr-card:hover{transform:translateY(-2px)}
.yr-btn{transition:transform .12s,filter .15s}.yr-btn:hover{filter:brightness(1.08)}.yr-btn:active{transform:scale(.96)}
.yr-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:currentColor;margin:0 2px;animation:yrDot 1s infinite}
.yr-bar{background-image:linear-gradient(90deg,rgba(255,255,255,.0),rgba(255,255,255,.35),rgba(255,255,255,0));background-size:200% 100%;animation:yrShine 2.2s linear infinite}
.yr-conf{position:fixed;top:0;width:10px;height:14px;z-index:9999;pointer-events:none;animation:yrFall 3.2s ease-in forwards}
@media (prefers-reduced-motion:reduce){.yr-in,.yr-pop,.yr-dot,.yr-bar,.yr-conf{animation:none!important}.yr-card,.yr-btn{transition:none!important}}`;

function Confetti() {
  const cols = ["#E8A838", "#E84E8A", "#3DBF8A", "#8b5cf6", "#2f9bd6", "#ee7a3c"];
  return <>{Array.from({ length: 34 }, (_, i) => <span key={i} className="yr-conf" style={{ left: `${(i * 29) % 100}%`, background: cols[i % 6], animationDelay: `${(i % 9) * 0.12}s`, animationDuration: `${2.6 + (i % 5) * 0.3}s`, borderRadius: i % 3 ? 2 : 7 }} />)}</>;
}

// Speech to text with the browser's built in recognizer. Hidden when the browser does not offer it.
function Mic({ onText, T }) {
  const SR = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  const [on, setOn] = useState(false);
  const rec = useRef(null);
  useEffect(() => () => { try { rec.current?.stop(); } catch { /* ignore */ } }, []);
  if (!SR) return null;
  const toggle = () => {
    if (on) { try { rec.current?.stop(); } catch { /* ignore */ } return; }
    const r = new SR(); r.lang = "en-US"; r.continuous = true; r.interimResults = false;
    r.onresult = e => { let t = ""; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) t += e.results[i][0].transcript; if (t.trim()) onText(t.trim()); };
    r.onend = () => setOn(false); r.onerror = () => setOn(false);
    rec.current = r; try { r.start(); setOn(true); } catch { setOn(false); }
  };
  return <button type="button" className="yr-btn" onClick={toggle} aria-label={on ? "Stop dictating" : "Dictate your answer"}
    style={{ padding: "5px 12px", borderRadius: 99, border: `1px solid ${on ? "#d6457a" : T.border}`, background: on ? "#d6457a" : "transparent", color: on ? "#fff" : T.textSub, cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans',sans-serif" }}>{on ? "⏹ Listening… tap to stop" : "🎤 Speak your answer"}</button>;
}

// Goals with actionable steps. Tick the steps as you do them.
function GoalsBuilder({ value, onChange, ui, T, color }) {
  const goals = Array.isArray(value) ? value : [];
  const upd = (id, patch) => onChange(goals.map(g => g.id === id ? { ...g, ...patch } : g));
  const setStep = (g, sid, patch) => upd(g.id, { steps: g.steps.map(x => x.id === sid ? { ...x, ...patch } : x) });
  const pct = g => g.steps.length ? Math.round((g.steps.filter(x => x.done).length / g.steps.length) * 100) : 0;
  return <div>
    {goals.map(g => <div key={g.id} className="yr-in" style={{ border: `1px solid ${T.border}`, borderLeft: `5px solid ${color}`, borderRadius: 14, padding: 12, margin: "10px 0", background: T.inputBg }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <select style={{ ...ui.inp, width: "auto", flex: "0 0 auto" }} value={g.area} onChange={e => upd(g.id, { area: e.target.value })} aria-label="Goal area">{GOAL_AREAS_YR.map(a => <option key={a}>{a}</option>)}</select>
        <div style={{ flex: 1, minWidth: 120 }}><Bar pct={pct(g)} color={color} T={T} h={8} /></div><span style={{ fontSize: 12, color: T.textSub }}>{pct(g)}%</span>
        <button aria-label="Delete goal" className="yr-btn" onClick={() => onChange(goals.filter(x => x.id !== g.id))} style={{ background: "none", border: "none", color: "#d6457a", cursor: "pointer", fontSize: 16 }}>✕</button></div>
      <label style={ui.lbl}>The goal</label><Draft style={{ ...ui.inp, fontWeight: 700 }} value={g.g} onCommit={v => upd(g.id, { g: v })} placeholder="e.g. Read 24 books" />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <div style={{ flex: "2 1 200px" }}><label style={ui.lbl}>Target (the number or result)</label><Draft style={ui.inp} value={g.target} onCommit={v => upd(g.id, { target: v })} placeholder="e.g. 2 books a month" /></div>
        <div style={{ flex: "1 1 140px" }}><label style={ui.lbl}>Done by</label><input type="date" style={ui.inp} value={g.by || ""} onChange={e => upd(g.id, { by: e.target.value })} /></div></div>
      <label style={ui.lbl}>Actionable steps (tick them as you finish)</label>
      {g.steps.map(x => <div key={x.id} style={{ display: "flex", gap: 8, alignItems: "center", margin: "5px 0", flexWrap: "wrap" }}>
        <input type="checkbox" checked={!!x.done} onChange={e => setStep(g, x.id, { done: e.target.checked })} aria-label="Step done" style={{ width: 20, height: 20 }} />
        <div style={{ flex: "1 1 180px" }}><Draft style={{ ...ui.inp, textDecoration: x.done ? "line-through" : "none", opacity: x.done ? .6 : 1 }} value={x.t} onCommit={v => setStep(g, x.id, { t: v })} placeholder="A step I could do this week" /></div>
        <input type="date" style={{ ...ui.inp, width: 150 }} value={x.due || ""} onChange={e => setStep(g, x.id, { due: e.target.value })} aria-label="Step due date" />
        <button aria-label="Remove step" className="yr-btn" onClick={() => upd(g.id, { steps: g.steps.filter(y => y.id !== x.id) })} style={{ background: "none", border: "none", color: T.textSub, cursor: "pointer" }}>✕</button></div>)}
      <button className="yr-btn" style={{ ...ui.btn(color, true), padding: "6px 12px", fontSize: 13, marginTop: 4 }} onClick={() => upd(g.id, { steps: [...g.steps, { id: uid(), t: "", due: "", done: false }] })}>+ Add an action step</button>
    </div>)}
    <button className="yr-btn" style={{ ...ui.btn(color), marginTop: 6 }} onClick={() => onChange([...goals, { id: uid(), area: GOAL_AREAS_YR[0], g: "", target: "", by: "", steps: [] }])}>+ Add a goal</button>
  </div>;
}

// One answer box. Types as you go and saves on a short pause, on leaving the box, and when you move on.
function QBox({ q, value, onSave, T, ui, partner, color }) {
  const empty = isGoals(q) ? [] : q.t === "text" ? "" : {};
  const [v, setV] = useState(value ?? empty);
  const dirty = JSON.stringify(v) !== JSON.stringify(value ?? empty);
  const last = useRef({ v, dirty, onSave });
  useEffect(() => { last.current = { v, dirty, onSave }; });
  useEffect(() => { if (!dirty) return; const t = setTimeout(() => onSave(v), 900); return () => clearTimeout(t); }, [v, dirty, onSave]);
  useEffect(() => () => { const l = last.current; if (l.dirty) l.onSave(l.v); }, []);
  const area = { ...ui.inp, fontSize: 16, lineHeight: 1.5, resize: "vertical" };
  const set = (k, x) => setV(o => ({ ...o, [k]: x }));
  const add = (k, t) => setV(o => ({ ...o, [k]: (o[k] ? o[k] + " " : "") + t }));
  if (isGoals(q)) return <GoalsBuilder value={v} onChange={setV} ui={ui} T={T} color={color} />;
  if (q.t === "rate") return <div>{q.areas.map(a => <div key={a} style={{ margin: "10px 0" }}>
    <div style={{ fontSize: 14, color: T.text, marginBottom: 4 }}>{a}{v[a] ? <b style={{ color }}> · {v[a]}</b> : <span style={{ color: T.textSub }}> · tap a number</span>}</div>
    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <button key={n} className="yr-btn" onClick={() => set(a, n)} aria-label={`${a} ${n}`}
      style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${T.border}`, background: v[a] === n ? color : "transparent", color: v[a] === n ? "#fff" : T.text, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", transform: v[a] === n ? "scale(1.12)" : "none" }}>{n}</button>)}</div></div>)}</div>;
  if (q.t === "fields") return <div>{q.fields.map(f => <div key={f.k}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 8 }}><label style={ui.lbl}>{fillP(f.l, partner)}</label><Mic T={T} onText={t => add(f.k, t)} /></div>
    <textarea style={{ ...area, minHeight: 64 }} rows={2} placeholder={fillP(f.ph, partner)} value={v[f.k] || ""} onChange={e => set(f.k, e.target.value)} onBlur={() => dirty && onSave(v)} /></div>)}</div>;
  return <div><div style={{ textAlign: "right", marginBottom: 6 }}><Mic T={T} onText={t => setV(o => (o ? o + " " : "") + t)} /></div>
    <textarea style={{ ...area, minHeight: 200 }} rows={9} placeholder="Type your answer here, or tap the microphone and speak…" value={v} onChange={e => setV(e.target.value)} onBlur={() => dirty && onSave(v)} /></div>;
}

// The coach "types" for a moment, then shows the question.
function Coach({ q, pn, ui, T, color }) {
  const [typing, setTyping] = useState(true);
  useEffect(() => { const t = setTimeout(() => setTyping(false), 420); return () => clearTimeout(t); }, []);
  return <div style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "6px 0 14px" }}>
    <div className="yr-pop" style={{ flex: "0 0 40px", height: 40, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, animation: "yrFloat 3s ease-in-out infinite" }}>🧭</div>
    <div className="yr-in" style={{ background: T.inputBg, borderRadius: "4px 18px 18px 18px", padding: "11px 15px", minWidth: 70 }}>
      {typing ? <span style={{ color: T.textSub }}><i className="yr-dot" /><i className="yr-dot" style={{ animationDelay: ".15s" }} /><i className="yr-dot" style={{ animationDelay: ".3s" }} /></span>
        : <div className="yr-in"><div style={{ color: T.text, fontSize: 17, lineHeight: 1.45, fontWeight: 600 }}>{fillP(q.q, pn)}</div>
          {q.why && <div style={{ ...ui.sub, marginTop: 6, fontSize: 12 }}>Why we ask: {fillP(q.why, pn)}</div>}</div>}</div></div>;
}

// The printable report. "Print / Save as PDF" opens the phone or laptop print dialog; choose "Save as PDF".
function ReportView({ title, onClose, children }) {
  return createPortal(<div className="us-report" style={{ position: "fixed", inset: 0, zIndex: 10000, overflowY: "auto", background: "#fff", color: "#1a1a1a", fontFamily: "'DM Sans',Georgia,serif", fontSize: 18, letterSpacing: ".02em", lineHeight: 1.65 }}>
    <style>{`@media print { html, body { height: auto !important; overflow: visible !important; } #root { display: none !important; } .us-report { position: static !important; overflow: visible !important; height: auto !important; } .us-noprint { display: none !important; } .us-q { break-inside: avoid; } .us-sec { break-before: page; } .us-sec:first-of-type { break-before: auto; } body { background: #fff !important; } }`}</style>
    <div className="us-noprint" style={{ position: "sticky", top: 0, background: "#f4f1fa", borderBottom: "1px solid #ddd", padding: "10px 16px", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
      <button onClick={() => window.print()} style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "#6b3fd6", color: "#fff", fontSize: 16, cursor: "pointer" }}>🖨 Print / Save as PDF</button>
      <button onClick={onClose} style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #6b3fd6", background: "#fff", color: "#6b3fd6", fontSize: 16, cursor: "pointer" }}>✕ Close</button>
      <span style={{ fontSize: 13, color: "#555" }}>In the print window choose "Save as PDF" as the printer.</span></div>
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 22px 80px" }}>
      <h1 style={{ fontFamily: "'DM Serif Display',Georgia,serif", fontSize: 34, lineHeight: 1.2, margin: "0 0 4px" }}>{title}</h1>
      {children}</div></div>, document.body);
}

const FOCUS_ITEMS = [["flaw1", "My one flaw for 2027", "the flaw affecting my life in general"], ["sin1", "My one sin for 2027", "the sin affecting my walk with God"], ["rel1", "My one thing to work on in our relationship", "the habit I will change for us"]];

function YearReview({ T, ui, names, activeUser }) {
  const me = activeUser || "A", pa = me === "A" ? "B" : "A", mine_n = names[me] || "Me", pn = names[pa] || "my partner";
  const blank = { a: {}, shared: {} };
  const [mine, setMine, st] = useKV(`us_yr_${me}`, blank);
  const [theirs, , st2] = useKV(`us_yr_${pa}`, blank);
  const [us, setUs, st3] = useKV("us_yr_us", { goals: [] });
  const [view, setView] = useState({ m: "home" });   // home | run {sid, qi} | report {kind}
  const [cheer, setCheer] = useState("");
  const [party, setParty] = useState(false);
  const save = useCallback((key, val) => setMine(p => ({ ...p, a: { ...(p?.a || {}), [key]: val } })), [setMine]);
  const setShared = (sid, on) => setMine(p => ({ ...p, shared: { ...(p?.shared || {}), [sid]: on } }));
  const valOf = (data, q) => q.t === "usgoals" ? us?.goals : data?.a?.[yrKey(q)];
  const got = (data, ses) => ses.qs.filter(q => yrFilled(q, valOf(data, q))).length;
  const myTotal = YR_SESSIONS.reduce((n, x) => n + got(mine, x), 0);
  const allState = [st, st2, st3];
  const bannerState = allState.includes("offline") ? "offline" : allState.every(x => x === "ready") ? "ready" : "loading";
  const dA = me === "A" ? mine : theirs, dB = me === "B" ? mine : theirs;
  const sharedBy = (u, sid) => (u === me ? mine : theirs)?.shared?.[sid];
  const goToQ = (sid, qi) => { setView({ m: "run", sid, qi }); window.scrollTo?.(0, 0); };
  const nextQ = (se, qi, dir) => { const ni = qi + dir; if (dir > 0) setCheer(CHEERS[(qi * 3 + se.n) % CHEERS.length]); const ms = MILESTONES[Math.round(((ni + 0) / se.qs.length) * 100) / 100]; if (ms && dir > 0) setCheer(ms); if (dir > 0 && ni >= se.qs.length) setParty(true); setView({ m: "run", sid: se.id, qi: ni }); };

  // ---------- report pieces ----------
  const goalsView = goals => (goals || []).filter(g => String(g.g || "").trim()).map(g => <div key={g.id} className="us-q" style={{ margin: "12px 0", paddingLeft: 10, borderLeft: "4px solid #6b3fd6" }}>
    <div style={{ fontWeight: 700 }}>{g.g} <span style={{ fontWeight: 400, color: "#666", fontSize: 14 }}>· {g.area}{g.target ? ` · target: ${g.target}` : ""}{g.by ? ` · by ${g.by}` : ""}</span></div>
    {g.steps.filter(x => String(x.t || "").trim()).map(x => <div key={x.id} style={{ fontSize: 16, margin: "2px 0 2px 6px" }}>{x.done ? "☑" : "☐"} {x.t}{x.due ? <span style={{ color: "#666" }}> (by {x.due})</span> : null}</div>)}</div>);
  const ansView = (q, v) => {
    if (!yrFilled(q, v)) return <div style={{ color: "#888", fontStyle: "italic" }}>Not answered</div>;
    if (q.t === "rate") return <div>{q.areas.map(a => <div key={a} style={{ display: "flex", alignItems: "center", gap: 10, margin: "2px 0" }}><span style={{ flex: "0 0 240px", fontSize: 15 }}>{a}</span>
      <div style={{ flex: 1, height: 10, background: "#eee", borderRadius: 9 }}><div style={{ width: `${(v[a] || 0) * 10}%`, height: "100%", background: "#6b3fd6", borderRadius: 9 }} /></div><b style={{ width: 28 }}>{v[a] || "–"}</b></div>)}</div>;
    if (q.t === "fields") return <div>{q.fields.filter(f => String(v[f.k] || "").trim()).map(f => <div key={f.k} style={{ margin: "4px 0" }}><div style={{ fontSize: 13, color: "#666", fontWeight: 700 }}>{fillP(f.l, pn)}</div><div style={{ whiteSpace: "pre-wrap" }}>{v[f.k]}</div></div>)}</div>;
    return <div style={{ whiteSpace: "pre-wrap" }}>{v}</div>;
  };
  const focusBox = (label, data, color, showRel) => <div style={{ flex: "1 1 300px", border: `2px solid ${color}`, borderRadius: 12, padding: "10px 14px" }}>
    <div style={{ fontWeight: 700, color }}>{label}</div>
    {FOCUS_ITEMS.filter(([k]) => k !== "rel1" || showRel).map(([k, h]) => { const v = data?.a?.[k] || {}; return <div key={k} style={{ margin: "8px 0" }}><div style={{ fontSize: 13, color: "#666", fontWeight: 700, textTransform: "uppercase" }}>{h}</div>
      <div style={{ fontWeight: 700 }}>{v.name || <i style={{ color: "#888", fontWeight: 400 }}>Not written yet</i>}</div>
      {v.ifthen && <div style={{ fontSize: 15 }}>{v.ifthen}</div>}{(v.who || v.ask) && <div style={{ fontSize: 14, color: "#555" }}>{v.who ? `Accountable to: ${v.who}` : `Asking for: ${v.ask}`}</div>}</div>; })}</div>;
  const H2 = { fontFamily: "'DM Serif Display',Georgia,serif", fontSize: 26, borderBottom: "2px solid #6b3fd6", paddingBottom: 4, marginTop: 28 };
  const when = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const myReport = () => <ReportView title={`2026 Review and 2027 Plan: ${mine_n}`} onClose={() => setView({ m: "home" })}>
    <div style={{ color: "#666", marginBottom: 14 }}>Prepared {when} · {myTotal} of {YR_TOTAL} questions answered</div>
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "14px 0" }}>{focusBox(`${mine_n}'s three focus points for 2027`, mine, COLOR[me], true)}</div>
    <div className="us-sec"><h2 style={H2}>My 2027 goals and action steps</h2>{goalsView(mine?.a?.goals).length ? goalsView(mine?.a?.goals) : <div style={{ color: "#888", fontStyle: "italic" }}>No goals added yet.</div>}
      <h2 style={H2}>Our shared goals and action steps</h2>{goalsView(us?.goals).length ? goalsView(us?.goals) : <div style={{ color: "#888", fontStyle: "italic" }}>No shared goals added yet.</div>}</div>
    {YR_SESSIONS.map(se => <div key={se.id} className="us-sec"><h2 style={H2}>Session {se.n}: {se.title}</h2>
      {se.qs.filter(q => !isGoals(q)).map((q, i) => <div key={q.id} className="us-q" style={{ margin: "14px 0" }}><div style={{ fontWeight: 700 }}>{i + 1}. {fillP(q.q, pn)}</div>{ansView(q, mine?.a?.[yrKey(q)])}</div>)}</div>)}
  </ReportView>;
  const together = () => <ReportView title={`${names.A || "A"} and ${names.B || "B"}: Our 2026 Review and 2027 Plan`} onClose={() => setView({ m: "home" })}>
    <div style={{ color: "#666", marginBottom: 14 }}>Prepared {when}. Only the sessions each of us chose to share are included.</div>
    <h2 style={{ ...H2, marginTop: 8 }}>The one flaw, one sin and one relationship habit we are working on in 2027</h2>
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      {["A", "B"].map(u => sharedBy(u, "s1") ? <div key={u} style={{ display: "contents" }}>{focusBox(names[u] || u, u === "A" ? dA : dB, COLOR[u], !!sharedBy(u, "s2"))}</div>
        : <div key={u} style={{ flex: "1 1 300px", border: "2px dashed #bbb", borderRadius: 12, padding: "10px 14px", color: "#777" }}>{names[u] || u} has not shared Session 1 yet.</div>)}</div>
    <div className="us-sec"><h2 style={H2}>Our shared goals and action steps</h2>{goalsView(us?.goals).length ? goalsView(us?.goals) : <div style={{ color: "#888", fontStyle: "italic" }}>No shared goals added yet.</div>}
      {["A", "B"].map(u => sharedBy(u, "s7") && goalsView((u === "A" ? dA : dB)?.a?.goals).length > 0 && <div key={u}><h2 style={H2}>{names[u] || u}'s personal goals and action steps</h2>{goalsView((u === "A" ? dA : dB)?.a?.goals)}</div>)}</div>
    {YR_SESSIONS.map(se => { const shA = sharedBy("A", se.id), shB = sharedBy("B", se.id);
      return <div key={se.id} className="us-sec"><h2 style={H2}>Session {se.n}: {se.title}</h2>
        {!shA && !shB && <div style={{ color: "#777", fontStyle: "italic" }}>Neither of us has shared this session yet.</div>}
        {(shA || shB) && <><div style={{ background: "#f4f1fa", borderRadius: 10, padding: "8px 12px", margin: "10px 0", fontSize: 15 }}><b>How to talk about it:</b> take turns reading your answers aloud. Begin with what you appreciated. Say back what you heard before you reply. Take one topic at a time, and end with one request each.</div>
          {se.qs.filter(q => !isGoals(q)).map((q, i) => <div key={q.id} className="us-q" style={{ margin: "16px 0" }}><div style={{ fontWeight: 700 }}>{i + 1}. {fillP(q.q, "your partner")}</div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 4 }}>{[["A", shA, dA], ["B", shB, dB]].map(([u, sh, d]) => <div key={u} style={{ flex: "1 1 300px", borderLeft: `4px solid ${COLOR[u]}`, paddingLeft: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLOR[u] }}>{names[u] || u}</div>{sh ? ansView(q, d?.a?.[yrKey(q)]) : <div style={{ color: "#888", fontStyle: "italic" }}>Not shared</div>}</div>)}</div></div>)}</>}
      </div>; })}
  </ReportView>;

  const styleTag = <style>{YR_CSS}</style>;
  // ---------- session runner ----------
  if (view.m === "run") {
    const se = YR_SESSIONS.find(x => x.id === view.sid), qi = view.qi, q = se.qs[qi], [icon, color] = SES_STYLE[se.id];
    const exit = () => { setParty(false); setView({ m: "home" }); };
    if (qi >= se.qs.length) return <div>{styleTag}{party && <Confetti />}
      <div style={ui.card} className="yr-pop"><div style={{ fontSize: 48, textAlign: "center", animation: "yrFloat 2s ease-in-out infinite" }}>{icon}</div>
        <div style={{ ...ui.h, textAlign: "center" }}>Session {se.n} complete 🎉</div>
        <div style={{ ...ui.sub, textAlign: "center" }}>You answered {got(mine, se)} of {se.qs.length} questions in {se.title}. You can go back and finish any you skipped.</div>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "16px 0", cursor: "pointer", color: T.text, fontSize: 14 }}>
          <input type="checkbox" checked={!!mine?.shared?.[se.id]} onChange={e => setShared(se.id, e.target.checked)} style={{ width: 20, height: 20, marginTop: 2 }} />
          <span>Share this session with {pn}. Shared sessions appear in our report together. Leave it unticked to keep it just yours.</span></label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <button className="yr-btn" style={ui.btn(color, true)} onClick={() => goToQ(se.id, se.qs.length - 1)}>← Back to the questions</button>
          <button className="yr-btn" style={ui.btn("#7c5cbf")} onClick={() => setView({ m: "report", kind: "mine" })}>See my report</button>
          {YR_SESSIONS[se.n] && <button className="yr-btn" style={ui.btn(SES_STYLE[YR_SESSIONS[se.n].id][1])} onClick={() => { setParty(false); goToQ(YR_SESSIONS[se.n].id, 0); }}>Next: {YR_SESSIONS[se.n].title} →</button>}
          <button className="yr-btn" style={ui.btn(color, true)} onClick={exit}>Done for now</button></div></div></div>;
    return <div>{styleTag}
      <Banner state={bannerState} T={T} />
      <div style={ui.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <button className="yr-btn" style={ui.btn(T.textSub, true)} onClick={exit}>← All sessions</button>
          <span style={{ fontSize: 12, color: T.textSub }}>{icon} Session {se.n} · Question {qi + 1} of {se.qs.length}</span></div>
        <div style={{ margin: "10px 0 6px", position: "relative", borderRadius: 99, overflow: "hidden" }}><Bar pct={((qi + 1) / se.qs.length) * 100} T={T} color={color} /><div className="yr-bar" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} /></div>
        {cheer && <div key={cheer + qi} className="yr-pop" style={{ textAlign: "center", fontSize: 13, color, fontWeight: 700, margin: "4px 0" }}>{cheer}</div>}
        {qi === 0 && <div className="yr-in" style={{ background: T.inputBg, borderRadius: 12, padding: 12, margin: "8px 0", fontSize: 14, color: T.text, lineHeight: 1.55, borderLeft: `4px solid ${color}` }}><b>{se.title}.</b> {fillP(se.intro, pn)}</div>}
        <Coach key={q.id} q={q} pn={pn} ui={ui} T={T} color={color} />
        <div key={q.id + "a"} className="yr-in" style={{ animationDelay: ".35s" }}>
          <QBox key={q.id} q={q} value={valOf(mine, q)} onSave={v => q.t === "usgoals" ? setUs(p => ({ ...(p || {}), goals: v })) : save(yrKey(q), v)} T={T} ui={ui} partner={pn} color={color} /></div>
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          <button className="yr-btn" style={ui.btn(color, true)} disabled={qi === 0} onClick={() => nextQ(se, qi, -1)}>← Back</button>
          <button className="yr-btn" style={ui.btn(color)} onClick={() => nextQ(se, qi, 1)}>{qi === se.qs.length - 1 ? "Finish session 🎉" : "Next question →"}</button></div>
        <div style={{ ...ui.sub, marginTop: 8 }}>Saves automatically. You can skip a question and come back to it.</div></div></div>;
  }
  if (view.m === "report") return view.kind === "mine" ? myReport() : together();

  // ---------- home ----------
  const sharedCount = YR_SESSIONS.filter(x => mine?.shared?.[x.id] || theirs?.shared?.[x.id]).length;
  const nextOpen = YR_SESSIONS.find(se => got(mine, se) < se.qs.length) || YR_SESSIONS[0];
  const goalStats = goals => { const g = (goals || []).filter(x => String(x.g || "").trim()), steps = g.flatMap(x => x.steps), done = steps.filter(x => x.done).length; return { n: g.length, steps: steps.length, done }; };
  const gm = goalStats(mine?.a?.goals), gu = goalStats(us?.goals);
  return <div>{styleTag}
    <Banner state={bannerState} T={T} />
    <div style={ui.card} className="yr-in"><div style={ui.h}>2026 Review and 2027 Plan 🧭</div>
      <div style={ui.sub}>{YR_TOTAL} guided questions in {YR_SESSIONS.length} sessions, answered one at a time and saved as you type. You can type or speak your answers. Each of you answers on your own phone, then you share and talk. Today is Session 1, the self-examination. Every area of life gets a target and actionable steps, and the plan ends as goals you can tick off all year.</div>
      <div style={{ margin: "12px 0 4px", fontSize: 12, color: T.textSub }}>{mine_n}: {myTotal} of {YR_TOTAL} answered</div>
      <div style={{ position: "relative", borderRadius: 99, overflow: "hidden" }}><Bar pct={(myTotal / YR_TOTAL) * 100} color={COLOR[me]} T={T} /><div className="yr-bar" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} /></div>
      <div style={{ marginTop: 12 }}><button className="yr-btn" style={ui.btn(SES_STYLE[nextOpen.id][1])} onClick={() => { const qi = nextOpen.qs.findIndex(q => !yrFilled(q, valOf(mine, q))); goToQ(nextOpen.id, qi < 0 ? 0 : qi); }}>▶ {myTotal === 0 ? "Begin Session 1" : `Continue: ${nextOpen.title}`}</button></div>
      <div style={{ ...ui.sub, marginTop: 8, fontSize: 12 }}>Privacy: only sessions you choose to share show up in the report you make together. This is a courtesy lock inside the app, not encryption, so keep the app's login private.</div></div>
    {YR_SESSIONS.map((se, idx) => { const n = got(mine, se), pn_n = got(theirs, se), [icon, color] = SES_STYLE[se.id], start = () => { const qi = se.qs.findIndex(q => !yrFilled(q, valOf(mine, q))); goToQ(se.id, qi < 0 ? 0 : qi); };
      return <div key={se.id} className="yr-card yr-in" style={{ ...ui.card, borderLeft: `6px solid ${color}`, animationDelay: `${idx * 0.06}s` }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 12, flex: "1 1 240px" }}><div style={{ fontSize: 30 }}>{icon}</div>
            <div><div style={{ ...ui.h, marginBottom: 2 }}>Session {se.n}: {se.title}{se.today && <span style={{ fontSize: 12, marginLeft: 8, color: "#3DBF8A" }}>Start here today</span>}</div>
              <div style={ui.sub}>{se.sub} · {se.qs.length} questions · about {se.mins} minutes</div></div></div>
          <button className="yr-btn" style={ui.btn(color)} onClick={start}>{n === 0 ? "Start" : n === se.qs.length ? "Review answers" : "Continue"}</button></div>
        <div style={{ margin: "10px 0 4px", fontSize: 12, color: T.textSub }}>{mine_n} {n}/{se.qs.length} · {pn} {pn_n}/{se.qs.length} · {mine?.shared?.[se.id] ? "you shared this" : "not shared by you"}{theirs?.shared?.[se.id] ? ` · ${pn} shared` : ""}</div>
        <Bar pct={(n / se.qs.length) * 100} color={color} T={T} h={8} />
      </div>; })}
    <div style={ui.card}><div style={ui.h}>🎯 My goals and action steps</div>
      <div style={ui.sub}>{gm.n ? `${gm.n} goals · ${gm.done} of ${gm.steps} steps done. Tick steps here all year.` : "Add your goals here, or in Session 7. Each goal gets a target, a date and actionable steps you tick off."}</div>
      <GoalsBuilder value={mine?.a?.goals} onChange={v => save("goals", v)} ui={ui} T={T} color={COLOR[me]} /></div>
    <div style={ui.card}><div style={ui.h}>💞 Our shared goals and action steps</div>
      <div style={ui.sub}>{gu.n ? `${gu.n} goals · ${gu.done} of ${gu.steps} steps done.` : "Goals for the two of you. One person types while you talk it through."} {pn} sees the same list.</div>
      <GoalsBuilder value={us?.goals} onChange={v => setUs(p => ({ ...(p || {}), goals: v }))} ui={ui} T={T} color="#3DBF8A" /></div>
    <div style={ui.card}><div style={ui.h}>📄 Reports (PDF)</div>
      <div style={ui.sub}>Open a report, then press Print / Save as PDF and choose "Save as PDF". The report uses large, easy to read type and includes your goals with their steps.</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
        <button className="yr-btn" style={ui.btn("#7c5cbf")} onClick={() => setView({ m: "report", kind: "mine" })}>📄 My report, just me</button>
        <button className="yr-btn" style={ui.btn("#3DBF8A")} disabled={!sharedCount} onClick={() => setView({ m: "report", kind: "together" })}>📘 Our report together</button></div>
      {!sharedCount && <div style={{ ...ui.sub, marginTop: 8 }}>The report together unlocks when at least one session has been shared.</div>}</div>
  </div>;
}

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
      {tab === "yearreview" && <YearReview {...common} />}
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

// App shell pieces: sidebar navigation, tools dropdown and stat tiles.
// Pure presentation: every handler comes from App.jsx, so behaviour is unchanged.
import { useState, useEffect, useRef } from "react";

const GROUPS = [
  { label: "Plan", ids: ["board", "today", "someday", "urgent", "week", "month", "quarter", "year"] },
  { label: "Grow", ids: ["blueprint", "monthly", "analytics", "completed"] },
  { label: "Life", ids: ["accountability", "people", "reflections", "prayer", "tracker", "cookbook"] },
  { label: "More", ids: ["aitools", "myapps"] },
];
const ICONS = { board: "⊞", today: "◎", someday: "☁", accountability: "♡", urgent: "🔴", week: "▦", month: "▤", quarter: "▥", year: "▧", aitools: "✦" };
const APPS = [["tasks", "⊞  Tasks"], ["budget", "💰  Budget"], ["books", "📚  Books"], ["summer", "🌟  Life OS"], ["us", "💞  Becoming Us"]];

// Splits "📊 Analytics" into icon + text; falls back to ICONS for plain labels.
function parseLabel(id, label) {
  const m = label.match(/^(\p{Extended_Pictographic}️?|✓)\s*(.*)$/u);
  return m ? { icon: m[1], text: m[2] } : { icon: ICONS[id] || "•", text: label };
}

export function Sidebar({ T, mode, view, setView, appMode, switchApp, navViews, names, activeUser, status, pulse, onIdentity, onSettings, onToggleMode }) {
  const labels = Object.fromEntries(navViews);
  const accent = T.accent;
  const person = activeUser ? names[activeUser] : "Choose";
  const pc = activeUser === "B" ? "#E84E8A" : "#E8A838";
  return (
    <aside className="app-sidebar" style={{ background: T.surface, borderRight: `1px solid ${T.border}` }} aria-label="Main navigation">
      <div style={{ padding: "18px 18px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "'DM Serif Display',serif", fontSize: 24, color: accent }}>Together</span>
          <span style={{ color: accent, fontSize: 18 }}>♡</span>
          <span title={status} style={{ width: 7, height: 7, borderRadius: "50%", marginLeft: "auto", background: status === "live" ? (pulse ? "#3DBF8A" : "#2A6644") : status === "error" ? "#E8704A" : T.textMuted, transition: "background .4s" }} />
        </div>
        <select className="app-switch" value={appMode} onChange={e => switchApp(e.target.value)} aria-label="Switch app"
          style={{ marginTop: 14, width: "100%", padding: "9px 10px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.inputBg, color: T.text, fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          {APPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <nav style={{ flex: 1, overflowY: "auto", padding: "4px 10px 12px" }}>
        {GROUPS.map(g => {
          const items = g.ids.filter(id => labels[id]);
          if (!items.length) return null;
          return (
            <div key={g.label} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: T.textMuted, padding: "8px 10px 4px" }}>{g.label}</div>
              {items.map(id => {
                const { icon, text } = parseLabel(id, labels[id]);
                const on = view === id;
                return (
                  <button key={id} onClick={() => setView(id)} aria-current={on ? "page" : undefined} className="side-item"
                    style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 10px", borderRadius: 10, border: "none", cursor: "pointer", textAlign: "left", fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, fontWeight: on ? 700 : 500, color: on ? accent : T.textSub, background: on ? accent + "1c" : "transparent", position: "relative" }}>
                    {on && <span style={{ position: "absolute", left: -10, top: 8, bottom: 8, width: 3, borderRadius: 3, background: accent }} />}
                    <span style={{ width: 20, textAlign: "center", fontSize: 15 }}>{icon}</span>
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{text}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>
      <div style={{ padding: 12, borderTop: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={onIdentity} title="Switch who is using this device" style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 9, padding: "7px 8px", borderRadius: 10, border: "none", background: "transparent", cursor: "pointer", textAlign: "left" }}>
          <span style={{ width: 30, height: 30, borderRadius: "50%", background: pc + "33", border: `2px solid ${pc}`, color: pc, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{person[0]}</span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 700, color: T.text, overflow: "hidden", textOverflow: "ellipsis" }}>{person}</span>
            <span style={{ display: "block", fontSize: 11, color: T.textSub }}>Switch</span>
          </span>
        </button>
        <button onClick={onToggleMode} title="Light or dark" aria-label="Toggle light or dark" style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${T.border}`, background: T.inputBg, color: T.textSub, cursor: "pointer", fontSize: 15 }}>{mode === "dark" ? "☀" : "☾"}</button>
        <button onClick={onSettings} title="Settings" aria-label="Settings" style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${T.border}`, background: T.inputBg, color: T.textSub, cursor: "pointer", fontSize: 15 }}>⚙</button>
      </div>
    </aside>
  );
}

// Groups Import / Dedup / Manage / Sync into one tidy dropdown.
export function ToolsMenu({ T, items, compact }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("touchstart", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={() => setOpen(o => !o)} aria-haspopup="menu" aria-expanded={open}
        style={{ height: 34, padding: compact ? "0 10px" : "0 12px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.inputBg, color: T.text, fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 14 }}>⚙︎</span>{!compact && "Tools"}<span style={{ fontSize: 9, opacity: .6 }}>▾</span>
      </button>
      {open && (
        <div role="menu" className="pop-in" style={{ position: "absolute", right: 0, top: 40, zIndex: 60, minWidth: 250, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 14, boxShadow: "0 12px 36px rgba(0,0,0,.35)", padding: 6 }}>
          {items.map(it => (
            <button key={it.label} role="menuitem" className="menu-item" onClick={() => { setOpen(false); it.onClick(); }}
              style={{ display: "flex", gap: 11, alignItems: "center", width: "100%", padding: "10px 11px", border: "none", borderRadius: 10, background: "transparent", cursor: "pointer", textAlign: "left", fontFamily: "'DM Sans',sans-serif" }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: (it.color || T.accent) + "22", color: it.color || T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{it.icon}</span>
              <span><span style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: T.text }}>{it.label}</span><span style={{ display: "block", fontSize: 11.5, color: T.textSub }}>{it.desc}</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function StatTile({ T, label, value, color, icon, sub }) {
  return (
    <div className="stat-tile" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: "14px 16px", boxShadow: T.cardShadow, flex: "1 1 130px", minWidth: 0, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${color}1f, transparent 60%)`, pointerEvents: "none" }} />
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: color + "26", color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>{icon}</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>{value}</div>
          <div style={{ fontSize: 11, fontWeight: 600, color: T.textSub, marginTop: 3, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
        </div>
      </div>
      {sub && <div style={{ position: "relative", fontSize: 11, color: T.textSub, marginTop: 8 }}>{sub}</div>}
    </div>
  );
}

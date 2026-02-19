import { useState, useEffect, useCallback, useMemo, createContext, useContext } from "react";

// ─── JSON API LAYER ───────────────────────────────────────────────────────────
// Each file in /json/ is an independent data store served as a static JSON file.
// In development (CRA / Vite) place the /json/ folder inside /public/ so these
// URLs resolve to  http://localhost:<port>/json/<store>.json
//
// Folder layout:
//   public/
//   └── json/
//       ├── insights.json   ← array of insight objects  (this fetch)
//       ├── sources.json    ← connected data sources
//       └── stats.json      ← aggregate counters
//
// To swap in a real API later, change only the URL string below:
//   const fetchInsights = () => fetch('/api/v1/insights').then(r => r.json());

const fetchInsights = () =>
  fetch('/json/insights.json').then((res) => {
    if (!res.ok) throw new Error(`Failed to load insights (HTTP ${res.status})`);
    return res.json();
  });

// ─── THEME CONTEXT ────────────────────────────────────────────────────────────
const ThemeContext = createContext(null);

const VARS = {
  dark: {
    "--bg": "#010409", "--surface": "rgba(6,12,24,.80)", "--surface-2": "rgba(10,18,38,.85)",
    "--border": "rgba(80,130,255,.10)", "--border-h": "rgba(80,130,255,.22)",
    "--tp": "#e8f0fe", "--ts": "#7a95b8", "--tm": "#d6e7ff",
    "--accent": "#3d9fff", "--accent-g": "rgba(61,159,255,.15)",
    "--g": "#22d3a5", "--y": "#f5b942", "--r": "#f04f5e",
    "--gb": "rgba(34,211,165,.09)", "--yb": "rgba(245,185,66,.09)", "--rb": "rgba(240,79,94,.09)",
    "--tag-bg": "rgba(61,159,255,.12)", "--tag-c": "#5cb5ff",
    "--sk": "rgba(255,255,255,.04)", "--sk2": "rgba(255,255,255,.07)",
    "--err-bg": "rgba(240,79,94,.06)", "--err-b": "rgba(240,79,94,.28)", "--err-c": "#f04f5e",
    "--shad": "0 4px 32px rgb(57 57 57 / 29%), 0 0 0 1px rgba(80, 130, 255, .10), 0 1px 0 rgba(255, 255, 255, .03) inset",
  },
  light: {
    "--bg": "#dbeafe", "--surface": "rgba(255,255,255,.72)", "--surface-2": "rgba(239,246,255,.85)",
    "--border": "rgba(30,70,200,.10)", "--border-h": "rgba(30,70,200,.22)",
    "--tp": "#0c1a33", "--ts": "#3a5070", "--tm": "#88a8c8",
    "--accent": "#1a6fd4", "--accent-g": "rgba(26,111,212,.14)",
    "--g": "#0da87e", "--y": "#c48a0a", "--r": "#d93545",
    "--gb": "rgba(13,168,126,.10)", "--yb": "rgba(196,138,10,.10)", "--rb": "rgba(217,53,69,.10)",
    "--tag-bg": "rgba(26,111,212,.10)", "--tag-c": "#1a6fd4",
    "--sk": "rgba(0,0,0,.05)", "--sk2": "rgba(0,0,0,.09)",
    "--err-bg": "rgba(217,53,69,.05)", "--err-b": "rgba(217,53,69,.22)", "--err-c": "#d93545",
    "--shad": "0 2px 20px rgba(0,30,120,.10), 0 0 0 1px rgba(30,70,200,.10), 0 1px 0 rgba(255,255,255,.8) inset",
  },
};

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:rgba(100,160,255,.25);border-radius:10px}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:translateX(0)}}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.78)}}
        @keyframes think{0%,80%,100%{transform:scale(.6);opacity:.3}40%{transform:scale(1);opacity:1}}
        .fadeUp{animation:fadeUp .45s cubic-bezier(.16,1,.3,1) both}
        .slideIn{animation:slideIn .35s cubic-bezier(.16,1,.3,1) both}
        .sk{border-radius:6px;animation:shimmer 1.7s ease-in-out infinite;background-size:200% 100%}

        @keyframes orbDrift1{0%{transform:translate(0,0) scale(1)}33%{transform:translate(80px,-60px) scale(1.12)}66%{transform:translate(-50px,90px) scale(.92)}100%{transform:translate(0,0) scale(1)}}
        @keyframes orbDrift2{0%{transform:translate(0,0) scale(1)}33%{transform:translate(-90px,70px) scale(1.08)}66%{transform:translate(60px,-80px) scale(.95)}100%{transform:translate(0,0) scale(1)}}
        @keyframes orbDrift3{0%{transform:translate(0,0) scale(1)}50%{transform:translate(50px,50px) scale(1.15)}100%{transform:translate(0,0) scale(1)}}
        @keyframes meshShift{0%,100%{background-position:0% 100%}50%{background-position:100% 50%}}
        @keyframes scanline{from{transform:translateY(-100%)}to{transform:translateY(100vh)}}

        .bg-root{position:relative;min-height:100vh;overflow-x:hidden;}
        .bg-base{position:fixed;inset:0;z-index:0;transition:background 1s ease;}
        .bg-mesh{position:fixed;inset:-20%;z-index:1;background-size:200% 200%;animation:meshShift 14s ease-in-out infinite;pointer-events:none;}
        .bg-orb{position:fixed;border-radius:50%;filter:blur(110px);pointer-events:none;z-index:2;}
        .bg-orb-1{width:600px;height:600px;top:-160px;left:-140px;animation:orbDrift1 20s ease-in-out infinite;}
        .bg-orb-2{width:540px;height:540px;bottom:-120px;right:-120px;animation:orbDrift2 24s ease-in-out infinite;}
        .bg-orb-3{width:400px;height:400px;top:38%;left:52%;animation:orbDrift3 18s ease-in-out infinite;}
        .bg-scan{position:fixed;left:0;right:0;z-index:3;height:160px;animation:scanline 10s linear infinite;pointer-events:none;}
        .bg-grain{position:fixed;inset:0;z-index:4;pointer-events:none;background-repeat:repeat;background-size:200px 200px;}
        .bg-content{position:relative;z-index:10;}

        .theme-dark .bg-mesh{background:radial-gradient(ellipse 75% 65% at 15% 25%,rgba(19,52,163,.50) 0%,transparent 60%),radial-gradient(ellipse 60% 55% at 85% 75%,rgba(7,110,160,.38) 0%,transparent 55%),radial-gradient(ellipse 55% 50% at 55% 5%,rgba(67,56,202,.28) 0%,transparent 60%),radial-gradient(ellipse 50% 45% at 5% 85%,rgba(3,105,161,.32) 0%,transparent 55%);background-size:200% 200%;}
        .theme-dark .bg-orb-1{background:radial-gradient(circle,rgba(7,120,180,.38) 0%,rgba(3,85,130,.12) 30%,transparent 70%);}
        .theme-dark .bg-orb-2{background:radial-gradient(circle,rgba(7,120,180,.38) 0%,rgba(3,85,130,.12) 50%,transparent 70%);}
        .theme-dark .bg-orb-3{background:radial-gradient(circle,rgba(67,56,202,.30) 0%,rgba(49,40,160,.08) 50%,transparent 70%);}
        .theme-dark .bg-scan{background:linear-gradient(to bottom,transparent,rgba(100,150,255,.025),transparent);}
        .theme-dark .bg-grain{opacity:.022;}

        .theme-light .bg-mesh{background:radial-gradient(ellipse 75% 65% at 15% 25%,rgba(147,197,253,.40) 0%,transparent 60%),radial-gradient(ellipse 60% 55% at 85% 75%,rgba(186,230,253,.45) 0%,transparent 55%),radial-gradient(ellipse 55% 50% at 55% 5%,rgba(199,210,254,.40) 0%,transparent 60%),radial-gradient(ellipse 50% 45% at 5% 85%,rgba(165,243,252,.35) 0%,transparent 55%);background-size:200% 200%;opacity:.6;}
        .theme-light .bg-orb-1{background:radial-gradient(circle,rgba(59,130,246,.18) 0%,rgba(37,99,235,.05) 50%,transparent 70%);}
        .theme-light .bg-orb-2{background:radial-gradient(circle,rgba(14,165,233,.16) 0%,rgba(6,182,212,.04) 50%,transparent 70%);}
        .theme-light .bg-orb-3{background:radial-gradient(circle,rgba(99,102,241,.12) 0%,transparent 70%);}
        .theme-light .bg-scan{background:linear-gradient(to bottom,transparent,rgba(29,78,216,.015),transparent);}
        .theme-light .bg-grain{opacity:.010;}
      `}</style>
      <div className={`bg-root theme-${theme}`} style={{ ...VARS[theme], color:"var(--tp)", fontFamily:"'DM Sans',sans-serif" }}>
        <div className="bg-base" style={{ background: theme==="dark" ? "#010409" : "#dbeafe" }}/>
        <div className="bg-mesh"/>
        <div className="bg-orb bg-orb-1"/><div className="bg-orb bg-orb-2"/>
        <div className="bg-orb bg-orb-3"/>
        <div className="bg-scan"/>
        <div className="bg-grain" style={{ backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }}/>
        <div className="bg-content">{children}</div>
      </div>
    </ThemeContext.Provider>
  );
}
const useTheme = () => useContext(ThemeContext);

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useInsights() {
  const [insights, setInsights] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true); setError(null);
    try { setInsights(await fetchInsights()); }
    catch (e) { setError(e?.message ?? "Failed to load."); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  return { insights, isLoading, error, refetch: load };
}

function usePinnedInsights() {
  const [pinnedIds, setPinnedIds] = useState(new Set());
  const toggle = useCallback((id) => setPinnedIds((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; }), []);
  const unpin = useCallback((id) => setPinnedIds((p) => { const n = new Set(p); n.delete(id); return n; }), []);
  const isPinned = useCallback((id) => pinnedIds.has(id), [pinnedIds]);
  return { pinnedIds, toggle, unpin, isPinned };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getTier = (s) => s >= 0.8 ? "high" : s >= 0.5 ? "med" : "low";
const getTierVars = (t) => ({
  high: { c: "var(--g)", bg: "var(--gb)" },
  med:  { c: "var(--y)", bg: "var(--yb)" },
  low:  { c: "var(--r)", bg: "var(--rb)" },
}[t]);
const srcLabel = (src) => {
  if (!src) return "SRC";
  return { pdf:"PDF", xlsx:"XLS", csv:"CSV", sql:"SQL" }[src.split(".").pop().toLowerCase()] ?? "SRC";
};
const fmtTime = (iso) => iso ? new Date(iso).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "—";

// ─── PRIMITIVE COMPONENTS ─────────────────────────────────────────────────────
function Badge({ score }) {
  const tier = getTier(score); const { c, bg } = getTierVars(tier);
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px 3px 8px", borderRadius:100, background:bg, color:c }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:"currentColor", display:"inline-block" }}/>
      <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".72rem", fontWeight:500 }}>{Math.round(score*100)}%</span>
    </span>
  );
}

function Bar({ score }) {
  const { c } = getTierVars(getTier(score));
  return (
    <div style={{ height:3, borderRadius:10, background:"var(--surface-2)", overflow:"hidden", marginBottom:14 }}>
      <div style={{ height:"100%", width:`${Math.round(score*100)}%`, borderRadius:10, background:c, transition:"width .8s cubic-bezier(.16,1,.3,1)" }}/>
    </div>
  );
}

function Tag({ source }) {
  return (
    <span style={{ display:"inline-flex", padding:"3px 9px", borderRadius:100, background:"var(--tag-bg)", color:"var(--tag-c)", fontFamily:"'DM Mono',monospace", fontSize:".63rem", letterSpacing:".06em", textTransform:"uppercase", border:"1px solid rgba(100,160,255,.12)", whiteSpace:"nowrap" }}>
      {srcLabel(source)}
    </span>
  );
}

function StatusChip({ status }) {
  const proc = status === "processing";
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 9px", borderRadius:100, background: proc ? "var(--accent-g)" : "var(--gb)", color: proc ? "var(--accent)" : "var(--g)", fontFamily:"'DM Mono',monospace", fontSize:".62rem", letterSpacing:".07em", textTransform:"uppercase", border:`1px solid ${proc ? "rgba(61,159,255,.2)" : "rgba(34,211,165,.2)"}` }}>
      {proc && [0,150,300].map(d => <span key={d} style={{ width:4, height:4, borderRadius:"50%", background:"currentColor", display:"inline-block", animation:`think 1.2s ease-in-out ${d}ms infinite` }}/>)}
      {proc ? "Processing" : "Completed"}
    </span>
  );
}

function Btn({ onClick, title, active, children }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} title={title} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      width:30, height:30, borderRadius:8, border:`1px solid ${active ? "var(--accent)" : "var(--border)"}`,
      background: active ? "var(--accent-g)" : hov ? "var(--surface-2)" : "transparent",
      color: active ? "var(--accent)" : hov ? "var(--tp)" : "var(--tm)",
      cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, padding:0, transition:"all .15s",
    }}>{children}</button>
  );
}

// Icons
const PinIco    = ({f}) => <svg width="13" height="13" viewBox="0 0 16 16" fill={f?"currentColor":"none"} stroke="currentColor" strokeWidth="2"><path d="M10 2L6 8l-3 1 2 2 1-3 6-4-2-2z"/><path d="M6 8l-4 4"/></svg>;
const XIco      = () => <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 3l10 10M13 3L3 13"/></svg>;
const RefIco    = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2v5H8"/><path d="M3 14V9h5"/><path d="M13 7A6 6 0 103 9"/></svg>;
const SunIco    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>;
const MoonIco   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>;

// Stat card icons (replace emojis)
const IcoChart  = ({c}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="7" width="4" height="14" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg>;
const IcoActive = ({c}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill={c} stroke="none"/></svg>;
const IcoZap    = ({c}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill={c} fillOpacity=".2"/></svg>;
const IcoAlert  = ({c}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" fill={c} fillOpacity=".15"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2.5"/></svg>;

// Sidebar empty-state pin icon
const IcoPinLarge = () => <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2.4 6H20l-4.8 3.6 1.8 6L12 14.4 7 17.6l1.8-6L4 8h5.6L12 2z"/><line x1="12" y1="18" x2="12" y2="22"/></svg>;

// ─── SKELETON ─────────────────────────────────────────────────────────────────
function Skeleton({ i }) {
  const bg = `linear-gradient(90deg, var(--sk) 0%, var(--sk2) 50%, var(--sk) 100%)`;
  const L = (w,h=12,mb=0,extra={}) => <div className="sk" style={{ width:w, height:h, marginBottom:mb, background:bg, ...extra }}/>;
  return (
    <div className="fadeUp" style={{ animationDelay:`${i*.1}s`, background:"var(--surface)", border:"1px solid var(--border)", borderRadius:16, padding:"20px 22px", boxShadow:"var(--shad)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", gap:12, marginBottom:12 }}>{L("65%",16,0)}{L(30,30,0,{borderRadius:8})}</div>
      <div style={{ display:"flex", gap:7, marginBottom:12 }}>{L(64,22,0,{borderRadius:100})}{L(80,22,0,{borderRadius:100})}{L(48,22,0,{borderRadius:100})}</div>
      {L("100%",3,14,{borderRadius:10})}
      {L("100%",11,8)}{L("88%",11,8)}{L("72%",11,16)}
      <div style={{ borderTop:"1px solid var(--border)", paddingTop:14, display:"flex", justifyContent:"space-between" }}>{L(70,10,0)}{L(50,10,0)}</div>
    </div>
  );
}

// ─── INSIGHT CARD ─────────────────────────────────────────────────────────────
function InsightCard({ insight, isPinned, onPinToggle, index }) {
  const { meta, payload, status, id } = insight;
  const score = meta?.confidence_score ?? 0;
  const { c } = getTierVars(getTier(score));
  const [hov, setHov] = useState(false);

  return (
    <div className="fadeUp" onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      animationDelay:`${index*.08}s`,
      background:"var(--surface)", border:`1px solid ${hov ? "var(--border-h)" : "var(--border)"}`,
      borderRadius:16, padding:"20px 22px",
      boxShadow: hov ? "0 6px 28px rgba(0,0,0,.3), 0 0 0 1px var(--border-h)" : "var(--shad)",
      transform: hov ? "translateY(-2px)" : "none",
      transition:"border-color .2s, box-shadow .2s, transform .2s",
      position:"relative", overflow:"hidden",
      backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)",
    }}>
      {/* Top accent */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${c},transparent)`, opacity: hov ? 1 : 0, transition:"opacity .2s", borderRadius:"16px 16px 0 0" }}/>

      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12, marginBottom:12 }}>
        <div style={{ fontFamily:"monospace", fontSize:"1rem", lineHeight:1.35, color:"var(--tp)", flex:1 }}>
          {payload?.content?.slice(0,70)}{payload?.content?.length > 70 ? "…" : ""}
        </div>
        <Btn onClick={()=>onPinToggle(id)} title={isPinned?"Unpin":"Pin"} active={isPinned}><PinIco f={isPinned}/></Btn>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:12, flexWrap:"wrap" }}>
        <Badge score={score}/>
        <StatusChip status={status}/>
        {(payload?.sources ?? []).map(s => <Tag key={s} source={s}/>)}
      </div>

      <Bar score={score}/>

      <p style={{ color:"var(--ts)", fontSize:".86rem", lineHeight:1.68, fontWeight:300 }}>
        {payload?.content}
      </p>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:16, paddingTop:14, borderTop:"1px solid var(--border)" }}>
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".63rem", color:"var(--tm)" }}>{fmtTime(meta?.generated_at)} · {meta?.model_version ?? "—"}</span>
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".63rem", color:"var(--tm)", textTransform:"uppercase", letterSpacing:".08em" }}>{payload?.type?.replace("_"," ")}</span>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ allInsights, pinnedIds, onUnpin }) {
  const pinned = useMemo(() => allInsights.filter(i => pinnedIds.has(i.id)), [allInsights, pinnedIds]);

  return (
    <aside style={{ width:272, flexShrink:0, background:"var(--surface)", border:"1px solid var(--border)", borderRadius:16, padding:"20px 18px", boxShadow:"var(--shad)", position:"sticky", top:24, height:"fit-content", backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
        <span style={{ fontFamily:"monospace", fontSize:"1rem", color:"var(--tp)" }}>Pinned</span>
        <span style={{ width:22, height:22, borderRadius:"50%", background:"var(--accent-g)", color:"var(--accent)", fontFamily:"'DM Mono',monospace", fontSize:".68rem", display:"flex", alignItems:"center", justifyContent:"center" }}>{pinned.length}</span>
      </div>

      {pinned.length === 0 ? (
        <div style={{ textAlign:"center", padding:"24px 0", color:"var(--tm)", fontSize:".78rem", lineHeight:1.7 }}>
          <div style={{ display:"flex", justifyContent:"center", marginBottom:10, opacity:.35 }}><IcoPinLarge/></div>
          Pin any insight<br/>to save it here.<br/>
          <span style={{ fontSize:".68rem", opacity:.6 }}>Persists through filters.</span>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {pinned.map((ins, i) => {
            const score = ins.meta?.confidence_score ?? 0;
            const { c } = getTierVars(getTier(score));
            return (
              <div key={ins.id} className="slideIn" style={{ animationDelay:`${i*.06}s`, background:"var(--surface-2)", border:"1px solid var(--border)", borderRadius:10, padding:"12px 12px 12px 14px", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:8, bottom:8, left:0, width:3, borderRadius:"0 3px 3px 0", background:c }}/>
                <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:8 }}>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", color:"var(--ts)", lineHeight:1.45, flex:1 }}>
                    {ins.payload?.content?.slice(0,72)}{ins.payload?.content?.length > 72 ? "…" : ""}
                  </p>
                  <button onClick={()=>onUnpin(ins.id)} title="Unpin" style={{ width:20, height:20, border:"none", background:"transparent", color:"var(--tm)", cursor:"pointer", borderRadius:5, display:"flex", alignItems:"center", justifyContent:"center", padding:0, flexShrink:0 }}><XIco/></button>
                </div>
                <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:6 }}>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".62rem", fontWeight:500, color:c }}>{Math.round(score*100)}%</span>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".6rem", color:"var(--tm)" }}>confidence</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}

// ─── STATS BAR ────────────────────────────────────────────────────────────────
const STAT_CONFIGS = [
  { key: "total",   Icon: IcoChart,  label: "Insights Today",  color: "var(--accent)",  colorBg: "var(--accent-g)" },
  { key: "sources", Icon: IcoActive, label: "Sources Active",  color: "var(--g)",       colorBg: "var(--gb)" },
  { key: "avgConf", Icon: IcoZap,    label: "Avg Confidence",  color: "var(--y)",       colorBg: "var(--yb)" },
  { key: "errors",  Icon: IcoAlert,  label: "Errors",          color: "var(--r)",       colorBg: "var(--rb)" },
];

function deriveStats(insights) {
  if (!insights.length) return { total: "—", sources: "—", avgConf: "—", errors: "—" };

  const allSources = insights.flatMap(i => i.payload?.sources ?? []);
  const uniqueSources = new Set(allSources.map(s => s.split(".").pop().toLowerCase())).size;
  const scores = insights.map(i => i.meta?.confidence_score ?? 0);
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const errors = insights.filter(i => i.status === "processing" || i.status === "error").length;

  return {
    total:   142,                          // simulated daily total from API
    sources: uniqueSources,
    avgConf: `${Math.round(avg * 100)}%`,
    errors,
  };
}

function StatChip({ stat, value, loading }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="fadeUp"
      style={{
        flex: "1 1 140px",
        display: "flex", alignItems: "center", gap: 13,
        background: hov ? "var(--surface-2)" : "var(--surface)",
        border: `1px solid ${hov ? "var(--border-h)" : "var(--border)"}`,
        borderRadius: 14, padding: "14px 18px",
        boxShadow: hov ? "0 4px 20px rgba(0,0,0,.25)" : "var(--shad)",
        transition: "all .2s", cursor: "default",
        position: "relative", overflow: "hidden",
        backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
      }}
    >
      {/* Subtle left accent */}
      <div style={{ position:"absolute", top:0, bottom:0, left:0, width:3, borderRadius:"14px 0 0 14px", background: stat.color, opacity: hov ? .7 : .35, transition:"opacity .2s" }}/>

      {/* Icon */}
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: stat.colorBg,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <stat.Icon c={stat.color}/>
      </div>

      {/* Text */}
      <div>
        {loading ? (
          <>
            <div className="sk" style={{ width: 48, height: 20, marginBottom: 6, background: `linear-gradient(90deg,var(--sk) 0%,var(--sk2) 50%,var(--sk) 100%)`, backgroundSize:"200% 100%" }}/>
            <div className="sk" style={{ width: 72, height: 10, background: `linear-gradient(90deg,var(--sk) 0%,var(--sk2) 50%,var(--sk) 100%)`, backgroundSize:"200% 100%", borderRadius:4 }}/>
          </>
        ) : (
          <>
            <div style={{ fontFamily:"monospace", fontSize:"1.35rem", lineHeight:1.1, color:"var(--tp)" }}>
              {value}
            </div>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:".62rem", color:"var(--tm)", textTransform:"uppercase", letterSpacing:".09em", marginTop:3 }}>
              {stat.label}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatsBar({ insights, isLoading }) {
  const stats = useMemo(() => deriveStats(insights), [insights]);
  return (
    <div style={{ display:"flex", gap:12, marginBottom:28, flexWrap:"wrap" }}>
      {STAT_CONFIGS.map((stat, i) => (
        <StatChip
          key={stat.key}
          stat={stat}
          value={stats[stat.key]}
          loading={isLoading}
          style={{ animationDelay: `${i * 0.07}s` }}
        />
      ))}
    </div>
  );
}

// ─── FILTER BAR ───────────────────────────────────────────────────────────────
function FilterBar({ on, toggle, total, filtered }) {
  const [hov, setHov] = useState(false);
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18, flexWrap:"wrap", gap:10 }}>
      <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".68rem", color:"var(--tm)", letterSpacing:".08em", textTransform:"uppercase" }}>
        {filtered} of {total} insights
        {on && <span style={{ color:"var(--g)", marginLeft:8 }}>· high confidence only</span>}
      </span>
      <button onClick={toggle} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
        display:"inline-flex", alignItems:"center", gap:10, padding:"8px 16px", borderRadius:100,
        background: on ? "var(--gb)" : hov ? "var(--surface-2)" : "var(--surface)",
        border:`1px solid ${on ? "rgba(34,211,165,.3)" : "var(--border)"}`,
        color: on ? "var(--g)" : "var(--ts)", cursor:"pointer",
        fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", fontWeight:500,
        transition:"all .2s", boxShadow: on ? "0 0 12px rgba(34,211,165,.1)" : "none",
      }}>
        <div style={{ width:32, height:18, borderRadius:100, background: on ? "var(--g)" : "var(--tm)", position:"relative", transition:"background .25s", flexShrink:0 }}>
          <div style={{ position:"absolute", top:3, left: on ? 15 : 3, width:12, height:12, borderRadius:"50%", background:"#fff", transition:"left .25s cubic-bezier(.34,1.56,.64,1)" }}/>
        </div>
        High Confidence (&gt;80%)
      </button>
    </div>
  );
}

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header({ onRefetch }) {
  const { theme, toggle } = useTheme();
  const [hov, setHov] = useState(false);
  return (
    <header style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:32, gap:16 }}>
      <div>
        <div style={{ display:"inline-flex", alignItems:"center", gap:7, background:"var(--accent-g)", border:"1px solid rgba(61,159,255,.2)", borderRadius:100, padding:"4px 12px 4px 8px", marginBottom:10 }}>
          <span style={{ width:8, height:8, borderRadius:"50%", background:"var(--accent)", boxShadow:"0 0 0 3px var(--accent-g)", display:"inline-block", animation:"pulse 2s ease-in-out infinite" }}/>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:".68rem", color:"var(--accent)", letterSpacing:".08em", textTransform:"uppercase" }}>AI Analyst · Live</span>
        </div>
        <h1 style={{ fontFamily:"monospace", fontSize:"clamp(1.8rem,4vw,2.4rem)", lineHeight:1.1, letterSpacing:"-.02em", color:"var(--tp)" }}>
          Insight <em style={{ fontStyle:"normal", color:"var(--accent)" }}>Stream</em>
        </h1>
        <p style={{ color:"var(--ts)", fontSize:".87rem", marginTop:6, fontWeight:300 }}>AI-generated analysis from connected sources</p>
      </div>
      <div style={{ display:"flex", gap:8, paddingTop:4 }}>
        <Btn onClick={onRefetch} title="Refresh"><RefIco/></Btn>
        <button onClick={toggle} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
          display:"inline-flex", alignItems:"center", gap:7, padding:"7px 14px", borderRadius:100,
          background: hov ? "var(--surface-2)" : "var(--surface)", border:"1px solid var(--border)",
          color:"var(--ts)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:".78rem", transition:"all .2s",
        }}>
          {theme === "dark" ? <SunIco/> : <MoonIco/>}
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>
    </header>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard() {
  const { insights, isLoading, error, refetch } = useInsights();
  const { pinnedIds, toggle: togglePin, unpin, isPinned } = usePinnedInsights();
  const [filterOn, setFilterOn] = useState(false);

  const visible = useMemo(
    () => filterOn ? insights.filter(i => (i.meta?.confidence_score ?? 0) >= 0.8) : insights,
    [insights, filterOn]
  );

  return (
    <div style={{ maxWidth:1160, margin:"0 auto", padding:"clamp(20px,4vw,40px) clamp(16px,3vw,28px) 80px" }}>
      <Header onRefetch={refetch}/>
      <StatsBar insights={insights} isLoading={isLoading}/>
      <div style={{ display:"flex", gap:18, alignItems:"flex-start" }}>
        <main style={{ flex:1, minWidth:0 }}>
          {!isLoading && !error && <FilterBar on={filterOn} toggle={()=>setFilterOn(v=>!v)} total={insights.length} filtered={visible.length}/>}

          {isLoading && (
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {[0,1,2].map(i => <Skeleton key={i} i={i}/>)}
            </div>
          )}

          {error && (
            <div style={{ background:"var(--err-bg)", border:"1px solid var(--err-b)", borderRadius:16, padding:"28px 24px" }}>
              <div style={{ fontFamily:"monospace", fontSize:"1.1rem", color:"var(--err-c)", marginBottom:8 }}>Failed to load insights</div>
              <p style={{ color:"var(--ts)", fontSize:".85rem", marginBottom:18, fontWeight:300 }}>{error}</p>
              <button onClick={refetch} style={{ display:"inline-flex", alignItems:"center", gap:7, padding:"8px 16px", borderRadius:9, background:"var(--err-c)", color:"#fff", border:"none", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:".8rem", fontWeight:500 }}>
                <RefIco/> Retry
              </button>
            </div>
          )}

          {!isLoading && !error && (
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {visible.length === 0
                ? <div style={{ textAlign:"center", padding:"48px 0", color:"var(--tm)", fontSize:".9rem" }}>No high-confidence insights at this time.</div>
                : visible.map((ins,i) => <InsightCard key={ins.id} insight={ins} isPinned={isPinned(ins.id)} onPinToggle={togglePin} index={i}/>)
              }
            </div>
          )}
        </main>

        <Sidebar allInsights={insights} pinnedIds={pinnedIds} onUnpin={unpin}/>
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  return <ThemeProvider><Dashboard/></ThemeProvider>;
}
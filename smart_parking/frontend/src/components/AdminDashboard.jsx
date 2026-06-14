import { useState, useEffect, useRef } from "react";
import { getAdminStats, getAllBookings, getAllUsers, getAllPayments } from "../services/api";


// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const TOTAL_CAR = 120;
const TOTAL_BIKE = 200;
const PERM_CAR = 50;
const PERM_BIKE = 70;
const GENERAL_CAR = TOTAL_CAR - PERM_CAR;   // 70
const GENERAL_BIKE = TOTAL_BIKE - PERM_BIKE; // 130

const RATE_CAR = 40;   // ₹/hr
const RATE_BIKE = 15;  // ₹/hr

// ─── GENERATE SPOTS ──────────────────────────────────────────────────────────
const generateSpots = () => {
  const s = [];
  for (let i = 1; i <= GENERAL_CAR; i++) s.push({ id: `C${String(i).padStart(3,"0")}`, type:"car", zone:"general" });
  for (let i = 1; i <= PERM_CAR; i++) s.push({ id: `PC${String(i).padStart(3,"0")}`, type:"car", zone:"permanent" });
  for (let i = 1; i <= GENERAL_BIKE; i++) s.push({ id: `B${String(i).padStart(3,"0")}`, type:"bike", zone:"general" });
  for (let i = 1; i <= PERM_BIKE; i++) s.push({ id: `PB${String(i).padStart(3,"0")}`, type:"bike", zone:"permanent" });
  return s;
};

const ALL_SPOTS = generateSpots();

const fmt = (d) => d instanceof Date ? d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true}) : "";

const fmtDuration = (since) => {
  const mins = Math.max(0, Math.round((new Date() - since) / 60000));
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins/60)}h ${mins%60}m`;
};

const calcCost = (since, type) => {
  const hrs = Math.max(1/60, (new Date() - since) / 3600000);
  return Math.ceil(hrs * (type === "car" ? RATE_CAR : RATE_BIKE));
};

// ─── STYLES ──────────────────────────────────────────────────────────────────
const S = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Poppins:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

:root {
  --bg: #f0f5fb;
--bg2: #ffffff;
--bg3: #f0f4f8;
--border: #e8f0f8;
--text: #1e2a3a;
--text2: #6b7a90;
--text3: #94a3b8;
--blue: #1a7fe0;
--blue-dim: rgba(26,127,224,0.10);
--green: #5cb85c;
--green-dim: rgba(92,184,92,0.12);
--orange: #f59e0b;
--orange-dim: rgba(245,158,11,0.12);
--red: #ef5350;
--red-dim: rgba(239,83,80,0.12);
--purple: #7c3aed;
--purple-dim: rgba(124,58,237,0.10);
--yellow: #d97706;
--yellow-dim: rgba(217,119,6,0.12);
}

body { background: linear-gradient(135deg, #c9ddf5 0%, #e4eef8 60%, #c3d9f2 100%); font-family: 'Poppins', sans-serif; color: #1e2a3a; min-height: 100vh; }

.app { display: flex; flex-direction: column; min-height: 100vh; }

/* replace these existing topbar classes: */
.topbar { display: flex; align-items: center; background: #fff; border-bottom: 1px solid #e8f0f8; padding: 0 24px; height: 62px; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 12px rgba(26,127,224,0.08); }
.topbar-logo { display:flex; align-items:center; gap:9px; margin-right:32px; }
.topbar-logo-icon { width:38px; height:38px; filter: drop-shadow(0 2px 6px rgba(26,127,224,0.3)); }
.topbar-logo-text { font-family:'Nunito',sans-serif; font-size:22px; font-weight:900; }
.topbar-logo-my { color: #5cb85c; }
.topbar-logo-vehicle { color: #1a7fe0; }
.topbar-tabs { display:flex; gap:2px; flex:1; }
.tab-btn { padding: 7px 14px; border-radius: var(--radius-sm); border: none; background: transparent; color: #6b7a90; font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 800; cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: 6px; }
.tab-btn:hover { background: #f0f5fb; color: #1e2a3a; }
.tab-btn.active { background: #e8f3fd; color: #1a7fe0; }
.topbar-right { display:flex; align-items:center; gap:12px; margin-left:auto; }
.live-pill { display:flex; align-items:center; gap:6px; background: #dcfce7; border: 1px solid rgba(92,184,92,0.4); color: #16a34a; font-size:11px; font-weight:700; padding: 4px 10px; border-radius:20px; font-family:'JetBrains Mono',monospace; }
.live-dot { width:6px; height:6px; border-radius:50%; background: #5cb85c; animation: pulse 2s infinite; }
@keyframes pulse { 0%,100%{opacity:1}50%{opacity:.3} }
.logout-btn { background: #1e2a3a; border: none; color: #fff; padding: 7px 16px; border-radius: 20px; font-size:13px; font-weight:700; font-family:'Nunito',sans-serif; cursor:pointer; transition: all .15s; }
.logout-btn:hover { background: #ef5350; }
.content { padding: 20px 24px; max-width: 1400px; margin: 0 auto; width: 100%; flex:1; }

.grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px; }
.grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:16px; }
.grid-5 { display:grid; grid-template-columns:repeat(5,1fr); gap:12px; margin-bottom:16px; }

.card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; }
.card-title { font-family:'Syne',sans-serif; font-size:13px; font-weight:800; color: var(--text2); text-transform:uppercase; letter-spacing:.06em; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; }
.card-title-left { display:flex; align-items:center; gap:8px; }

.stat-card { background: var(--bg2); border: 1px solid var(--border); border-radius: var(--radius); padding: 18px 20px; display: flex; flex-direction: column; gap: 6px; position: relative; overflow:hidden; }
.stat-card::after { content:''; position:absolute; right:-20px; top:-20px; width:80px; height:80px; border-radius:50%; background: var(--accent-dim,rgba(88,166,255,0.06)); }
.stat-label { font-size:12px; font-weight:600; color:var(--text2); }
.stat-value { font-family:'JetBrains Mono',monospace; font-size:32px; font-weight:700; color: var(--accent,var(--blue)); line-height:1; }
.stat-sub { font-size:11px; color:var(--text3); }
.stat-icon { font-size:22px; margin-bottom:2px; }

.spot-grid-wrap { display:flex; flex-direction:column; gap:10px; }
.spot-zone-label { font-size:11px; font-weight:700; color:var(--text2); text-transform:uppercase; letter-spacing:.08em; display:flex; align-items:center; gap:6px; margin-bottom:4px; }
.spot-zone-badge { padding:2px 8px; border-radius:20px; font-size:10px; font-weight:700; }
.spot-miniGrid { display: flex; flex-wrap: wrap; gap: 4px; }
.spot-cell { width:28px; height:20px; border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:7px; font-weight:700; cursor:pointer; transition: transform .1s, box-shadow .1s; position:relative; font-family:'JetBrains Mono',monospace; }
.spot-cell:hover { transform:scale(1.2); z-index:10; }
.spot-cell.free-general { background:var(--green-dim); border:1px solid rgba(63,185,80,0.3); color:var(--green); }
.spot-cell.free-permanent { background:var(--purple-dim); border:1px solid rgba(188,140,255,0.3); color:var(--purple); }
.spot-cell.occ-car { background:var(--blue-dim); border:1px solid rgba(88,166,255,0.5); color:var(--blue); }
.spot-cell.occ-bike { background:var(--orange-dim); border:1px solid rgba(240,136,62,0.5); color:var(--orange); }
.spot-cell.overflow { background:var(--yellow-dim); border:1px solid rgba(227,179,65,0.5); color:var(--yellow); }

.legend { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:10px; }
.legend-item { display:flex; align-items:center; gap:5px; font-size:11px; color:var(--text2); font-weight:600; }
.legend-dot { width:10px; height:10px; border-radius:3px; }

.tbl { width:100%; border-collapse:collapse; }
.tbl th { text-align:left; padding:8px 10px; font-size:11px; font-weight:700; color:var(--text3); text-transform:uppercase; letter-spacing:.05em; border-bottom:1px solid var(--border); }
.tbl td { padding:9px 10px; font-size:13px; border-bottom:1px solid rgba(48,54,61,0.5); }
.tbl tr:last-child td { border-bottom:none; }
.tbl tr:hover td { background:rgba(255,255,255,.02); }
.mono { font-family:'JetBrains Mono',monospace; font-size:12px; }
.badge { display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:20px; font-size:11px; font-weight:700; font-family:'JetBrains Mono',monospace; }
.badge-green { background:var(--green-dim); color:var(--green); border:1px solid rgba(63,185,80,0.2); }
.badge-blue { background:var(--blue-dim); color:var(--blue); border:1px solid rgba(88,166,255,0.2); }
.badge-orange { background:var(--orange-dim); color:var(--orange); border:1px solid rgba(240,136,62,0.2); }
.badge-red { background:var(--red-dim); color:var(--red); border:1px solid rgba(248,81,73,0.2); }
.badge-purple { background:var(--purple-dim); color:var(--purple); border:1px solid rgba(188,140,255,0.2); }
.badge-yellow { background:var(--yellow-dim); color:var(--yellow); border:1px solid rgba(227,179,65,0.2); }

.btn { padding:6px 12px; border-radius:var(--radius-sm); font-size:12px; font-weight:700; font-family:'Space Grotesk',sans-serif; border:none; cursor:pointer; transition:opacity .15s, transform .1s; display:inline-flex; align-items:center; gap:4px; }
.btn:hover { opacity:.82; transform:translateY(-1px); }
.btn-blue { background:var(--blue-dim); color:var(--blue); border:1px solid rgba(88,166,255,0.2); }
.btn-green { background:var(--green-dim); color:var(--green); border:1px solid rgba(63,185,80,0.2); }
.btn-red { background:var(--red-dim); color:var(--red); border:1px solid rgba(248,81,73,0.2); }
.btn-orange { background:var(--orange-dim); color:var(--orange); border:1px solid rgba(240,136,62,0.2); }
.btn-solid-blue { background:var(--blue); color:#0d1117; }
.btn-solid-green { background:var(--green); color:#0d1117; }

.prog-wrap { background:var(--bg3); border-radius:20px; height:10px; overflow:hidden; margin:4px 0; }
.prog-fill { height:100%; border-radius:20px; transition:width .6s ease; }

.overlay { position:fixed; inset:0; background:rgba(0,0,0,.7); backdrop-filter:blur(4px); z-index:999; display:flex; align-items:center; justify-content:center; padding:20px; }
.modal { background:var(--bg2); border:1px solid var(--border); border-radius:16px; padding:28px; width:100%; max-width:420px; box-shadow: 0 40px 80px rgba(0,0,0,.6); }
.modal-title { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; margin-bottom:20px; }
.minput, .mselect { width:100%; background:var(--bg3); border:1px solid var(--border); border-radius:var(--radius-sm); padding:11px 14px; font-size:13px; font-family:'Space Grotesk',sans-serif; color:var(--text); outline:none; margin-bottom:12px; transition:border-color .2s; }
.minput:focus, .mselect:focus { border-color:var(--blue); }
.mselect option { background:var(--bg2); }
.mbtns { display:flex; gap:10px; margin-top:8px; }
.mbtn { flex:1; padding:12px; border-radius:var(--radius-sm); font-weight:700; border:none; cursor:pointer; font-family:'Space Grotesk',sans-serif; font-size:13px; transition:opacity .15s; }
.mbtn:hover { opacity:.85; }

.toast { position:fixed; top:70px; left:50%; transform:translateX(-50%); background:var(--bg2); border:1px solid var(--border); color:var(--text); padding:10px 22px; border-radius:10px; font-size:13px; font-weight:600; z-index:9999; box-shadow:0 8px 30px rgba(0,0,0,.4); animation:slideDown .25s ease; white-space:nowrap; }
@keyframes slideDown {from{opacity:0;top:60px}to{opacity:1;top:70px}}

.act-item { display:flex; align-items:flex-start; gap:10px; padding:10px 0; border-bottom:1px solid rgba(48,54,61,0.4); }
.act-item:last-child { border-bottom:none; }
.act-icon { width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:15px; flex-shrink:0; }
.act-body { flex:1; min-width:0; }
.act-name { font-size:13px; font-weight:700; color:var(--text); }
.act-desc { font-size:11px; color:var(--text2); margin-top:2px; }
.act-time { font-size:11px; color:var(--text3); font-family:'JetBrains Mono',monospace; white-space:nowrap; }

.section-title { font-family:'Syne',sans-serif; font-size:16px; font-weight:800; color:var(--text); margin-bottom:14px; display:flex; align-items:center; gap:10px; }
.section-title span { color:var(--text2); font-size:13px; font-weight:600; font-family:'Space Grotesk',sans-serif; }

.search-row { display:flex; gap:10px; margin-bottom:14px; align-items:center; }
.search-input { flex:1; background:var(--bg3); border:1px solid var(--border); border-radius:var(--radius-sm); padding:9px 14px; font-size:13px; font-family:'Space Grotesk',sans-serif; color:var(--text); outline:none; }
.search-input:focus { border-color:var(--blue); }
.filter-chips { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px; }
.chip { padding:5px 12px; border-radius:20px; font-size:11px; font-weight:700; cursor:pointer; border:1px solid var(--border); background:var(--bg3); color:var(--text2); transition:all .15s; font-family:'Space Grotesk',sans-serif; }
.chip.active { background:var(--blue-dim); color:var(--blue); border-color:rgba(88,166,255,0.3); }

.earnings-big { font-family:'JetBrains Mono',monospace; font-size:42px; font-weight:700; color:var(--yellow); line-height:1; }
.scroll-y { overflow-y:auto; max-height:340px; }
.scroll-y::-webkit-scrollbar { width:4px; }
.scroll-y::-webkit-scrollbar-track { background:transparent; }
.scroll-y::-webkit-scrollbar-thumb { background:var(--border); border-radius:2px; }
.empty { display:flex; flex-direction:column; align-items:center; gap:8px; padding:30px 20px; color:var(--text3); font-size:13px; font-weight:600; }
.empty-icon { font-size:30px; opacity:.4; }
.divider { border:none; border-top:1px solid var(--border); margin:16px 0; }
`;

// ─── SPOT GRID VISUAL ────────────────────────────────────────────────────────
function SpotGrid({ spots, parked, onSpotClick, filterType="all", filterZone="all" }) {
  const filtered = spots.filter(s =>
    (filterType === "all" || s.type === filterType) &&
    (filterZone === "all" || s.zone === filterZone)
  );

  const [hovered, setHovered] = useState(null);

  const getCls = (s) => {
    const isOcc = !!parked[s.id];
    if (!isOcc) return s.zone === "permanent" ? "spot-cell free-permanent" : "spot-cell free-general";
    if (s.type === "car") return "spot-cell occ-car";
    return "spot-cell occ-bike";
  };

  const groups = {};
  filtered.forEach(s => {
    const key = `${s.zone}-${s.type}`;
    if (!groups[key]) groups[key] = { label: `${s.zone === "permanent" ? "★ Permanent" : "General"} ${s.type === "car" ? "Car" : "Bike"} Spots`, zone: s.zone, type: s.type, items: [] };
    groups[key].items.push(s);
  });

  return (
    <div className="spot-grid-wrap">
      {Object.values(groups).map(g => (
        <div key={g.label}>
          <div className="spot-zone-label">
            {g.label}
            <span className={`spot-zone-badge ${g.zone==="permanent" ? "badge-purple" : "badge-green"} badge`}>
              {g.items.filter(s=>!parked[s.id]).length} free / {g.items.length}
            </span>
          </div>
          <div className="spot-miniGrid">
            {g.items.map(s => {
              const isOcc = !!parked[s.id];
              const info = parked[s.id];
              return (
                <div
                  key={s.id}
                  className={getCls(s)}
                  style={{position:"relative"}}
                  title={isOcc ? `${info.name} | ${info.plate} | Since ${fmt(info.since)}` : `${s.id} - Free`}
                  onClick={() => onSpotClick(s)}
                  onMouseEnter={() => setHovered(s.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {isOcc ? (s.type==="car"?"🚗":"🏍") : s.id.replace(/\d+/,"")}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── OCCUPANCY BAR ───────────────────────────────────────────────────────────
function OccBar({ label, used, total, color }) {
  const pct = total > 0 ? Math.round((used/total)*100) : 0;
  const grad = {
    blue:"linear-gradient(90deg,#58a6ff,#1f6feb)",
    green:"linear-gradient(90deg,#3fb950,#2ea043)",
    orange:"linear-gradient(90deg,#f0883e,#d1672d)",
    purple:"linear-gradient(90deg,#bc8cff,#9a6fe0)",
    yellow:"linear-gradient(90deg,#e3b341,#c49e30)",
    red:"linear-gradient(90deg,#f85149,#da3633)",
  };
  return (
    <div style={{marginBottom:12}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,alignItems:"center"}}>
        <span style={{fontSize:12,fontWeight:600,color:"var(--text2)"}}>{label}</span>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:`var(--${color})`}}>{used}/{total} <span style={{color:"var(--text3)"}}>({pct}%)</span></span>
      </div>
      <div className="prog-wrap">
        <div className="prog-fill" style={{width:`${pct}%`,background:grad[color]||grad.blue}}/>
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function AdminDashboard({ onLogout }) {
 
  const [tab, setTab] = useState("overview");
  const [parked, setParked] = useState({});          // spotId → {name, plate, since, type, zone, customerId}
  const [customers, setCustomers] = useState([]);    // {id, name, plate, type, isPerm, permSpotId}
  const [activity, setActivity] = useState([]);
  const [earnings, setEarnings] = useState(0);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [now, setNow] = useState(new Date());
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterZone, setFilterZone] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const toastRef = useRef();
  const [stats, setStats] = useState(null);
  const [dbBookings, setDbBookings] = useState([]);
  const [dbUsers, setDbUsers] = useState([]);

  useEffect(() => {
    loadDashboard();
    const t = setInterval(() => { setNow(new Date()); loadDashboard(); }, 30000);
    return () => clearInterval(t);
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, bookingsRes, usersRes] = await Promise.all([
        getAdminStats(),
        getAllBookings(),
        getAllUsers(),
      ]);
      setStats(statsRes.stats);
      setDbBookings(bookingsRes.bookings || []);
      setDbUsers(usersRes.users || []);
    } catch (err) {
      console.error('Dashboard load failed:', err.message);
    }
  };

  
const handleLogout = () => { onLogout(); };
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(()=>setToast(null),2800);
  };

  const addActivity = (icon,bg,name,desc) => {
    const t = new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true});
    setActivity(p=>[{id:Date.now(),icon,bg,name,desc,time:t},...p.slice(0,99)]);
  };

 const parkedIds = Object.keys(parked);
  // Real DB stats (fall back to fake counts while loading)
  const totalOcc  = stats?.occupiedSlots  ?? parkedIds.length;
  const totalFree = stats?.availableSlots ?? (TOTAL_CAR + TOTAL_BIKE - parkedIds.length);
  const totalCar  = stats?.occupiedSlots  ?? parkedIds.length;
  const totalBike = 0;
  const genCarOcc = totalOcc;
  const genBikeOcc = 0;
  const permCarOcc = 0;
  const permBikeOcc = 0;
  const dbRevenue = stats?.totalRevenue ?? 0;

  const findSpot = (type) => {
    const general = ALL_SPOTS.filter(s=>s.type===type&&s.zone==="general"&&!parked[s.id]);
    if (general.length > 0) return general[0];
    const perm = ALL_SPOTS.filter(s=>s.type===type&&s.zone==="permanent"&&!parked[s.id]);
    if (perm.length > 0) return { ...perm[0], overflow: true };
    return null;
  };

  const findPermSpot = (type) => {
    const perm = ALL_SPOTS.filter(s=>s.type===type&&s.zone==="permanent"&&!parked[s.id]);
    return perm.length > 0 ? perm[0] : null;
  };

  const handleAssign = () => {
    const cid = form.customerId;
    const spotId = form.spotId;
    if (!cid || !spotId) return showToast("Select customer and spot!");
    const c = customers.find(x=>x.id.toString()===cid.toString());
    if (!c) return;
    if (parked[spotId]) return showToast("Spot already occupied!");
    setParked(p=>({...p,[spotId]:{name:c.name,plate:c.plate,since:new Date(),type:c.type,zone:ALL_SPOTS.find(s=>s.id===spotId)?.zone,customerId:c.id}}));
    addActivity("🚗","var(--blue-dim)",c.name,`Assigned to ${spotId} | ${c.plate}`);
    showToast(`${c.name} → ${spotId} ✓`);
    setModal(null); setForm({});
  };

  const handleAutoAssign = () => {
    const cid = form.customerId;
    if (!cid) return showToast("Select a customer!");
    const c = customers.find(x=>x.id.toString()===cid.toString());
    if (!c) return;
    let spot;
    if (c.isPerm) {
      spot = findPermSpot(c.type);
      if (!spot) spot = findSpot(c.type); 
    } else {
      spot = findSpot(c.type);
    }
    if (!spot) return showToast("No spots available!");
    const zoneLbl = spot.overflow ? " (overflow→perm)" : "";
    setParked(p=>({...p,[spot.id]:{name:c.name,plate:c.plate,since:new Date(),type:c.type,zone:spot.zone,customerId:c.id}}));
    addActivity(c.type==="car"?"🚗":"🏍","var(--blue-dim)",c.name,`Auto-assigned ${spot.id}${zoneLbl} | ${c.plate}`);
    showToast(`${c.name} → ${spot.id}${zoneLbl} ✓`);
    setModal(null); setForm({});
  };

  const handleFree = (spotId) => {
    const info = parked[spotId];
    if (!info) return;
    const type = info.type || (spotId.startsWith("C")||spotId.startsWith("PC") ? "car" : "bike");
    const mins = Math.max(1, Math.round((new Date() - info.since)/60000));
    const cost = Math.ceil(mins/60 * (type==="car" ? RATE_CAR : RATE_BIKE));
    setParked(p=>{const n={...p};delete n[spotId];return n;});
    setEarnings(e=>e+cost);
    addActivity("💵","var(--green-dim)","Payment",`₹${cost} from ${info.name} | ${info.plate} – ${spotId} freed`);
    showToast(`${spotId} freed! ₹${cost} collected`);
  };

  const handleSpotClick = (s) => {
    const isOcc = !!parked[s.id];
    if (isOcc) {
      setForm({ spotId: s.id });
      setModal("freeConfirm");
    } else {
      setForm({ spotId: s.id });
      setModal("assign");
    }
  };

  const handleAddCustomer = () => {
    if (!form.name?.trim() || !form.plate?.trim()) return showToast("Name & plate required!");
    const c = { id: Date.now(), name: form.name.trim(), plate: form.plate.trim().toUpperCase(), type: form.vtype || "car", isPerm: !!form.isPerm };
    setCustomers(p=>[...p,c]);
    addActivity("👤","var(--purple-dim)","New Customer",`${c.name} | ${c.plate} | ${c.isPerm?"Permanent":"Regular"}`);
    showToast(`${c.name} added!`);
    setModal(null); setForm({});
  };

  const handleEditCustomer = () => {
    if (!form.name?.trim()||!form.plate?.trim()) return showToast("Fill all fields!");
    setCustomers(p=>p.map(c=>c.id===editId?{...c,name:form.name.trim(),plate:form.plate.trim().toUpperCase(),type:form.vtype||c.type,isPerm:!!form.isPerm}:c));
    showToast("Updated ✓");
    setModal(null); setForm({}); setEditId(null);
  };

  const handleDelCustomer = (id) => {
    const c = customers.find(x=>x.id===id);
    setCustomers(p=>p.filter(x=>x.id!==id));
    addActivity("🗑️","var(--red-dim)","Removed",`${c.name} deleted`);
    showToast(`${c.name} removed`);
  };

  const spotRows = ALL_SPOTS.filter(s=>{
    const isOcc = !!parked[s.id];
    if (filterType!=="all" && s.type!==filterType) return false;
    if (filterZone!=="all" && s.zone!==filterZone) return false;
    if (filterStatus==="occupied" && !isOcc) return false;
    if (filterStatus==="free" && isOcc) return false;
    if (search && !s.id.toLowerCase().includes(search.toLowerCase()) &&
        !(isOcc && parked[s.id].plate.toLowerCase().includes(search.toLowerCase())) &&
        !(isOcc && parked[s.id].name.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  }).slice(0,60);

  const TABS = [
    {id:"overview",icon:"📊",label:"Overview"},
    {id:"visual",icon:"🗺️",label:"Live Map"},
    {id:"spots",icon:"🅿️",label:"Spots"},
    {id:"customers",icon:"👥",label:"Customers"},
    {id:"activity",icon:"📋",label:"Activity"},
    {id:"reports",icon:"💰",label:"Reports"},
  ];

  return (
    <>
      <style>{S}</style>
      <div className="app">
        {toast && <div className="toast">{toast}</div>}

        {/* MODALS */}
        {modal==="assign" && (
          <div className="overlay">
            <div className="modal">
              <div className="modal-title">🅿️ Assign Spot {form.spotId}</div>
              {customers.length===0
                ? <p style={{color:"var(--red)",fontSize:13,marginBottom:16}}>No customers yet — add one first.</p>
                : <>
                  <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:6}}>Select Customer</label>
                  <select className="mselect" onChange={e=>setForm({...form,customerId:e.target.value})}>
                    <option value="">— Choose customer —</option>
                    {customers.map(c=><option key={c.id} value={c.id}>{c.name} | {c.plate} | {c.type==="car"?"🚗":"🏍"} {c.isPerm?"★":""}</option>)}
                  </select>
                </>
              }
              <div className="mbtns">
                <button className="mbtn" style={{background:"var(--bg3)",color:"var(--text2)"}} onClick={()=>setModal(null)}>Cancel</button>
                <button className="mbtn" style={{background:"var(--blue)",color:"#0d1117"}} onClick={handleAssign}>Assign</button>
              </div>
            </div>
          </div>
        )}

        {modal==="autoAssign" && (
          <div className="overlay">
            <div className="modal">
              <div className="modal-title">⚡ Auto-Assign Spot</div>
              <p style={{fontSize:12,color:"var(--text2)",marginBottom:14}}>System picks the best available spot. Permanent customers get permanent zones first. If full, overflow to unused permanent spots.</p>
              <select className="mselect" onChange={e=>setForm({...form,customerId:e.target.value})}>
                <option value="">— Choose customer —</option>
                {customers.map(c=><option key={c.id} value={c.id}>{c.name} | {c.plate} | {c.type==="car"?"🚗":"🏍"} {c.isPerm?"★ Perm":""}</option>)}
              </select>
              <div className="mbtns">
                <button className="mbtn" style={{background:"var(--bg3)",color:"var(--text2)"}} onClick={()=>{setModal(null);setForm({})}}>Cancel</button>
                <button className="mbtn" style={{background:"var(--green)",color:"#0d1117"}} onClick={handleAutoAssign}>Auto Assign ⚡</button>
              </div>
            </div>
          </div>
        )}

        {modal==="freeConfirm" && (() => {
          const info = parked[form.spotId];
          const type = info?.type || (form.spotId?.startsWith("C")||form.spotId?.startsWith("PC") ? "car":"bike");
          const cost = info ? calcCost(info.since, type) : 0;
          return (
            <div className="overlay">
              <div className="modal">
                <div className="modal-title">🔓 Free Spot {form.spotId}</div>
                {info && <>
                  <div style={{background:"var(--bg3)",borderRadius:10,padding:"14px 16px",marginBottom:16}}>
                    <div style={{fontSize:13,color:"var(--text2)",marginBottom:4}}>Customer</div>
                    <div style={{fontSize:15,fontWeight:700,color:"var(--text)"}}>{info.name}</div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,color:"var(--blue)",marginTop:4}}>{info.plate}</div>
                    <div style={{fontSize:12,color:"var(--text2)",marginTop:8}}>Since: {fmt(info.since)} · Duration: {fmtDuration(info.since)}</div>
                    <div style={{fontSize:18,fontWeight:700,color:"var(--yellow)",marginTop:10}}>₹{cost} to collect</div>
                  </div>
                </>}
                <div className="mbtns">
                  <button className="mbtn" style={{background:"var(--bg3)",color:"var(--text2)"}} onClick={()=>setModal(null)}>Cancel</button>
                  <button className="mbtn" style={{background:"var(--green)",color:"#0d1117"}} onClick={()=>{handleFree(form.spotId);setModal(null);setForm({});}}>Free & Collect ₹{cost}</button>
                </div>
              </div>
            </div>
          );
        })()}

        {modal==="addC" && (
          <div className="overlay">
            <div className="modal">
              <div className="modal-title">👤 Add Customer</div>
              <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:6}}>Full Name</label>
              <input className="minput" placeholder="e.g. Rahul Sharma" onChange={e=>setForm({...form,name:e.target.value})}/>
              <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:6}}>Number Plate</label>
              <input className="minput" placeholder="e.g. DL01AB1234" onChange={e=>setForm({...form,plate:e.target.value})}/>
              <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:6}}>Vehicle Type</label>
              <select className="mselect" onChange={e=>setForm({...form,vtype:e.target.value})}>
                <option value="car">🚗 Car</option>
                <option value="bike">🏍 Bike / 2-Wheeler</option>
              </select>
              <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",marginBottom:14}}>
                <input type="checkbox" onChange={e=>setForm({...form,isPerm:e.target.checked})} style={{width:14,height:14}}/>
                <span style={{fontSize:13,color:"var(--text2)",fontWeight:600}}>★ Permanent Customer (reserved zone)</span>
              </label>
              <div className="mbtns">
                <button className="mbtn" style={{background:"var(--bg3)",color:"var(--text2)"}} onClick={()=>{setModal(null);setForm({})}}>Cancel</button>
                <button className="mbtn" style={{background:"var(--blue)",color:"#0d1117"}} onClick={handleAddCustomer}>Save</button>
              </div>
            </div>
          </div>
        )}

        {modal==="editC" && (
          <div className="overlay">
            <div className="modal">
              <div className="modal-title">✏️ Edit Customer</div>
              <input className="minput" defaultValue={form.name} placeholder="Full Name" onChange={e=>setForm({...form,name:e.target.value})}/>
              <input className="minput" defaultValue={form.plate} placeholder="Number Plate" onChange={e=>setForm({...form,plate:e.target.value})}/>
              <select className="mselect" defaultValue={form.vtype} onChange={e=>setForm({...form,vtype:e.target.value})}>
                <option value="car">🚗 Car</option>
                <option value="bike">🏍 Bike</option>
              </select>
              <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",marginBottom:14}}>
                <input type="checkbox" defaultChecked={form.isPerm} onChange={e=>setForm({...form,isPerm:e.target.checked})} style={{width:14,height:14}}/>
                <span style={{fontSize:13,color:"var(--text2)",fontWeight:600}}>★ Permanent Customer</span>
              </label>
              <div className="mbtns">
                <button className="mbtn" style={{background:"var(--bg3)",color:"var(--text2)"}} onClick={()=>{setModal(null);setForm({});setEditId(null)}}>Cancel</button>
                <button className="mbtn" style={{background:"var(--blue)",color:"#0d1117"}} onClick={handleEditCustomer}>Update</button>
              </div>
            </div>
          </div>
        )}
{/* TOPBAR */}
<div className="topbar">
  <div className="topbar-logo">
    {/* Same SVG logo from LoginPage */}
    <svg className="topbar-logo-icon" viewBox="0 0 80 80" fill="none">
      <path d="M40 4C26.7 4 16 14.7 16 28c0 18 24 48 24 48s24-30 24-48C64 14.7 53.3 4 40 4z" fill="url(#adminPin)"/>
      <g transform="translate(22,18)">
        <rect x="2" y="8" width="32" height="14" rx="4" fill="white" opacity=".95"/>
        <path d="M6 8L10 3L26 3L30 8" fill="white" opacity=".95"/>
        <circle cx="9" cy="22" r="3.5" fill="#1565c0"/>
        <circle cx="9" cy="22" r="1.5" fill="white"/>
        <circle cx="27" cy="22" r="3.5" fill="#1565c0"/>
        <circle cx="27" cy="22" r="1.5" fill="white"/>
        <rect x="11" y="4" width="6" height="5" rx="1.5" fill="#a8d4f5" opacity=".9"/>
        <rect x="19" y="4" width="6" height="5" rx="1.5" fill="#a8d4f5" opacity=".9"/>
      </g>
      <path d="M54 10 C58 14 58 20 54 24" stroke="#5cb85c" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <path d="M57 7 C63 13 63 23 57 29" stroke="#5cb85c" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".6"/>
      <circle cx="52" cy="22" r="2.5" fill="#5cb85c"/>
      <defs>
        <linearGradient id="adminPin" x1="16" y1="4" x2="64" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5cb85c"/>
          <stop offset="50%" stopColor="#1a7fe0"/>
          <stop offset="100%" stopColor="#1565c0"/>
        </linearGradient>
      </defs>
    </svg>
    <div className="topbar-logo-text">
      <span className="topbar-logo-my">My</span>
      <span className="topbar-logo-vehicle">vehicle</span>
    </div>
  </div>
  <div className="topbar-tabs">
    {TABS.map(t=>(
      <button key={t.id} className={`tab-btn${tab===t.id?" active":""}`} onClick={()=>setTab(t.id)}>
        {t.icon} {t.label}
      </button>
    ))}
  </div>
  <div className="topbar-right">
    <div className="live-pill"><div className="live-dot"/>LIVE</div>
    <button className="logout-btn" onClick={handleLogout}>Sign Out</button>
  </div>
</div>
     
        {/* CONTENT */}
        <div className="content">

          {/* ══ OVERVIEW ══ */}
          {tab==="overview" && <>
            <div className="section-title">Dashboard Overview <span>{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</span></div>

            <div className="grid-5" style={{marginBottom:16}}>
              {[
                {label:"Total Occupied",val:stats?.occupiedSlots ?? totalOcc,sub:`of ${stats?.totalSlots ?? (TOTAL_CAR+TOTAL_BIKE)} total`,accent:"blue",icon:"🅿️"},
                {label:"Active Sessions",val:stats?.activeBookings ?? 0,sub:"currently parked",accent:"blue",icon:"🚗"},
                {label:"Completed Today",val:stats?.todaysBookings ?? 0,sub:"sessions today",accent:"orange",icon:"🏍"},
                {label:"Free Spots",val:stats?.availableSlots ?? totalFree,sub:"available now",accent:"green",icon:"✅"},
                {label:"Total Revenue",val:`₹${stats?.totalRevenue ?? earnings}`,sub:`${stats?.totalUsers ?? 0} registered users`,accent:"yellow",icon:"💰"},
              ].map(k=>(
                <div className="stat-card" key={k.label} style={{"--accent":`var(--${k.accent})`,"--accent-dim":`var(--${k.accent}-dim)`}}>
                  <div className="stat-icon">{k.icon}</div>
                  <div className="stat-label">{k.label}</div>
                  <div className="stat-value">{k.val}</div>
                  <div className="stat-sub">{k.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-title"><div className="card-title-left">📊 Occupancy Breakdown</div></div>
                <OccBar label="General Car Spots" used={genCarOcc} total={GENERAL_CAR} color="blue"/>
                <OccBar label="Permanent Car Spots" used={permCarOcc} total={PERM_CAR} color="purple"/>
                <OccBar label="General Bike Spots" used={genBikeOcc} total={GENERAL_BIKE} color="orange"/>
                <OccBar label="Permanent Bike Spots" used={permBikeOcc} total={PERM_BIKE} color="yellow"/>
                <hr className="divider"/>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  {[
                    {label:"General Free",val:GENERAL_CAR-genCarOcc+GENERAL_BIKE-genBikeOcc,color:"green"},
                    {label:"Perm Free",val:PERM_CAR-permCarOcc+PERM_BIKE-permBikeOcc,color:"purple"},
                  ].map(x=>(
                    <div key={x.label} style={{background:"var(--bg3)",borderRadius:8,padding:"10px 12px"}}>
                      <div style={{fontSize:11,color:"var(--text2)",fontWeight:600,marginBottom:4}}>{x.label}</div>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,fontWeight:700,color:`var(--${x.color})`}}>{x.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-title">
                  <div className="card-title-left">🚗 Currently Parked</div>
                  <button className="btn btn-solid-green" style={{fontSize:11}} onClick={()=>{setForm({});setModal("autoAssign")}}>⚡ Auto Assign</button>
                </div>
                <div className="scroll-y" style={{maxHeight:280}}>
                  {parkedIds.length===0
                    ? <div className="empty"><span className="empty-icon">🅿️</span>No vehicles parked yet</div>
                    : <table className="tbl">
                        <thead><tr><th>Spot</th><th>Plate</th><th>Name</th><th>Duration</th><th></th></tr></thead>
                        <tbody>
                          {parkedIds.map(sid=>{
                            const info = parked[sid];
                            const spot = ALL_SPOTS.find(s=>s.id===sid);
                            return (
                              <tr key={sid}>
                                <td><span className={`badge ${spot?.zone==="permanent"?"badge-purple":"badge-blue"}`}>{sid}</span></td>
                                <td className="mono" style={{color:"var(--blue)"}}>{info.plate}</td>
                                <td style={{fontWeight:600}}>{info.name}</td>
                                <td className="mono" style={{color:"var(--text2)"}}>{fmtDuration(info.since)}</td>
                                <td><button className="btn btn-red" onClick={()=>{setForm({spotId:sid});setModal("freeConfirm")}}>Free</button></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                  }
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-title"><div className="card-title-left">★ Permanent Zone Info</div></div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
                  {[
                    {label:"Perm Car Spots",total:PERM_CAR,used:permCarOcc,color:"purple",icon:"🚗"},
                    {label:"Perm Bike Spots",total:PERM_BIKE,used:permBikeOcc,color:"yellow",icon:"🏍"},
                  ].map(x=>(
                    <div key={x.label} style={{background:"var(--bg3)",borderRadius:10,padding:"12px 14px"}}>
                      <div style={{fontSize:11,color:"var(--text2)",fontWeight:600,marginBottom:4}}>{x.icon} {x.label}</div>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:20,fontWeight:700,color:`var(--${x.color})`}}>{x.used}/{x.total}</div>
                      <div style={{fontSize:10,color:"var(--text3)",marginTop:2}}>{x.total-x.used} free</div>
                      <div className="prog-wrap" style={{marginTop:6}}>
                        <div className="prog-fill" style={{width:`${Math.round((x.used/x.total)*100)}%`,background:`var(--${x.color})`}}/>
                      </div>
                    </div>
                  ))}
                </div>
                <p style={{fontSize:12,color:"var(--text2)",lineHeight:1.6}}>
                  💡 Permanent customers get priority in permanent zones (PC/PB spots). If general parking is full, overflow vehicles are placed in unused permanent spots (shown in amber).
                </p>
              </div>

              <div className="card">
                <div className="card-title"><div className="card-title-left">📋 Recent Activity</div></div>
                <div className="scroll-y" style={{maxHeight:200}}>
                  {activity.length===0
                    ? <div className="empty"><span className="empty-icon">📋</span>No activity yet</div>
                    : activity.slice(0,10).map(a=>(
                        <div className="act-item" key={a.id}>
                          <div className="act-icon" style={{background:a.bg}}>{a.icon}</div>
                          <div className="act-body">
                            <div className="act-name">{a.name}</div>
                            <div className="act-desc">{a.desc}</div>
                          </div>
                          <div className="act-time">{a.time}</div>
                        </div>
                      ))
                  }
                </div>
              </div>
            </div>
          </>}

          {/* ══ VISUAL MAP ══ */}
          {tab==="visual" && <>
            <div className="section-title">Live Parking Map <span>Click any spot to assign/free</span></div>
            <div className="legend">
              {[
                {cls:"free-general",label:"General — Free",color:"var(--green)"},
                {cls:"free-permanent",label:"Permanent — Free",color:"var(--purple)"},
                {cls:"occ-car",label:"Car Parked",color:"var(--blue)"},
                {cls:"occ-bike",label:"Bike Parked",color:"var(--orange)"},
              ].map(l=>(
                <div className="legend-item" key={l.label}>
                  <div className="legend-dot" style={{background:l.color}}/>
                  {l.label}
                </div>
              ))}
            </div>
            <div className="filter-chips">
              {[["all","All Spots"],["car","Cars Only"],["bike","Bikes Only"]].map(([v,l])=>(
                <div key={v} className={`chip${filterType===v?" active":""}`} onClick={()=>setFilterType(v)}>{l}</div>
              ))}
              <div style={{width:1,height:20,background:"var(--border)",margin:"0 4px"}}/>
              {[["all","All Zones"],["general","General"],["permanent","★ Permanent"]].map(([v,l])=>(
                <div key={v} className={`chip${filterZone===v?" active":""}`} onClick={()=>setFilterZone(v)}>{l}</div>
              ))}
            </div>
            <div className="card">
              <div className="scroll-y" style={{maxHeight:600}}>
                <SpotGrid spots={ALL_SPOTS} parked={parked} onSpotClick={handleSpotClick} filterType={filterType} filterZone={filterZone}/>
              </div>
            </div>
          </>}

          {/* ══ SPOTS TABLE ══ */}
          {tab==="spots" && <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div className="section-title" style={{marginBottom:0}}>Spot Directory <span>{ALL_SPOTS.length} total spots</span></div>
              <button className="btn btn-solid-green" onClick={()=>{setForm({});setModal("autoAssign")}}>⚡ Auto Assign</button>
            </div>
            <div className="search-row">
              <input className="search-input" placeholder="Search by spot ID, plate, or name…" value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
            <div className="filter-chips">
              {[["all","All Types"],["car","🚗 Cars"],["bike","🏍 Bikes"]].map(([v,l])=>(
                <div key={v} className={`chip${filterType===v?" active":""}`} onClick={()=>setFilterType(v)}>{l}</div>
              ))}
              <div style={{width:1,height:20,background:"var(--border)",margin:"0 4px"}}/>
              {[["all","All Zones"],["general","General"],["permanent","★ Permanent"]].map(([v,l])=>(
                <div key={v} className={`chip${filterZone===v?" active":""}`} onClick={()=>setFilterZone(v)}>{l}</div>
              ))}
              <div style={{width:1,height:20,background:"var(--border)",margin:"0 4px"}}/>
              {[["all","All Status"],["occupied","Occupied"],["free","Free"]].map(([v,l])=>(
                <div key={v} className={`chip${filterStatus===v?" active":""}`} onClick={()=>setFilterStatus(v)}>{l}</div>
              ))}
            </div>
            <div className="card">
              <div style={{fontSize:11,color:"var(--text3)",marginBottom:10}}>Showing {spotRows.length} results (max 60)</div>
              <div className="scroll-y" style={{maxHeight:500}}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Spot ID</th><th>Zone</th><th>Type</th><th>Status</th>
                      <th>Customer</th><th>Plate</th><th>Since</th><th>Duration</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spotRows.map(s=>{
                      const isOcc = !!parked[s.id];
                      const info = parked[s.id];
                      return (
                        <tr key={s.id}>
                          <td><span className={`badge ${s.zone==="permanent"?"badge-purple":"badge-blue"} mono`}>{s.id}</span></td>
                          <td><span className={`badge ${s.zone==="permanent"?"badge-purple":"badge-green"}`}>{s.zone==="permanent"?"★ Perm":"General"}</span></td>
                          <td>{s.type==="car"?"🚗 Car":"🏍 Bike"}</td>
                          <td>{isOcc
                            ? <span className="badge badge-red">● Occupied</span>
                            : <span className="badge badge-green">● Free</span>}
                          </td>
                          <td style={{fontWeight:600}}>{info?.name||"—"}</td>
                          <td><span className="mono" style={{color:"var(--blue)"}}>{info?.plate||"—"}</span></td>
                          <td className="mono" style={{color:"var(--text3)",fontSize:11}}>{info ? fmt(info.since) : "—"}</td>
                          <td className="mono" style={{color:"var(--text2)"}}>{info ? fmtDuration(info.since) : "—"}</td>
                          <td>
                            {isOcc
                              ? <button className="btn btn-red" onClick={()=>{setForm({spotId:s.id});setModal("freeConfirm")}}>Free</button>
                              : <button className="btn btn-blue" onClick={()=>{setForm({spotId:s.id});setModal("assign")}}>Assign</button>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>}

          {/* ══ CUSTOMERS ══ */}
          {tab==="customers" && <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div className="section-title" style={{marginBottom:0}}>Customer Registry <span>{customers.length} registered</span></div>
              <button className="btn btn-solid-blue" onClick={()=>{setForm({});setModal("addC")}}>+ Add Customer</button>
            </div>
            <div className="grid-3" style={{marginBottom:16}}>
              <div className="card" style={{textAlign:"center"}}>
                <div style={{fontSize:11,color:"var(--text2)",fontWeight:600,marginBottom:6}}>Total Customers</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:32,fontWeight:700,color:"var(--blue)"}}>{customers.length}</div>
              </div>
              <div className="card" style={{textAlign:"center"}}>
                <div style={{fontSize:11,color:"var(--text2)",fontWeight:600,marginBottom:6}}>Permanent</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:32,fontWeight:700,color:"var(--purple)"}}>{customers.filter(c=>c.isPerm).length}</div>
              </div>
              <div className="card" style={{textAlign:"center"}}>
                <div style={{fontSize:11,color:"var(--text2)",fontWeight:600,marginBottom:6}}>Currently Parked</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:32,fontWeight:700,color:"var(--green)"}}>{Object.values(parked).filter(p=>customers.find(c=>c.id===p.customerId)).length}</div>
              </div>
            </div>
            <div className="card">
              {customers.length===0
                ? <div className="empty"><span className="empty-icon">👥</span>No customers yet — click + Add Customer</div>
                : <table className="tbl">
                    <thead><tr><th>#</th><th>Name</th><th>Number Plate</th><th>Type</th><th>Status</th><th>Currently At</th><th>Actions</th></tr></thead>
                    <tbody>
                      {customers.map((c,i)=>{
                        const parkedEntry = Object.entries(parked).find(([sid,info])=>info.customerId===c.id);
                        return (
                          <tr key={c.id}>
                            <td style={{color:"var(--text3)"}}>{i+1}</td>
                            <td style={{fontWeight:700}}>
                              {c.isPerm && <span style={{color:"var(--yellow)",marginRight:4}}>★</span>}
                              {c.name}
                            </td>
                            <td><span className="mono badge badge-blue">{c.plate}</span></td>
                            <td>{c.type==="car"?"🚗 Car":"🏍 Bike"}</td>
                            <td>
                              {c.isPerm
                                ? <span className="badge badge-purple">★ Permanent</span>
                                : <span className="badge badge-green">Regular</span>
                              }
                            </td>
                            <td>
                              {parkedEntry
                                ? <span className="badge badge-blue">{parkedEntry[0]}</span>
                                : <span style={{color:"var(--text3)",fontSize:12}}>Not parked</span>
                              }
                            </td>
                            <td style={{display:"flex",gap:6}}>
                              <button className="btn btn-orange" onClick={()=>{setForm({name:c.name,plate:c.plate,vtype:c.type,isPerm:c.isPerm});setEditId(c.id);setModal("editC")}}>✏️</button>
                              <button className="btn btn-red" onClick={()=>handleDelCustomer(c.id)}>🗑️</button>
                              {!parkedEntry && <button className="btn btn-green" onClick={()=>{setForm({customerId:c.id.toString()});handleAutoAssign()}}>⚡</button>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
              }
            </div>
          </>}

          {/* ══ ACTIVITY ══ */}
          {tab==="activity" && <>
            <div className="section-title">Activity Log <span>{activity.length} events</span></div>
            <div className="card">
              {activity.length===0
                ? <div className="empty"><span className="empty-icon">📋</span>No activity yet — assign or free spots to see logs</div>
                : activity.map(a=>(
                    <div className="act-item" key={a.id}>
                      <div className="act-icon" style={{background:a.bg}}>{a.icon}</div>
                      <div className="act-body">
                        <div className="act-name">{a.name}</div>
                        <div className="act-desc">{a.desc}</div>
                      </div>
                      <div className="act-time">{a.time}</div>
                    </div>
                  ))
              }
            </div>
          </>}

          {/* ══ REPORTS ══ */}
          {tab==="reports" && <>
            <div className="section-title">Financial & Usage Reports</div>
            <div className="grid-3">
              <div className="card" style={{gridColumn:"1/2"}}>
                <div className="card-title"><div className="card-title-left">💰 Today's Revenue</div></div>
                <div className="earnings-big">₹{earnings}</div>
                <div style={{fontSize:12,color:"var(--text2)",marginTop:8}}>Collected from {activity.filter(a=>a.icon==="💵").length} checkouts</div>
                <hr className="divider"/>
                <div style={{fontSize:12,color:"var(--text2)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                    <span>Car rate</span><span style={{color:"var(--blue)",fontFamily:"'JetBrains Mono',monospace"}}>₹{RATE_CAR}/hr</span>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between"}}>
                    <span>Bike rate</span><span style={{color:"var(--orange)",fontFamily:"'JetBrains Mono',monospace"}}>₹{RATE_BIKE}/hr</span>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="card-title"><div className="card-title-left">📊 Spot Utilisation</div></div>
                <OccBar label="Total Utilisation" used={totalOcc} total={TOTAL_CAR+TOTAL_BIKE} color="blue"/>
                <OccBar label="Car Zone" used={totalCar} total={TOTAL_CAR} color="blue"/>
                <OccBar label="Bike Zone" used={totalBike} total={TOTAL_BIKE} color="orange"/>
                <OccBar label="Permanent Zone" used={permCarOcc+permBikeOcc} total={PERM_CAR+PERM_BIKE} color="purple"/>
              </div>
              <div className="card">
                <div className="card-title"><div className="card-title-left">🔢 Spot Counts</div></div>
                <table className="tbl">
                  <thead><tr><th>Category</th><th>Total</th><th>Used</th><th>Free</th></tr></thead>
                  <tbody>
                    {[
                      {label:"Gen Cars",total:GENERAL_CAR,used:genCarOcc},
                      {label:"Perm Cars",total:PERM_CAR,used:permCarOcc},
                      {label:"Gen Bikes",total:GENERAL_BIKE,used:genBikeOcc},
                      {label:"Perm Bikes",total:PERM_BIKE,used:permBikeOcc},
                    ].map(r=>(
                      <tr key={r.label}>
                        <td style={{fontWeight:600}}>{r.label}</td>
                        <td className="mono">{r.total}</td>
                        <td className="mono" style={{color:"var(--red)"}}>{r.used}</td>
                        <td className="mono" style={{color:"var(--green)"}}>{r.total-r.used}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <div className="card-title"><div className="card-title-left">📋 Revenue History</div></div>
              {activity.filter(a=>a.icon==="💵").length===0
                ? <div className="empty"><span className="empty-icon">💰</span>No payments collected yet</div>
                : <table className="tbl">
                    <thead><tr><th>Time</th><th>Description</th></tr></thead>
                    <tbody>
                      {activity.filter(a=>a.icon==="💵").map(a=>(
                        <tr key={a.id}>
                          <td className="mono" style={{color:"var(--text3)"}}>{a.time}</td>
                          <td style={{color:"var(--green)"}}>{a.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              }
            </div>
          </>}

        </div>
      </div>
    </>
  );
}
import { useState, useEffect } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Poppins:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { margin: 0; padding: 0; }

  :root {
    --blue: #1a7fe0; --blue-dark: #1565c0; --blue-dim: rgba(26,127,224,0.1);
    --green: #5cb85c; --green-dim: rgba(92,184,92,0.12);
    --orange: #f59e0b; --orange-dim: rgba(245,158,11,0.12);
    --red: #ef5350; --red-dim: rgba(239,83,80,0.12);
    --bg: #f0f5fb; --bg2: #fff; --bg3: #f0f4f8;
    --border: #e8f0f8; --text: #1e2a3a; --text2: #6b7a90; --text3: #94a3b8;
    --radius: 14px; --radius-sm: 10px;
  }

  .ud-app {
    font-family: 'Poppins', sans-serif;
    min-height: 100vh;
    background: linear-gradient(135deg, #c9ddf5 0%, #e4eef8 60%, #c3d9f2 100%);
    color: var(--text);
    display: flex; flex-direction: column;
  }

  /* TOPBAR */
  .ud-topbar {
    display: flex; align-items: center; justify-content: space-between;
    background: #fff; border-bottom: 1px solid var(--border);
    padding: 0 28px; height: 62px; position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 12px rgba(26,127,224,0.08);
    width: 100%;
  }
  .ud-topbar-logo { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .ud-topbar-logo-svg { width: 36px; height: 36px; filter: drop-shadow(0 2px 6px rgba(26,127,224,0.3)); }
  .ud-topbar-logo-text { font-family: 'Nunito', sans-serif; font-size: 22px; font-weight: 900; }
  .ud-logo-my { color: #5cb85c; }
  .ud-logo-vehicle { color: #1a7fe0; }
  .ud-topbar-right { display: flex; align-items: center; gap: 14px; }
  .ud-user-pill {
    display: flex; align-items: center; gap: 9px;
    background: #1e2a3a; border-radius: 30px; padding: 6px 16px 6px 6px; cursor: pointer; transition: opacity 0.2s;
  }
  .ud-user-pill:hover { opacity: 0.85; }
  .ud-user-dot {
    width: 30px; height: 30px; background: linear-gradient(135deg, #f59e0b, #d97706);
    border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px;
  }
  .ud-username { font-size: 13px; font-weight: 700; color: #fff; font-family: 'Nunito', sans-serif; }

  /* CONTENT */
  .ud-content {
    padding: 24px 28px;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
    flex: 1;
  }

  /* GREETING BANNER */
  .ud-greeting {
    background: linear-gradient(135deg, #1b2d4f 0%, #1a4a80 100%);
    border-radius: var(--radius); padding: 24px 28px; margin-bottom: 24px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden;
    box-shadow: 0 6px 24px rgba(26,127,224,0.2);
    animation: udFadeUp 0.5s ease both;
    gap: 16px;
  }
  .ud-greeting::before {
    content:''; position:absolute; inset:0;
    background: radial-gradient(circle at 80% 50%, rgba(26,127,224,0.2) 0%, transparent 60%);
  }
  .ud-greeting-text { position: relative; z-index: 1; min-width: 0; }
  .ud-greeting-name { font-family: 'Nunito', sans-serif; font-size: 22px; font-weight: 900; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ud-greeting-name span { color: #5cb85c; }
  .ud-greeting-sub { font-size: 13px; color: rgba(255,255,255,0.65); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ud-time-block { text-align: right; position: relative; z-index: 1; flex-shrink: 0; }
  .ud-time { font-family: 'JetBrains Mono', monospace; font-size: 26px; font-weight: 700; color: #fff; line-height: 1; }
  .ud-date { font-size: 12px; color: rgba(255,255,255,0.6); margin-top: 4px; font-weight: 600; }

  /* GRID */
  .ud-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 20px;
  }
  .ud-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 20px;
    align-items: start;
  }

  /* CARD */
  .ud-card {
    background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 20px;
    box-shadow: 0 2px 12px rgba(26,127,224,0.06);
    animation: udFadeUp 0.5s ease both;
  }
  .ud-card-title {
    font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 900; color: var(--text);
    margin-bottom: 16px; display: flex; align-items: center; gap: 8px;
  }

  /* STAT CARDS */
  .ud-stat {
    border-radius: var(--radius); padding: 18px 20px;
    display: flex; align-items: center; gap: 14px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.08);
    animation: udFadeUp 0.5s ease both;
    min-width: 0;
  }
  .ud-stat-blue { background: linear-gradient(135deg, #1a7fe0, #1565c0); }
  .ud-stat-green { background: linear-gradient(135deg, #5cb85c, #43a047); }
  .ud-stat-amber { background: linear-gradient(135deg, #f59e0b, #d97706); }
  .ud-stat-icon { font-size: 28px; flex-shrink: 0; }
  .ud-stat-label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.8); margin-bottom: 3px; white-space: nowrap; }
  .ud-stat-val { font-family: 'Nunito', sans-serif; font-size: 26px; font-weight: 900; color: #fff; line-height: 1; }

  /* AVAILABILITY */
  .ud-avail-row { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .ud-avail-label { font-size: 13px; font-weight: 700; color: var(--text); width: 36px; flex-shrink: 0; }
  .ud-avail-track { flex: 1; height: 10px; background: var(--bg3); border-radius: 20px; overflow: hidden; min-width: 0; }
  .ud-avail-fill { height: 100%; border-radius: 20px; transition: width 0.6s ease; }
  .ud-avail-count { font-size: 12px; font-weight: 700; color: var(--text2); width: 80px; text-align: right; font-family: 'JetBrains Mono', monospace; flex-shrink: 0; }

  /* PARK SECTION */
  .ud-park-card {
    background: linear-gradient(135deg, #1b2d4f 0%, #1a4a80 100%);
    border-radius: var(--radius); padding: 24px;
    box-shadow: 0 6px 24px rgba(26,127,224,0.2);
    position: relative; overflow: hidden;
  }
  .ud-park-card::before {
    content:''; position:absolute; inset:0;
    background: radial-gradient(circle at 70% 30%, rgba(26,127,224,0.2) 0%, transparent 60%);
    pointer-events: none;
  }
  .ud-park-card-inner { position: relative; z-index: 1; }
  .ud-park-title { font-family: 'Nunito', sans-serif; font-size: 18px; font-weight: 900; color: #fff; margin-bottom: 4px; }
  .ud-park-sub { font-size: 12px; color: rgba(255,255,255,0.6); margin-bottom: 18px; }
  .ud-park-type-row { display: flex; gap: 10px; margin-bottom: 14px; }
  .ud-park-type-btn {
    flex: 1; padding: 12px; border-radius: 11px; border: 2px solid rgba(255,255,255,0.2);
    background: rgba(255,255,255,0.08); color: #fff;
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800;
    cursor: pointer; transition: all 0.2s; display: flex; flex-direction: column; align-items: center; gap: 3px;
  }
  .ud-park-type-btn.selected { background: rgba(26,127,224,0.5); border-color: #1a7fe0; box-shadow: 0 4px 14px rgba(26,127,224,0.4); }
  .ud-park-type-btn:hover:not(.selected) { background: rgba(255,255,255,0.14); border-color: rgba(255,255,255,0.35); }
  .ud-park-type-spots { font-size: 10px; opacity: 0.7; font-weight: 600; }
  .ud-park-select {
    width: 100%; background: rgba(255,255,255,0.1); border: 1.5px solid rgba(255,255,255,0.25);
    border-radius: 10px; padding: 11px 14px; font-size: 13px; color: #fff;
    font-family: 'Poppins', sans-serif; outline: none; margin-bottom: 10px;
    appearance: none; transition: border-color 0.2s;
  }
  .ud-park-select option { background: #1b2d4f; color: #fff; }
  .ud-park-select:focus { border-color: #1a7fe0; }

  /* ← NEW: vehicle plate input */
  .ud-park-input {
    width: 100%; background: rgba(255,255,255,0.1); border: 1.5px solid rgba(255,255,255,0.25);
    border-radius: 10px; padding: 11px 14px; font-size: 13px; color: #fff;
    font-family: 'Poppins', sans-serif; outline: none; margin-bottom: 12px;
    transition: border-color 0.2s;
  }
  .ud-park-input::placeholder { color: rgba(255,255,255,0.45); }
  .ud-park-input:focus { border-color: #1a7fe0; }

  .ud-btn-park {
    width: 100%; padding: 13px; background: linear-gradient(135deg, #5cb85c, #43a047);
    color: #fff; border: none; border-radius: 11px;
    font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 900;
    cursor: pointer; box-shadow: 0 5px 16px rgba(92,184,92,0.4);
    transition: transform 0.15s, box-shadow 0.15s; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .ud-btn-park:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(92,184,92,0.5); }
  .ud-btn-park:disabled { opacity: 0.5; cursor: not-allowed; }

  /* SESSION */
  .ud-session {
    background: linear-gradient(135deg, #e8f3fd 0%, #dff0fb 100%);
    border-radius: var(--radius); padding: 20px; border: 1px solid #c5dff5;
  }
  .ud-session-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .ud-session-title { font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 900; color: var(--text); }
  .ud-live-badge {
    display: flex; align-items: center; gap: 6px;
    background: #5cb85c; color: #fff; border-radius: 20px; padding: 4px 12px;
    font-family: 'Nunito', sans-serif; font-size: 11px; font-weight: 800;
  }
  .ud-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #fff; animation: udPulse 1.5s infinite; }
  @keyframes udPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.3)} }
  .ud-session-slot { font-family: 'JetBrains Mono', monospace; font-size: 36px; font-weight: 700; color: var(--blue); text-align: center; margin-bottom: 4px; }
  .ud-session-type { text-align: center; font-size: 12px; color: var(--text2); font-weight: 600; margin-bottom: 16px; }
  .ud-session-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
  .ud-session-info { background: #fff; border-radius: 10px; padding: 12px; border: 1px solid var(--border); text-align: center; }
  .ud-session-info-label { font-size: 10px; color: var(--text3); font-weight: 600; margin-bottom: 4px; }
  .ud-session-info-val { font-family: 'Nunito', sans-serif; font-size: 16px; font-weight: 900; color: var(--text); }
  .ud-amount-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; gap: 8px; }
  .ud-amount-label { font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800; color: var(--text); }
  .ud-amount-sub { font-size: 11px; color: var(--text2); margin-top: 2px; }
  .ud-amount-val { font-family: 'JetBrains Mono', monospace; font-size: 30px; font-weight: 700; color: var(--orange); flex-shrink: 0; }
  .ud-btn-pay {
    width: 100%; padding: 13px; background: linear-gradient(135deg, #1a7fe0, #1565c0);
    color: #fff; border: none; border-radius: 11px;
    font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 800;
    cursor: pointer; box-shadow: 0 5px 16px rgba(26,127,224,0.35); transition: all 0.15s; margin-bottom: 10px;
  }
  .ud-btn-pay:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(26,127,224,0.4); }
  .ud-btn-exit {
    width: 100%; padding: 11px; background: transparent; color: var(--red);
    border: 1.5px solid var(--red); border-radius: 11px;
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800; cursor: pointer; transition: all 0.2s;
  }
  .ud-btn-exit:hover { background: #fdecea; }

  /* VEHICLE TABS */
  .ud-vtabs { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; }
  .ud-vtab {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 12px 24px; border-radius: var(--radius-sm); border: 1.5px solid var(--border);
    background: #fff; font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800;
    color: var(--text2); cursor: pointer; transition: all 0.2s;
  }
  .ud-vtab.active { border-color: var(--blue); color: var(--blue); background: var(--blue-dim); }
  .ud-vtab:hover:not(.active) { border-color: #b0c8e8; }
  .ud-parked-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); animation: udPulse 2s infinite; flex-shrink: 0; }

  /* HISTORY */
  .ud-history-item {
    display: flex; align-items: center; gap: 12px;
    padding: 12px 0; border-bottom: 1px solid var(--border);
  }
  .ud-history-item:last-child { border-bottom: none; }
  .ud-history-icon { width: 38px; height: 38px; border-radius: 10px; background: var(--blue-dim); display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
  .ud-history-info { flex: 1; min-width: 0; }
  .ud-history-slot { font-family: 'JetBrains Mono', monospace; font-size: 14px; font-weight: 700; color: var(--text); }
  .ud-history-meta { font-size: 11px; color: var(--text3); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ud-history-right { text-align: right; flex-shrink: 0; }
  .ud-history-amt { font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 800; color: var(--text); }
  .ud-paid-badge { background: #dcfce7; color: #16a34a; border-radius: 6px; padding: 2px 8px; font-size: 11px; font-weight: 700; font-family: 'Nunito', sans-serif; margin-top: 3px; display: inline-block; }

  .ud-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 30px 16px; color: var(--text3); font-size: 13px; font-weight: 600; }
  .ud-empty-icon { font-size: 32px; opacity: 0.4; }

  /* DONUT */
  .ud-donut-wrap { position: relative; width: 100px; height: 100px; flex-shrink: 0; margin: 0 auto 12px; }
  .ud-donut-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
  .ud-donut-text { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .ud-donut-time { font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 900; color: var(--text); }
  .ud-donut-lbl { font-size: 10px; color: var(--text3); font-weight: 600; }

  /* TOAST */
  .ud-toast {
    position: fixed; top: 74px; left: 50%; transform: translateX(-50%);
    background: #1e2a3a; color: #fff; padding: 10px 24px; border-radius: 10px;
    font-size: 13px; font-weight: 600; z-index: 9999; white-space: nowrap;
    box-shadow: 0 8px 24px rgba(0,0,0,0.2); animation: udToastIn 0.3s ease;
  }
  @keyframes udToastIn { from{opacity:0;transform:translateX(-50%) translateY(-8px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  @keyframes udFadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }

  /* RIGHT COLUMN STACK */
  .ud-right-col { display: flex; flex-direction: column; gap: 16px; }

  @media (max-width: 1024px) {
    .ud-grid-3 { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 768px) {
    .ud-grid-3 { grid-template-columns: 1fr; }
    .ud-grid-2 { grid-template-columns: 1fr; }
    .ud-content { padding: 16px; }
    .ud-topbar { padding: 0 16px; }
    .ud-greeting { flex-direction: column; gap: 12px; align-items: flex-start; }
    .ud-time-block { text-align: left; }
  }
`;

const CAR_SLOTS  = Array.from({length:120}, (_,i) => `C${String(i+1).padStart(3,"0")}`);
const BIKE_SLOTS = Array.from({length:200}, (_,i) => `B${String(i+1).padStart(3,"0")}`);

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
function fmtTime(d) { return d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",hour12:true}); }
function fmtDate(d) { return d.toLocaleDateString("en-IN",{weekday:"long",month:"long",day:"numeric"}); }
function fmtDuration(ms) {
  const m = Math.floor(ms/60000), h = Math.floor(m/60);
  return h > 0 ? `${h}h ${m%60}m` : `${m}m`;
}
function calcAmount(ms, type) {
  return Math.max(type==="car"?20:10, Math.round((ms/3600000)*(type==="car"?40:15)));
}

function LogoSVG() {
  return (
    <svg className="ud-topbar-logo-svg" viewBox="0 0 80 80" fill="none">
      <path d="M40 4C26.7 4 16 14.7 16 28c0 18 24 48 24 48s24-30 24-48C64 14.7 53.3 4 40 4z" fill="url(#udPin)"/>
      <g transform="translate(22,18)">
        <rect x="2" y="8" width="32" height="14" rx="4" fill="white" opacity=".95"/>
        <path d="M6 8L10 3L26 3L30 8" fill="white" opacity=".95"/>
        <circle cx="9" cy="22" r="3.5" fill="#1565c0"/><circle cx="9" cy="22" r="1.5" fill="white"/>
        <circle cx="27" cy="22" r="3.5" fill="#1565c0"/><circle cx="27" cy="22" r="1.5" fill="white"/>
        <rect x="11" y="4" width="6" height="5" rx="1.5" fill="#a8d4f5" opacity=".9"/>
        <rect x="19" y="4" width="6" height="5" rx="1.5" fill="#a8d4f5" opacity=".9"/>
      </g>
      <path d="M54 10 C58 14 58 20 54 24" stroke="#5cb85c" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <path d="M57 7 C63 13 63 23 57 29" stroke="#5cb85c" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".6"/>
      <circle cx="52" cy="22" r="2.5" fill="#5cb85c"/>
      <defs>
        <linearGradient id="udPin" x1="16" y1="4" x2="64" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5cb85c"/><stop offset="50%" stopColor="#1a7fe0"/><stop offset="100%" stopColor="#1565c0"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function DonutTimer({ ms, type }) {
  const r = 38, circ = 2*Math.PI*r;
  const pct = Math.min(ms/7200000, 1);
  const offset = circ*(1-pct);
  const color = type==="car" ? "#1a7fe0" : "#5cb85c";
  return (
    <div className="ud-donut-wrap">
      <svg className="ud-donut-svg" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#e8f0f8" strokeWidth="8"/>
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{transition:"stroke-dashoffset 1s ease"}}/>
      </svg>
      <div className="ud-donut-text">
        <div className="ud-donut-time">{fmtDuration(ms)}</div>
        <div className="ud-donut-lbl">elapsed</div>
      </div>
    </div>
  );
}

export default function UserDashboard({ username="User", onLogout, onPayNow }) {
  const [now, setNow] = useState(new Date());
  const [activeTab, setActiveTab] = useState("car");
  const [toast, setToast] = useState(null);
  const [sessions, setSessions] = useState({car:null, bike:null});
  const [history, setHistory] = useState([]);
  const [parkType, setParkType] = useState("car");
  const [parkSlot, setParkSlot] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState(""); // ← FIX: was missing

  useEffect(() => { const t = setInterval(()=>setNow(new Date()),1000); return()=>clearInterval(t); },[]);

  const showToast = msg => { setToast(msg); setTimeout(()=>setToast(null),2500); };

  const usedSlots = Object.values(sessions).filter(Boolean).map(s=>s.slotId);
  const availCar  = CAR_SLOTS.filter(s=>!usedSlots.includes(s));
  const availBike = BIKE_SLOTS.filter(s=>!usedSlots.includes(s));

  const activeSession = sessions[activeTab];
  const elapsedMs = activeSession ? now - activeSession.startTime : 0;
  const liveAmount = activeSession ? calcAmount(elapsedMs, activeSession.type) : 0;

  const handlePark = async () => {
    if (!parkSlot || !vehiclePlate.trim()) return showToast("Please select a slot and enter plate");
    // Simulate booking (replace with real API call)
    setSessions(s => ({
      ...s,
      [parkType]: {
        slotId: parkSlot,
        type: parkType,
        startTime: new Date(),
        vehiclePlate: vehiclePlate.trim().toUpperCase(),
      }
    }));
    setActiveTab(parkType);
    setParkSlot("");
    setVehiclePlate("");
    showToast(`Parked at ${parkSlot} ✓`);
  };

  const handlePay = () => {
    if (!activeSession) return;
    setSessions(s=>({...s,[activeTab]:{...s[activeTab],paid:true}}));
    showToast("Payment successful ✓");
  };

  const handleExit = () => {
    if (!activeSession) return;
    const amt = calcAmount(now-activeSession.startTime, activeSession.type);
    setHistory(h=>[{
      id: Date.now(),
      slotId: activeSession.slotId,
      type: activeSession.type,
      startTime: activeSession.startTime,
      endTime: new Date(),
      amount: amt,
      paid: !!activeSession.paid
    },...h]);
    setSessions(s=>({...s,[activeTab]:null}));
    showToast(`Exited ${activeSession.slotId}`);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="ud-app">
        {toast && <div className="ud-toast">{toast}</div>}

        {/* TOPBAR */}
        <div className="ud-topbar">
          <div className="ud-topbar-logo">
            <LogoSVG />
            <div className="ud-topbar-logo-text">
              <span className="ud-logo-my">My</span><span className="ud-logo-vehicle">vehicle</span>
            </div>
          </div>
          <div className="ud-topbar-right">
            <div className="ud-user-pill" onClick={onLogout} title="Tap to logout">
              <div className="ud-user-dot">👤</div>
              <span className="ud-username">{username}</span>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="ud-content">

          {/* GREETING */}
          <div className="ud-greeting">
            <div className="ud-greeting-text">
              <div className="ud-greeting-name">{greet()}, <span>{username}!</span></div>
              <div className="ud-greeting-sub">
                {activeSession ? `Currently parked at ${activeSession.slotId}` : "No active parking session"}
              </div>
            </div>
            <div className="ud-time-block">
              <div className="ud-time">{fmtTime(now)}</div>
              <div className="ud-date">{fmtDate(now)}</div>
            </div>
          </div>

          {/* STAT CARDS */}
          <div className="ud-grid-3">
            <div className="ud-stat ud-stat-blue">
              <div className="ud-stat-icon">🚗</div>
              <div>
                <div className="ud-stat-label">Car Spots Free</div>
                <div className="ud-stat-val">{availCar.length}<span style={{fontSize:14,opacity:0.7}}>/120</span></div>
              </div>
            </div>
            <div className="ud-stat ud-stat-green">
              <div className="ud-stat-icon">🏍</div>
              <div>
                <div className="ud-stat-label">Bike Spots Free</div>
                <div className="ud-stat-val">{availBike.length}<span style={{fontSize:14,opacity:0.7}}>/200</span></div>
              </div>
            </div>
            <div className="ud-stat ud-stat-amber">
              <div className="ud-stat-icon">💰</div>
              <div>
                <div className="ud-stat-label">Active Sessions</div>
                <div className="ud-stat-val">{Object.values(sessions).filter(Boolean).length}</div>
              </div>
            </div>
          </div>

          {/* VEHICLE TABS */}
          <div className="ud-vtabs">
            {[
              {id:"car",  label:"Car",  emoji:"🚗", parked:!!sessions.car},
              {id:"bike", label:"Bike", emoji:"🏍", parked:!!sessions.bike}
            ].map(t=>(
              <button
                key={t.id}
                className={`ud-vtab${activeTab===t.id?" active":""}`}
                onClick={()=>setActiveTab(t.id)}
              >
                {t.emoji} {t.label}
                {t.parked && <span className="ud-parked-dot"/>}
              </button>
            ))}
          </div>

          {/* MAIN TWO-COLUMN LAYOUT */}
          <div className="ud-grid-2">

            {/* LEFT: Park form OR active session */}
            <div>
              {!activeSession ? (
                <div className="ud-park-card">
                  <div className="ud-park-card-inner">
                    <div style={{fontSize:40,marginBottom:10,textAlign:"center"}}></div>
                    <div className="ud-park-title">Park Here</div>
                    <div className="ud-park-sub">Select vehicle type, slot, and enter your plate number</div>

                    {/* Vehicle type selector */}
                    <div className="ud-park-type-row">
                      {[
                        {id:"car",  emoji:"🚗", label:"Car",  spots:availCar.length},
                        {id:"bike", emoji:"🏍", label:"Bike", spots:availBike.length}
                      ].map(t=>(
                        <button
                          key={t.id}
                          className={`ud-park-type-btn${parkType===t.id?" selected":""}`}
                          onClick={()=>{setParkType(t.id);setParkSlot("");}}
                        >
                          <span style={{fontSize:22}}>{t.emoji}</span>
                          {t.label}
                          <span className="ud-park-type-spots">{t.spots} available</span>
                        </button>
                      ))}
                    </div>

                    {/* Slot dropdown */}
                    <select
                      className="ud-park-select"
                      value={parkSlot}
                      onChange={e=>setParkSlot(e.target.value)}
                    >
                      <option value="">— Select a slot —</option>
                      {(parkType==="car"?availCar:availBike).map(s=>(
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>

                    {/* Vehicle plate input — was missing before */}
                    <input
                      className="ud-park-input"
                      type="text"
                      placeholder="Vehicle plate e.g. MH12AB1234"
                      value={vehiclePlate}
                      onChange={e=>setVehiclePlate(e.target.value)}
                      maxLength={12}
                    />

                    <button
                      className="ud-btn-park"
                      onClick={handlePark}
                      disabled={!parkSlot || !vehiclePlate.trim()}
                    >
                      🚦 Park Now
                    </button>

                    <div style={{marginTop:10,fontSize:11,color:"rgba(255,255,255,0.45)",textAlign:"center"}}>
                      ₹40/hr cars · ₹15/hr bikes · Min charge applies
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ud-session">
                  <div className="ud-session-header">
                    <div className="ud-session-title">Active Session</div>
                    <div className="ud-live-badge"><div className="ud-live-dot"/>LIVE</div>
                  </div>
                  <div className="ud-session-slot">{activeSession.slotId}</div>
                  <div className="ud-session-type">
                    {activeSession.type==="car"?"🚗 Car Parking":"🏍 Bike Parking"}
                    {activeSession.vehiclePlate && (
                      <span style={{marginLeft:8,fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:"var(--blue)"}}>
                        · {activeSession.vehiclePlate}
                      </span>
                    )}
                  </div>
                  <DonutTimer ms={elapsedMs} type={activeSession.type}/>
                  <div className="ud-session-grid">
                    <div className="ud-session-info">
                      <div className="ud-session-info-label">Entry Time</div>
                      <div className="ud-session-info-val">{fmtTime(activeSession.startTime)}</div>
                    </div>
                    <div className="ud-session-info">
                      <div className="ud-session-info-label">Duration</div>
                      <div className="ud-session-info-val">{fmtDuration(elapsedMs)}</div>
                    </div>
                  </div>
                  <div className="ud-amount-row">
                    <div>
                      <div className="ud-amount-label">💰 Amount Due</div>
                      <div className="ud-amount-sub">{activeSession.paid?"✅ Paid":"Pay before exit"}</div>
                    </div>
                    <div className="ud-amount-val">₹{liveAmount}</div>
                  </div>
                  {!activeSession.paid
                    ? <button className="ud-btn-pay" onClick={handlePay}>Pay Now</button>
                    : <div style={{textAlign:"center",color:"#16a34a",fontWeight:800,fontFamily:"'Nunito',sans-serif",fontSize:14,marginBottom:10}}>
                        ✅ Paid — You may exit
                      </div>
                  }
                  <button className="ud-btn-exit" onClick={handleExit}>Exit Parking</button>
                </div>
              )}
            </div>

            {/* RIGHT: Availability + History stacked */}
            <div className="ud-right-col">
              <div className="ud-card">
                <div className="ud-card-title">📊 Space Availability</div>
                <div className="ud-avail-row">
                  <span className="ud-avail-label">🚗</span>
                  <div className="ud-avail-track">
                    <div className="ud-avail-fill" style={{
                      width:`${(availCar.length/120)*100}%`,
                      background:"linear-gradient(90deg,#1a7fe0,#1565c0)"
                    }}/>
                  </div>
                  <span className="ud-avail-count">{availCar.length}/120</span>
                </div>
                <div className="ud-avail-row" style={{marginBottom:0}}>
                  <span className="ud-avail-label">🏍</span>
                  <div className="ud-avail-track">
                    <div className="ud-avail-fill" style={{
                      width:`${(availBike.length/200)*100}%`,
                      background:"linear-gradient(90deg,#5cb85c,#43a047)"
                    }}/>
                  </div>
                  <span className="ud-avail-count">{availBike.length}/200</span>
                </div>
              </div>

              <div className="ud-card" style={{flex:1}}>
                <div className="ud-card-title">🕘 Parking History</div>
                {history.length===0
                  ? <div className="ud-empty">
                      <span className="ud-empty-icon">📋</span>
                      No history yet
                    </div>
                  : history.map(h=>(
                    <div className="ud-history-item" key={h.id}>
                      <div className="ud-history-icon">{h.type==="car"?"🚗":"🏍"}</div>
                      <div className="ud-history-info">
                        <div className="ud-history-slot">{h.slotId}</div>
                        <div className="ud-history-meta">
                          {fmtTime(h.startTime)} → {fmtTime(h.endTime)} · {fmtDuration(h.endTime-h.startTime)}
                        </div>
                      </div>
                      <div className="ud-history-right">
                        <div className="ud-history-amt">₹{h.amount}</div>
                        {h.paid
                          ? <div className="ud-paid-badge">Paid</div>
                          : <button
                              onClick={()=>onPayNow && onPayNow({
                                _id: h.id,
                                vehiclePlate: h.slotId,
                                vehicleType: h.type,
                                checkIn: h.startTime,
                                checkOut: h.endTime,
                                duration: h.endTime - h.startTime,
                                fee: h.amount,
                                ratePerHour: h.type==="car"?40:15,
                                status: "completed",
                                paymentStatus: "unpaid",
                              })}
                              style={{
                                marginTop:4, padding:"3px 10px", borderRadius:6, border:"none",
                                background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
                                color:"#fff", fontSize:11, fontWeight:700, cursor:"pointer",
                              }}
                            >
                              💳 Pay
                            </button>
                        }
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
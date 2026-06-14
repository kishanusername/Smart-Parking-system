import { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Poppins:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { margin: 0; padding: 0; }

  .ci-root {
    font-family: 'Poppins', sans-serif;
    min-height: 100vh;
    display: flex;
    background: linear-gradient(135deg, #c9ddf5 0%, #e4eef8 60%, #c3d9f2 100%);
    color: #1e2a3a;
  }

  /* LEFT PANEL */
  .ci-left {
    flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 60px 48px; position: relative; overflow: hidden;
  }
  .ci-blob { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.5; }
  .ci-blob-1 { width: 300px; height: 300px; background: #a8d4f5; top: -80px; left: -60px; }
  .ci-blob-2 { width: 200px; height: 200px; background: #b8e6b0; bottom: 100px; right: -40px; opacity: 0.35; }
  .ci-blob-3 { width: 200px; height: 200px; background: #fce8a0; top: 200px; left: 60px; opacity: 0.25; }

  .ci-brand {
    position: relative; z-index: 2;
    display: flex; flex-direction: column; align-items: center; margin-bottom: 40px;
    animation: ciFadeDown 0.7s ease both;
  }
  .ci-logo-svg { width: 80px; height: 80px; margin-bottom: 12px; filter: drop-shadow(0 8px 24px rgba(26,127,224,0.3)); animation: ciFloat 3.5s ease-in-out infinite; }
  @keyframes ciFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  .ci-logo-text { font-family: 'Nunito', sans-serif; font-size: 34px; font-weight: 900; letter-spacing: -1px; }
  .ci-logo-my { color: #5cb85c; }
  .ci-logo-vehicle { color: #1a7fe0; }
  .ci-tagline { font-size: 13px; color: #6b7a90; font-weight: 600; margin-top: 6px; text-align: center; }

  .ci-perks { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 16px; width: 100%; max-width: 360px; }
  .ci-perk {
    display: flex; align-items: center; gap: 14px;
    background: rgba(255,255,255,0.7); border-radius: 14px;
    padding: 14px 18px; border: 1px solid rgba(255,255,255,0.9);
    box-shadow: 0 2px 12px rgba(26,127,224,0.07);
    animation: ciFadeUp 0.7s ease both;
  }
  .ci-perk:nth-child(2) { animation-delay: 0.1s; }
  .ci-perk:nth-child(3) { animation-delay: 0.2s; }
  .ci-perk-icon { font-size: 26px; flex-shrink: 0; }
  .ci-perk-title { font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800; color: #1e2a3a; }
  .ci-perk-sub { font-size: 12px; color: #6b7a90; margin-top: 2px; }

  /* RIGHT PANEL */
  .ci-right {
    width: 500px; min-height: 100vh; background: #fff;
    display: flex; flex-direction: column; justify-content: center;
    padding: 48px 48px; overflow-y: auto;
    box-shadow: -8px 0 40px rgba(26,127,224,0.08);
    animation: ciSlideLeft 0.6s ease both;
  }
  @keyframes ciSlideLeft { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }

  .ci-title { font-family: 'Nunito', sans-serif; font-size: 26px; font-weight: 900; color: #1e2a3a; margin-bottom: 4px; }
  .ci-sub { font-size: 13px; color: #6b7a90; margin-bottom: 28px; font-weight: 500; }

  .ci-label { font-size: 11px; font-weight: 700; color: #1e2a3a; margin-bottom: 5px; display: block; letter-spacing: 0.05em; text-transform: uppercase; }
  .ci-input-wrap { position: relative; margin-bottom: 14px; }
  .ci-input-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); width: 17px; height: 17px; color: #94a3b8; pointer-events: none; }
  .ci-input {
    width: 100%; background: #f0f5fb; border: 1.5px solid #e8f0f8;
    border-radius: 11px; padding: 12px 13px 12px 40px;
    font-family: 'Poppins', sans-serif; font-size: 13px; color: #1e2a3a; outline: none; transition: all 0.2s;
  }
  .ci-input::placeholder { color: #94a3b8; }
  .ci-input:focus { border-color: #1a7fe0; background: #fff; box-shadow: 0 0 0 3px rgba(26,127,224,0.1); }

  .ci-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .ci-eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #94a3b8; display: flex; align-items: center; transition: color 0.2s; }
  .ci-eye-btn:hover { color: #1a7fe0; }

  .ci-terms { display: flex; align-items: flex-start; gap: 10px; margin: 16px 0 20px; cursor: pointer; }
  .ci-checkbox { width: 18px; height: 18px; border-radius: 5px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; margin-top: 1px; }
  .ci-checkbox-checked { background: #1a7fe0; border: none; }
  .ci-checkbox-unchecked { background: transparent; border: 2px solid #d4e4f5; }
  .ci-terms-text { font-size: 12px; color: #6b7a90; line-height: 1.5; }
  .ci-link { color: #1a7fe0; font-weight: 600; text-decoration: none; }

  .ci-btn-create {
    width: 100%; padding: 14px;
    background: linear-gradient(135deg, #1a7fe0, #1565c0);
    color: #fff; border: none; border-radius: 12px;
    font-family: 'Nunito', sans-serif; font-size: 16px; font-weight: 800;
    cursor: pointer; box-shadow: 0 6px 20px rgba(26,127,224,0.35);
    transition: transform 0.18s, box-shadow 0.18s; position: relative; overflow: hidden;
  }
  .ci-btn-create::before { content:''; position:absolute; inset:0; background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%); }
  .ci-btn-create:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(26,127,224,0.45); }

  .ci-footer { text-align: center; font-size: 13px; color: #6b7a90; margin-top: 18px; font-weight: 500; }
  .ci-footer-btn { color: #1a7fe0; font-weight: 700; background: none; border: none; cursor: pointer; font-family: 'Poppins', sans-serif; font-size: 13px; }

  @keyframes ciFadeDown { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes ciFadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }

  @media (max-width: 960px) {
    .ci-left { display: none; }
    .ci-right { width: 100%; padding: 40px 28px; box-shadow: none; min-height: 100vh; }
  }
  @media (max-width: 480px) {
    .ci-right { padding: 32px 20px; }
    .ci-row { grid-template-columns: 1fr; }
  }
`;

function LogoIcon() {
  return (
    <svg className="ci-logo-svg" viewBox="0 0 80 80" fill="none">
      <path d="M40 4C26.7 4 16 14.7 16 28c0 18 24 48 24 48s24-30 24-48C64 14.7 53.3 4 40 4z" fill="url(#ciPin)"/>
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
        <linearGradient id="ciPin" x1="16" y1="4" x2="64" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5cb85c"/>
          <stop offset="50%" stopColor="#1a7fe0"/>
          <stop offset="100%" stopColor="#1565c0"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function CreateId({ onNavigateToLogin, onRegister }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({ name:"", nickname:"", email:"", phone:"", password:"", confirm:"" });

  const eyeOpen = <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>;
  const eyeClosed = <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.515a4 4 0 00-5.478-5.48z" clipRule="evenodd"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/></svg>;

  const userIcon = <svg className="ci-input-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>;
  const emailIcon = <svg className="ci-input-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>;
  const phoneIcon = <svg className="ci-input-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>;
  const lockIcon = <svg className="ci-input-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>;

  return (
    <>
      <style>{styles}</style>
      <div className="ci-root">
        {/* LEFT */}
        <div className="ci-left">
          <div className="ci-blob ci-blob-1"/>
          <div className="ci-blob ci-blob-2"/>
          <div className="ci-blob ci-blob-3"/>
          <div className="ci-brand">
            <LogoIcon />
            <div className="ci-logo-text">
              <span className="ci-logo-my">My</span><span className="ci-logo-vehicle">vehicle</span>
            </div>
            <div className="ci-tagline">Join thousands of smart parkers</div>
          </div>
          <div className="ci-perks">
            {[
              { icon:"🅿️", title:"Find parking instantly", sub:"Real-time availability across all zones" },
              { icon:"💰", title:"Pay seamlessly", sub:"Quick checkout, transparent pricing" },
              { icon:"📊", title:"Track your history", sub:"Full session logs and receipts" },
            ].map(p => (
              <div className="ci-perk" key={p.title}>
                <div className="ci-perk-icon">{p.icon}</div>
                <div>
                  <div className="ci-perk-title">{p.title}</div>
                  <div className="ci-perk-sub">{p.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div className="ci-right">
          <div className="ci-title">Create Account ✨</div>
          <div className="ci-sub">Fill in your details to get started</div>

          <div className="ci-row">
            <div>
              <label className="ci-label">Full Name</label>
              <div className="ci-input-wrap">
                {userIcon}
                <input type="text" className="ci-input" placeholder="e.g. Rahul Sharma" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
              </div>
            </div>
            <div>
              <label className="ci-label">Nickname</label>
              <div className="ci-input-wrap">
                {userIcon}
                <input type="text" className="ci-input" placeholder="e.g. rahul99" value={form.nickname} onChange={e=>setForm({...form,nickname:e.target.value})}/>
              </div>
            </div>
          </div>

          <label className="ci-label">Email Address</label>
          <div className="ci-input-wrap">
            {emailIcon}
            <input type="email" className="ci-input" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          </div>

          <label className="ci-label">Phone Number</label>
          <div className="ci-input-wrap">
            {phoneIcon}
            <input type="tel" className="ci-input" placeholder="+91 98765 43210" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          </div>

          <div className="ci-row">
            <div>
              <label className="ci-label">Password</label>
              <div className="ci-input-wrap">
                {lockIcon}
                <input type={showPassword ? "text" : "password"} className="ci-input" placeholder="Create password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
                <button type="button" className="ci-eye-btn" onClick={() => setShowPassword(v=>!v)}>{showPassword ? eyeClosed : eyeOpen}</button>
              </div>
            </div>
            <div>
              <label className="ci-label">Confirm Password</label>
              <div className="ci-input-wrap">
                {lockIcon}
                <input type={showConfirm ? "text" : "password"} className="ci-input" placeholder="Confirm password" value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/>
                <button type="button" className="ci-eye-btn" onClick={() => setShowConfirm(v=>!v)}>{showConfirm ? eyeClosed : eyeOpen}</button>
              </div>
            </div>
          </div>

          <div className="ci-terms" onClick={() => setAgreed(v=>!v)}>
            <div className={`ci-checkbox ${agreed ? "ci-checkbox-checked" : "ci-checkbox-unchecked"}`}>
              {agreed && <svg viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="12" height="12"><polyline points="2,6 5,9 10,3"/></svg>}
            </div>
            <span className="ci-terms-text">
              I agree to the <a href="#" className="ci-link">Terms of Service</a> and <a href="#" className="ci-link">Privacy Policy</a>
            </span>
          </div>

          <button className="ci-btn-create" type="button" onClick={() => onRegister && onRegister(form.nickname || form.name || "User")}>
            Create Account
          </button>

          <div className="ci-footer">
            Already have an account?{" "}
            <button className="ci-footer-btn" onClick={onNavigateToLogin}>Sign In</button>
          </div>
        </div>
      </div>
    </>
  );
}
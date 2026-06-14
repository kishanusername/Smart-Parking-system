import { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Poppins:wght@400;500;600&family=JetBrains+Mono:wght@400;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body { margin: 0; padding: 0; }

  .lp-root {
    font-family: 'Poppins', sans-serif;
    min-height: 100vh;
    display: flex;
    background: linear-gradient(135deg, #c9ddf5 0%, #e4eef8 60%, #c3d9f2 100%);
    color: #1e2a3a;
  }

  /* LEFT PANEL */
  .lp-left {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 48px;
    position: relative;
    overflow: hidden;
  }

  .lp-left-bg {
    position: absolute; inset: 0; pointer-events: none;
  }
  .lp-blob {
    position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.5;
  }
  .lp-blob-1 { width: 300px; height: 300px; background: #a8d4f5; top: -80px; right: -60px; }
  .lp-blob-2 { width: 200px; height: 200px; background: #b8e6b0; bottom: 100px; left: -60px; opacity: 0.35; }
  .lp-blob-3 { width: 250px; height: 250px; background: #fce8a0; bottom: -80px; right: 80px; opacity: 0.3; }

  .lp-brand {
    position: relative; z-index: 2;
    display: flex; flex-direction: column; align-items: center;
    margin-bottom: 48px;
    animation: lpFadeDown 0.7s ease both;
  }
  .lp-logo-svg {
    width: 90px; height: 90px; margin-bottom: 14px;
    filter: drop-shadow(0 8px 24px rgba(26,127,224,0.3));
    animation: lpFloat 3.5s ease-in-out infinite;
  }
  @keyframes lpFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  .lp-logo-text {
    font-family: 'Nunito', sans-serif; font-size: 38px; font-weight: 900; letter-spacing: -1px;
  }
  .lp-logo-my { color: #5cb85c; }
  .lp-logo-vehicle { color: #1a7fe0; }
  .lp-tagline {
    font-size: 14px; color: #6b7a90; font-weight: 600; margin-top: 6px; text-align: center;
  }

  .lp-illustration { position: relative; z-index: 2; width: 100%; max-width: 420px; animation: lpFadeUp 0.7s 0.3s ease both; }

  /* RIGHT PANEL */
  .lp-right {
    width: 460px; min-height: 100vh;
    background: #fff;
    display: flex; flex-direction: column; justify-content: center;
    padding: 60px 48px;
    box-shadow: -8px 0 40px rgba(26,127,224,0.08);
    animation: lpSlideLeft 0.6s ease both;
  }
  @keyframes lpSlideLeft { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }

  .lp-welcome {
    font-family: 'Nunito', sans-serif; font-size: 28px; font-weight: 900; color: #1e2a3a; margin-bottom: 6px;
  }
  .lp-welcome-sub { font-size: 14px; color: #6b7a90; margin-bottom: 36px; font-weight: 500; }

  .lp-label {
    font-size: 12px; font-weight: 700; color: #1e2a3a; margin-bottom: 6px; display: block; letter-spacing: 0.04em; text-transform: uppercase;
  }
  .lp-input-wrap { position: relative; margin-bottom: 18px; }
  .lp-input-icon {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    width: 18px; height: 18px; color: #94a3b8; pointer-events: none;
  }
  .lp-input {
    width: 100%; background: #f0f5fb; border: 1.5px solid #e8f0f8;
    border-radius: 12px; padding: 13px 14px 13px 42px;
    font-family: 'Poppins', sans-serif; font-size: 14px; color: #1e2a3a;
    outline: none; transition: all 0.2s;
  }
  .lp-input::placeholder { color: #94a3b8; }
  .lp-input:focus { border-color: #1a7fe0; background: #fff; box-shadow: 0 0 0 3px rgba(26,127,224,0.1); }

  .lp-eye-btn {
    position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer; color: #94a3b8; display: flex; align-items: center; transition: color 0.2s;
  }
  .lp-eye-btn:hover { color: #1a7fe0; }

  .lp-row-options { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .lp-remember { display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; }
  .lp-checkbox {
    width: 18px; height: 18px; border-radius: 5px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0;
  }
  .lp-checkbox-checked { background: #1a7fe0; border: none; }
  .lp-checkbox-unchecked { background: transparent; border: 2px solid #d4e4f5; }
  .lp-remember-label { font-size: 13px; font-weight: 600; color: #1e2a3a; }
  .lp-forgot { font-size: 13px; font-weight: 500; color: #94a3b8; background: none; border: none; cursor: pointer; font-family: 'Poppins', sans-serif; transition: color 0.2s; }
  .lp-forgot:hover { color: #1a7fe0; }

  .lp-btn-login {
    width: 100%; padding: 14px;
    background: linear-gradient(135deg, #1a7fe0 0%, #1565c0 100%);
    color: #fff; border: none; border-radius: 12px;
    font-family: 'Nunito', sans-serif; font-size: 16px; font-weight: 800;
    cursor: pointer; box-shadow: 0 6px 20px rgba(26,127,224,0.35);
    transition: transform 0.18s, box-shadow 0.18s, opacity 0.18s; position: relative; overflow: hidden;
  }
  .lp-btn-login::before {
    content:''; position:absolute; inset:0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
  }
  .lp-btn-login:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(26,127,224,0.45); }
  .lp-btn-login:disabled { opacity: 0.8; cursor: not-allowed; transform: none; }

  .lp-divider { text-align: center; font-size: 13px; color: #94a3b8; margin: 20px 0; font-weight: 500; position: relative; }
  .lp-divider::before, .lp-divider::after { content:''; position:absolute; top:50%; width:42%; height:1px; background:#e8f0f8; }
  .lp-divider::before { left:0; }
  .lp-divider::after { right:0; }

  .lp-btn-register {
    width: 100%; padding: 13px; background: transparent; color: #1e2a3a;
    border: 1.5px solid #e8f0f8; border-radius: 12px;
    font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 800;
    cursor: pointer; transition: all 0.2s;
  }
  .lp-btn-register:hover { border-color: #1a7fe0; background: #e8f3fd; color: #1a7fe0; }

  .lp-social { margin-top: 24px; }
  .lp-social-label { text-align: center; font-size: 12px; color: #94a3b8; margin-bottom: 12px; font-weight: 500; }
  .lp-social-row { display: flex; gap: 12px; }
  .lp-btn-social {
    flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 11px 16px; background: #f8fafc; border: 1.5px solid #e8f0f8;
    border-radius: 10px; font-family: 'Poppins', sans-serif; font-size: 13px;
    font-weight: 600; color: #1e2a3a; cursor: pointer;
    transition: all 0.18s; box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  }
  .lp-btn-social:hover { transform: translateY(-2px); box-shadow: 0 4px 14px rgba(0,0,0,0.08); border-color: #c5dff5; }

  @keyframes lpFadeDown { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes lpFadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }

  @media (max-width: 900px) {
    .lp-left { display: none; }
    .lp-right { width: 100%; padding: 40px 28px; box-shadow: none; min-height: 100vh; justify-content: center; }
  }
  @media (max-width: 480px) {
    .lp-right { padding: 32px 20px; }
  }
`;

function LogoIcon() {
  return (
    <svg className="lp-logo-svg" viewBox="0 0 80 80" fill="none">
      <path d="M40 4C26.7 4 16 14.7 16 28c0 18 24 48 24 48s24-30 24-48C64 14.7 53.3 4 40 4z" fill="url(#lpPin)" />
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
        <linearGradient id="lpPin" x1="16" y1="4" x2="64" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5cb85c"/>
          <stop offset="50%" stopColor="#1a7fe0"/>
          <stop offset="100%" stopColor="#1565c0"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function Illustration() {
  return (
    <svg className="lp-illustration" viewBox="0 0 420 260" fill="none">
      <ellipse cx="210" cy="230" rx="240" ry="28" fill="#b2dfdb" opacity="0.3"/>
      <rect x="260" y="60" width="24" height="160" rx="3" fill="#b0c8e0" opacity="0.5"/>
      <rect x="290" y="40" width="20" height="180" rx="3" fill="#90b4d0" opacity="0.45"/>
      <rect x="316" y="80" width="22" height="140" rx="3" fill="#b0c8e0" opacity="0.4"/>
      <circle cx="70" cy="160" r="30" fill="#81c784" opacity="0.75"/>
      <circle cx="55" cy="175" r="24" fill="#66bb6a" opacity="0.65"/>
      <rect x="66" y="188" width="8" height="24" rx="2" fill="#795548" opacity="0.6"/>
      <circle cx="360" cy="155" r="26" fill="#81c784" opacity="0.7"/>
      <circle cx="374" cy="168" r="20" fill="#66bb6a" opacity="0.6"/>
      <rect x="360" y="182" width="7" height="22" rx="2" fill="#795548" opacity="0.6"/>
      <rect x="100" y="90" width="46" height="46" rx="8" fill="#1a7fe0"/>
      <text x="123" y="124" fontFamily="Nunito,sans-serif" fontSize="32" fontWeight="900" fill="white" textAnchor="middle">P</text>
      <rect x="120" y="136" width="6" height="36" rx="2" fill="#90a4ae"/>
      <g transform="translate(148,140)">
        <rect x="0" y="18" width="110" height="38" rx="8" fill="#42a5f5"/>
        <path d="M16 18L28 5L82 5L94 18" fill="#64b5f6"/>
        <rect x="28" y="7" width="22" height="13" rx="3" fill="#bbdefb" opacity="0.85"/>
        <rect x="56" y="7" width="22" height="13" rx="3" fill="#bbdefb" opacity="0.85"/>
        <rect x="5" y="26" width="100" height="4" rx="2" fill="#1e88e5" opacity="0.4"/>
        <rect x="92" y="22" width="15" height="10" rx="3" fill="#fff9c4" opacity="0.9"/>
        <circle cx="22" cy="56" r="13" fill="#37474f"/>
        <circle cx="22" cy="56" r="6" fill="#78909c"/>
        <circle cx="22" cy="56" r="2.5" fill="#cfd8dc"/>
        <circle cx="88" cy="56" r="13" fill="#37474f"/>
        <circle cx="88" cy="56" r="6" fill="#78909c"/>
        <circle cx="88" cy="56" r="2.5" fill="#cfd8dc"/>
      </g>
      <rect x="320" y="100" width="28" height="70" rx="6" fill="#1a7fe0" opacity="0.85"/>
      <rect x="326" y="110" width="18" height="26" rx="4" fill="#e3f2fd"/>
      <path d="M334 84 C340 78 340 68 334 62" stroke="#5cb85c" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      <path d="M330 88 C340 80 340 66 330 58" stroke="#5cb85c" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".6"/>
      <circle cx="334" cy="92" r="3.5" fill="#5cb85c"/>
      <ellipse cx="210" cy="218" rx="180" ry="14" fill="#c8e6c9" opacity="0.4"/>
    </svg>
  );
}

export default function LoginPage({ onNavigateToRegister, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = () => {
    if (username.trim().toLowerCase() === "admin" && password === "1234") {
      setIsLoading(true);
      setTimeout(() => { setIsLoading(false); if (onLogin) onLogin("admin"); }, 1000);
    } else if (username.trim().toLowerCase() === "user" && password === "1234") {
      setIsLoading(true);
      setTimeout(() => { setIsLoading(false); if (onLogin) onLogin(username); }, 1000);
    } else {
      alert("Invalid username or password");
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="lp-root">
        {/* LEFT */}
        <div className="lp-left">
          <div className="lp-left-bg">
            <div className="lp-blob lp-blob-1"/>
            <div className="lp-blob lp-blob-2"/>
            <div className="lp-blob lp-blob-3"/>
          </div>
          <div className="lp-brand">
            <LogoIcon />
            <div className="lp-logo-text">
              <span className="lp-logo-my">My</span><span className="lp-logo-vehicle">vehicle</span>
            </div>
            <div className="lp-tagline">Smart parking management for everyone</div>
          </div>
          <Illustration />
        </div>

        {/* RIGHT */}
        <div className="lp-right">
          <div className="lp-welcome">Welcome back 👋</div>
          <div className="lp-welcome-sub">Sign in to your MyVehicle account</div>

          <label className="lp-label">Username</label>
          <div className="lp-input-wrap">
            <svg className="lp-input-icon" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 10a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 1114 0H3z"/>
            </svg>
            <input type="text" className="lp-input" placeholder="Enter your username"
              value={username} onChange={e => setUsername(e.target.value)} autoComplete="username"/>
          </div>

          <label className="lp-label">Password</label>
          <div className="lp-input-wrap">
            <svg className="lp-input-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm3-2a2 2 0 114 0v2H8V7z" clipRule="evenodd"/>
            </svg>
            <input type={showPassword ? "text" : "password"} className="lp-input"
              placeholder="Enter your password" value={password}
              onChange={e => setPassword(e.target.value)} autoComplete="current-password"/>
            <button className="lp-eye-btn" type="button" onClick={() => setShowPassword(v => !v)}>
              {showPassword
                ? <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.515a4 4 0 00-5.478-5.48z" clipRule="evenodd"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/></svg>
                : <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>
              }
            </button>
          </div>

          <div className="lp-row-options">
            <div className="lp-remember" onClick={() => setRememberMe(v => !v)}>
              <div className={`lp-checkbox ${rememberMe ? "lp-checkbox-checked" : "lp-checkbox-unchecked"}`}>
                {rememberMe && <svg viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="12" height="12"><polyline points="2,6 5,9 10,3"/></svg>}
              </div>
              <span className="lp-remember-label">Remember me</span>
            </div>
            <button className="lp-forgot" type="button">Forgot Password?</button>
          </div>

          <button className="lp-btn-login" onClick={handleLogin} disabled={isLoading} type="button">
            {isLoading ? "Signing in…" : "Sign In"}
          </button>

          <div className="lp-divider">or</div>

          <button className="lp-btn-register" type="button" onClick={onNavigateToRegister}>
            Create New Account
          </button>

          <div className="lp-social">
            <div className="lp-social-label">or continue with</div>
            <div className="lp-social-row">
              <button className="lp-btn-social" type="button">
                <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Google
              </button>
              <button className="lp-btn-social" type="button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.931-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>
                Facebook
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
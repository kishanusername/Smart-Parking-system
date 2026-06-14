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

  .lp-left-bg { position: absolute; inset: 0; pointer-events: none; }
  .lp-blob { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.5; }
  .lp-blob-1 { width: 300px; height: 300px; background: #a8d4f5; top: -80px; right: -60px; }
  .lp-blob-2 { width: 200px; height: 200px; background: #b8e6b0; bottom: 100px; left: -60px; opacity: 0.35; }
  .lp-blob-3 { width: 250px; height: 250px; background: #fce8a0; bottom: -80px; right: 80px; opacity: 0.3; }

  .lp-brand {
    position: relative; z-index: 2;
    display: flex; flex-direction: column; align-items: center;
    margin-bottom: 48px;
    animation: lpFadeDown 0.7s ease both;
  }
  .lp-logo-svg { width: 90px; height: 90px; margin-bottom: 14px; filter: drop-shadow(0 8px 24px rgba(26,127,224,0.3)); animation: lpFloat 3.5s ease-in-out infinite; }
  @keyframes lpFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  .lp-logo-text { font-family: 'Nunito', sans-serif; font-size: 38px; font-weight: 900; letter-spacing: -1px; }
  .lp-logo-my { color: #5cb85c; }
  .lp-logo-vehicle { color: #1a7fe0; }
  .lp-tagline { font-size: 14px; color: #6b7a90; font-weight: 600; margin-top: 6px; text-align: center; }
  .lp-illustration { position: relative; z-index: 2; width: 100%; max-width: 420px; animation: lpFadeUp 0.7s 0.3s ease both; }

  .lp-right {
    width: 460px; min-height: 100vh;
    background: #fff;
    display: flex; flex-direction: column; justify-content: center;
    padding: 60px 48px;
    box-shadow: -8px 0 40px rgba(26,127,224,0.08);
    animation: lpSlideLeft 0.6s ease both;
  }
  @keyframes lpSlideLeft { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }

  .lp-welcome { font-family: 'Nunito', sans-serif; font-size: 28px; font-weight: 900; color: #1e2a3a; margin-bottom: 6px; }
  .lp-welcome-sub { font-size: 14px; color: #6b7a90; margin-bottom: 36px; font-weight: 500; }

  .lp-label { font-size: 12px; font-weight: 700; color: #1e2a3a; margin-bottom: 6px; display: block; letter-spacing: 0.04em; text-transform: uppercase; }
  .lp-input-wrap { position: relative; margin-bottom: 18px; }
  .lp-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: #94a3b8; pointer-events: none; }
  .lp-input {
    width: 100%; background: #f0f5fb; border: 1.5px solid #e8f0f8;
    border-radius: 12px; padding: 13px 14px 13px 42px;
    font-family: 'Poppins', sans-serif; font-size: 14px; color: #1e2a3a;
    outline: none; transition: all 0.2s;
  }
  .lp-input::placeholder { color: #94a3b8; }
  .lp-input:focus { border-color: #1a7fe0; background: #fff; box-shadow: 0 0 0 3px rgba(26,127,224,0.1); }

  .lp-eye-btn { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #94a3b8; display: flex; align-items: center; transition: color 0.2s; }
  .lp-eye-btn:hover { color: #1a7fe0; }

  .lp-error { background: #fff0f0; border: 1px solid #ffcccc; color: #cc0000; border-radius: 10px; padding: 10px 14px; font-size: 13px; margin-bottom: 16px; }

  .lp-btn-login {
    width: 100%; padding: 14px;
    background: linear-gradient(135deg, #1a7fe0 0%, #1565c0 100%);
    color: #fff; border: none; border-radius: 12px;
    font-family: 'Nunito', sans-serif; font-size: 16px; font-weight: 800;
    cursor: pointer; box-shadow: 0 6px 20px rgba(26,127,224,0.35);
    transition: transform 0.18s, box-shadow 0.18s, opacity 0.18s; position: relative; overflow: hidden;
  }
  .lp-btn-login:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(26,127,224,0.45); }
  .lp-btn-login:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }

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

  @keyframes lpFadeDown { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes lpFadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }

  @media (max-width: 900px) {
    .lp-left { display: none; }
    .lp-right { width: 100%; padding: 40px 28px; box-shadow: none; }
  }
`;

export default function LoginPage({ onNavigateToRegister, onLogin }) {
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!nickname.trim() || !password.trim()) {
      setError("Please enter both nickname and password");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname: nickname.trim().toLowerCase(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      // Save token and user info to localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Navigate based on role
     if (data.user.role === "admin") {
  onLogin("admin", data.user);
} else {
  onLogin(data.user.nickname, data.user);
}

    } catch (err) {
      setError("Cannot connect to server. Make sure backend is running.");
    } finally {
      setIsLoading(false);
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
            <svg className="lp-logo-svg" viewBox="0 0 80 80" fill="none">
              <path d="M40 4C26.7 4 16 14.7 16 28c0 18 24 48 24 48s24-30 24-48C64 14.7 53.3 4 40 4z" fill="url(#lpPin)" />
              <g transform="translate(22,18)">
                <rect x="2" y="8" width="32" height="14" rx="4" fill="white" opacity=".95"/>
                <path d="M6 8L10 3L26 3L30 8" fill="white" opacity=".95"/>
                <circle cx="9" cy="22" r="3.5" fill="#1565c0"/><circle cx="9" cy="22" r="1.5" fill="white"/>
                <circle cx="27" cy="22" r="3.5" fill="#1565c0"/><circle cx="27" cy="22" r="1.5" fill="white"/>
              </g>
              <defs>
                <linearGradient id="lpPin" x1="16" y1="4" x2="64" y2="76" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#5cb85c"/>
                  <stop offset="50%" stopColor="#1a7fe0"/>
                  <stop offset="100%" stopColor="#1565c0"/>
                </linearGradient>
              </defs>
            </svg>
            <div className="lp-logo-text">
              <span className="lp-logo-my">My</span><span className="lp-logo-vehicle">vehicle</span>
            </div>
            <div className="lp-tagline">Smart parking management for everyone</div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="lp-right">
          <div className="lp-welcome">Welcome Back </div>
          <div className="lp-welcome-sub">Sign in to your MyVehicle account</div>

          {error && <div className="lp-error"> {error}</div>}

          <label className="lp-label">Nickname</label>
          <div className="lp-input-wrap">
            <svg className="lp-input-icon" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 10a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 1114 0H3z"/>
            </svg>
            <input
              type="text"
              className="lp-input"
              placeholder="Enter your nickname"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
            />
          </div>

          <label className="lp-label">Password</label>
          <div className="lp-input-wrap">
            <svg className="lp-input-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm3-2a2 2 0 114 0v2H8V7z" clipRule="evenodd"/>
            </svg>
            <input
              type={showPassword ? "text" : "password"}
              className="lp-input"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
            />
            <button className="lp-eye-btn" type="button" onClick={() => setShowPassword(v => !v)}>
              {showPassword
                ? <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.515a4 4 0 00-5.478-5.48z" clipRule="evenodd"/><path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z"/></svg>
                : <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>
              }
            </button>
          </div>

          <button className="lp-btn-login" onClick={handleLogin} disabled={isLoading} type="button">
            {isLoading ? "Signing in…" : "Sign In"}
          </button>

          <div className="lp-divider">or</div>

          <button className="lp-btn-register" type="button" onClick={onNavigateToRegister}>
            Create New Account
          </button>
        </div>
      </div>
    </>
  );
}
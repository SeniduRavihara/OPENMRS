import React, { useState } from 'react';

const API_BASE = 'http://localhost:5000';
const JAVA_BASE = 'http://localhost:8081';

const App: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin123');
  const [totpCode, setTotpCode] = useState('');
  const [isShowingTotpChallenge, setIsShowingTotpChallenge] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // ☕ [THE RAW TRUTH] - REAL JAVA REDIRECT

  // 🏚️ [THE BUG] - NODE REDIRECT SIMULATION
  const handleOriginalProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (response.redirected) {
          window.location.href = response.url;
          return;
      }
    } catch(err) {
      setErrorMessage('Network error');
    }
  };

  // 🟢 [THE FIX] - JSON CHALLENGE (THE GOAL)
  const handleGsocFix = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/modern-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (response.status === 401) {
        const body = await response.json();
        if (body.status === 'challenge' && body.type === 'totp') {
          console.log("🏙️ Caught JSON Challenge! Staying in React room.");
          setIsShowingTotpChallenge(true); 
          return;
        }
      }

      const data = await response.json();
      if (data.authenticated) setIsAuthenticated(true);
      else setErrorMessage(data.error || 'Invalid credentials');
    } catch (err) {
      setErrorMessage('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const response = await fetch(`${API_BASE}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: totpCode }),
    });

    const data = await response.json();
    if (data.authenticated) {
      setIsAuthenticated(true);
      setIsShowingTotpChallenge(false);
    } else {
      setErrorMessage('Invalid pin');
      setTotpCode('');
    }
    setLoading(false);
  };

  if (isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6 animate-in">
        <div className="max-w-md w-full glass-card p-10 rounded-2xl text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center text-4xl mb-4 border border-emerald-500/30">🏙️</div>
          <h1 className="text-3xl font-black text-white uppercase tracking-widest leading-tight">O3 Success!</h1>
          <p className="text-slate-400 font-medium">Your project successfully saved the Single-Page Application state! 🔥</p>
          <button onClick={() => window.location.reload()} className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-xl border border-slate-700/50 uppercase tracking-widest text-xs">SIGN OUT 🔒</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-[440px] glass-card p-12 rounded-2xl border border-white/5 space-y-12 shadow-2xl backdrop-blur-3xl animate-in">
        
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-black text-white uppercase tracking-[0.2em] leading-none mb-1">MFA DEMO</h2>
          <p className="inline-block px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black tracking-[0.3em] uppercase rounded-lg border border-blue-500/20">Java Core vs. Modern Fix</p>
        </div>

        {errorMessage && <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl text-center font-black animate-in">{errorMessage}</div>}

        {!isShowingTotpChallenge ? (
          <div className="space-y-10">
            <div className="space-y-3">
              <input type="text" className="input-field" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <input type="password" className="input-field" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <div className="space-y-4 pt-1">
               <button onClick={handleGsocFix} disabled={loading} className="primary-btn bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20 border border-emerald-500/30 text-xs font-black tracking-widest">
                  {loading ? "LINKING..." : "LOGIN (YOUR GSOC FIX) ✅"}
               </button>

               <div className="flex items-center gap-3">
                 <div className="h-px bg-slate-800 flex-1"></div>
                 <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Legacy Problems</span>
                 <div className="h-px bg-slate-800 flex-1"></div>
               </div>

               {/* ☕ REAL JAVA MIRROR (INDESRUCTIBLE FORM) */}
               <form action={`${JAVA_BASE}/login`} method="POST">
                 <button type="submit" className="w-full py-4 bg-orange-600/10 hover:bg-orange-600/20 text-orange-400 font-black rounded-xl border border-orange-500/20 transition-all text-[10px] tracking-[0.2em] uppercase shadow-lg active:scale-95">
                    REAL JAVA CORE (MIRROR) ☕ 💣
                 </button>
               </form>

               <button onClick={handleOriginalProblem} className="w-full py-3 text-rose-500/60 hover:text-rose-500 font-black transition-all text-[8px] tracking-[0.2em] uppercase">
                  NODE SIMULATION 💣
               </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleVerifyTotp} className="space-y-10 animate-in">
            <div className="text-center p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl font-black uppercase text-[10px] text-emerald-400 tracking-widest">
               Modern Fix Active!
            </div>
            <input type="text" maxLength={6} className="input-field text-center text-4xl font-mono tracking-[0.5em]" placeholder="000000" value={totpCode} onChange={(e) => setTotpCode(e.target.value)} autoFocus required />
            <button type="submit" disabled={loading} className="primary-btn bg-emerald-600 hover:bg-emerald-500 font-black tracking-widest text-xs">
              {loading ? "VERIFYING..." : "COMPLETE AUTHENTICATION"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default App;

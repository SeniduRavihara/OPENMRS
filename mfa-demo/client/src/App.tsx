import React, { useState } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000';

function App() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin123');
  const [mfaCode, setMfaCode] = useState('');
  const [view, setView] = useState<'LOGIN' | 'MFA' | 'DASHBOARD'>('LOGIN');
  const [isFixEnabled, setIsFixEnabled] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 1. Simulating openmrsFetch()
  const customFetch = async (url: string, init: RequestInit) => {
    const fullUrl = `${API_BASE}${url}`;
    const response = await fetch(fullUrl, init);

    // THE GAP: Logic in openmrs-fetch.ts (line 201-218)
    if (!response.ok) {
      const location = response.headers.get('Location');
      
      // IF THE FIX IS NOT ENABLED: The browser "force-navigates" away
      if (!isFixEnabled && location) {
         alert(`🔴 BROKEN LEGACY FLOW DETECTED!\n\nopenmrsFetch is force-navigating you to:\n${location}\n\nYou are leaving the SPA!`);
         window.location.href = location; // Simulating navigate()
         return;
      }

      // IF THE FIX IS ENABLED: We intercept the challenge
      if (isFixEnabled && location === '/legacy-totp-page') {
         console.log('🟢 MODERN SPA FLOW DETECTED: Intercepting MFA Challenge');
         return { isChallenge: true, challengeType: 'TOTP' };
      }
    }

    return response.json();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const result = await customFetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!result) return; // Wait for redirect to happen in broken mode

      if (result.isChallenge) {
        setView('MFA');
        setSuccess('Challenge detected: Please enter TOTP');
      } else if (result.authenticated) {
        setView('DASHBOARD');
      } else {
        setError(result.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Connection error');
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const result = await customFetch('/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, code: mfaCode })
      });

      if (result.authenticated) {
        setView('DASHBOARD');
        setSuccess('');
      } else {
        setError(result.error || 'Invalid code');
      }
    } catch (err) {
      setError('Verification error');
    }
  };

  return (
    <div className="container">
      <div className="mfa-toggle">
        <span>Current Mode:</span>
        <span className={`badge ${isFixEnabled ? 'badge-fix' : 'badge-broken'}`}>
          {isFixEnabled ? 'Modern SPA (FIXED)' : 'Legacy (BROKEN)'}
        </span>
        <label className="toggle-switch">
          <input 
            type="checkbox" 
            checked={isFixEnabled} 
            onChange={() => setIsFixEnabled(!isFixEnabled)} 
          />
          <span className="slider"></span>
        </label>
      </div>

      <div style={{ marginTop: '1rem' }}>
        {view === 'LOGIN' && (
          <form onSubmit={handleLogin}>
            <h1>OpenMRS Login</h1>
            <p>Welcome to the modern O3 interface</p>
            {error && <div className="status status-error">{error}</div>}
            <div className="form-group">
              <label>Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
              />
            </div>
            <button type="submit">Log In</button>
          </form>
        )}

        {view === 'MFA' && (
          <form onSubmit={handleVerify}>
            <h1>Challenge Required</h1>
            <p>A secondary factor is needed to secure your account</p>
            {success && <div className="status status-success">{success}</div>}
            {error && <div className="status status-error">{error}</div>}
            <div className="form-group">
              <label>TOTP Code (Hint: 123456)</label>
              <input 
                type="text" 
                placeholder="000000"
                value={mfaCode} 
                onChange={(e) => setMfaCode(e.target.value)} 
                maxLength={6}
                autoFocus
              />
            </div>
            <button type="submit">Confirm</button>
            <button 
              type="button" 
              style={{ background: 'transparent', border: '1px solid #475569', marginTop: '0.5rem' }}
              onClick={() => setView('LOGIN')}
            >
              Cancel
            </button>
          </form>
        )}

        {view === 'DASHBOARD' && (
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ color: 'var(--success)' }}>Success!</h1>
            <p>You are now logged into the O3 Patient Chart</p>
            <div className="status status-success">Authenticated as: {username}</div>
            <button onClick={() => { setView('LOGIN'); setMfaCode(''); }}>Log Out</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

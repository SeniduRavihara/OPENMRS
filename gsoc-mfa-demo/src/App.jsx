import React, { useState } from 'react';
import { 
  Button, 
  InlineNotification, 
  PasswordInput, 
  TextInput, 
  Tile,
  FormGroup,
  Modal
} from '@carbon/react';
import { ArrowRight } from '@carbon/icons-react';
import './App.css';

function App() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin123');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // The GSoC "Era Jump" Fix Toggle
  const [isGsocFixEnabled, setIsGsocFixEnabled] = useState(false);
  
  // States to demonstrate the outcome
  const [isTotpModalOpen, setIsTotpModalOpen] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  
  // State for the "Hard Crash" simulation
  const [isBrokenPage, setIsBrokenPage] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setErrorMessage('');

    // Simulate API delay
    setTimeout(() => {
      setIsLoggingIn(false);
      
      // The Backend requires MFA
      if (!isGsocFixEnabled) {
        // LEGACY FLOW: The frontend receives a 401 with a Location header
        // and automatically triggers a window.location.href (The Crash).
        console.warn("MFA Redirect: Killing SPA and redirecting to /loginTotp.page");
        setIsBrokenPage(true); // Simulate a full page redirect
      } else {
        // MODERN GSOC FLOW: The frontend intercepts the 401 JSON Challenge
        // and displays the inline React Modal instead of crashing.
        console.log("MFA Intercepted: Showing TOTP Modal inside SPA");
        setIsTotpModalOpen(true);
      }
    }, 800);
  };

  const handleTotpSubmit = () => {
    setIsTotpModalOpen(false);
    alert('✅ Login Successful! User stays inside the SPA.');
  };

  // If the legacy redirect happens, we simulate the browser loading a blank non-React page.
  if (isBrokenPage) {
    return (
      <div className="brokenPage">
        <h3>Cannot GET /loginTotp.page</h3>
        <p>This is what happens when the 302 Redirect kicks the user out of the modern O3 SPA.</p>
        <p>The patient context is lost, and the React application is destroyed.</p>
        <br />
        <button onClick={() => setIsBrokenPage(false)}>🔙 Go back to React O3 (Reload)</button>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="warningBox">
        <strong>GSoC 2026 Proposal Demo</strong>
        <p>Use the toggle below to test the "Era Jump" crash vs. the Modern JSON Fix.</p>
        <br/>
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={isGsocFixEnabled} 
            onChange={(e) => setIsGsocFixEnabled(e.target.checked)} 
          />
          <b>Enable "MFA JSON Interceptor" (GSoC Fix)</b>
        </label>
      </div>

      <Tile className="loginCard">
        {errorMessage && (
          <div className="errorMessage">
            <InlineNotification
              kind="error"
              subtitle={errorMessage}
              title="Error"
              onClick={() => setErrorMessage('')}
            />
          </div>
        )}
        
        <div className="center logo">
          <h2>OpenMRS 3</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="inputGroup">
            <TextInput
              id="username"
              name="username"
              labelText="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            
            <PasswordInput
              id="password"
              labelText="Password"
              name="password"
              onChange={(e) => setPassword(e.target.value)}
              required
              value={password}
              showPasswordLabel="Show password"
            />
            
            <Button
              type="submit"
              className="continueButton"
              renderIcon={(props) => <ArrowRight size={24} {...props} />}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? 'Logging in...' : 'Log in'}
            </Button>
          </div>
        </form>
      </Tile>

      {/* The Proposed MFA React Modal */}
      <Modal
        open={isTotpModalOpen}
        onRequestClose={() => setIsTotpModalOpen(false)}
        onRequestSubmit={handleTotpSubmit}
        modalHeading="Two-Factor Authentication"
        primaryButtonText="Verify"
        secondaryButtonText="Cancel"
      >
        <p style={{ marginBottom: '1rem' }}>
          Please enter the 6-digit code from your authenticator app.
          <br/>
          <i>Notice how the React application wasn't destroyed!</i>
        </p>
        <TextInput
          id="totp"
          labelText="Verification Code"
          placeholder="123456"
          value={totpCode}
          onChange={(e) => setTotpCode(e.target.value)}
          maxLength={6}
        />
      </Modal>

    </div>
  );
}

export default App;

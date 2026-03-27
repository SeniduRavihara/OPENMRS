const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 5000;

app.use(cors());
app.use(bodyParser.json());

// Mock database
const USERS = {
  admin: { password: 'Admin123', mfaEnabled: true, totpSecret: '123456' }
};

// 1. Initial login (Primary Authentication)
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS[username];

  if (user && user.password === password) {
    if (user.mfaEnabled) {
      // THE PROBLEM: Send 401 with Location header
      res.header('Location', 'http://localhost:5000/legacy-ui/mfa');
      return res.status(401).send({ error: 'MFA_REQUIRED' });
    }
    return res.json({ authenticated: true, user: username });
  }
  res.status(403).json({ error: 'Invalid credentials' });
});

// 2. TOTP Verification (Modern Path)
app.post('/verify', (req, res) => {
  const { code } = req.body;
  if (code === '123456') return res.json({ authenticated: true });
  res.status(401).json({ error: 'Invalid code' });
});

// 3. THE "LEGACY UI" ROOM (The place that 'breaks' the SPA)
app.get('/legacy-ui/mfa', (req, res) => {
  res.send(`
    <html>
      <body style="background: #f0f0f0; font-family: sans-serif; padding: 50px; text-align: center;">
        <div style="background: white; border: 2px solid #ccc; padding: 20px; display: inline-block;">
          <h1 style="color: grey;">OpenMRS Legacy UI (circa 2012)</h1>
          <p>Please enter your 2nd factor code to continue.</p>
          <input type="text" placeholder="######" style="padding: 10px; margin-bottom: 10px;" /><br/>
          <button style="padding: 10px 20px; background: grey; color: white; border: none;">SUBMIT (Legacy)</button>
          <hr/>
          <p style="color: red; font-size: 10px;">Note: You have been redirected AWAY from the O3 Shell.</p>
        </div>
      </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log(`MFA Demo Server running at http://localhost:${port}`);
});

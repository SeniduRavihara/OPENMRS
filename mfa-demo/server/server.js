const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 5000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 🛡️ EXPLICIT CORS CONFIGURATION
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// Mock database
const USERS = {
  admin: { password: 'Admin123', mfaEnabled: true }
};

// --- REDIRECT BOMB (THE PROBLEM) ---
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS[username] || USERS.admin; // Fallback for easier testing
  console.log("💣 Redirecting...");
  return res.redirect('/loginTotp.page'); 
});

// --- MODERN FIX (THE PROJECT) ---
app.post('/modern-login', (req, res) => {
  console.log("🏙️ Sending JSON Challenge...");
  return res.status(401).json({ status: "challenge", type: "totp" });
});

app.get('/loginTotp.page', (req, res) => res.render('legacy-challenge'));
app.get('/success.page', (req, res) => res.render('legacy-success'));

app.post('/verify', (req, res) => {
  if (req.body.code === '123456') res.json({ authenticated: true });
  else res.status(401).json({ error: 'Invalid' });
});

app.listen(port, () => console.log(`Mirroring OpenMRS Core at http://localhost:5000`));

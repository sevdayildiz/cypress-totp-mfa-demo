// A deliberately small demo app: username + password, then a TOTP code.
// Credentials and the TOTP secret are demo values only.
const express = require('express');
const session = require('express-session');
const { authenticator } = require('otplib');
const path = require('path');

const DEMO_USER = process.env.DEMO_USER || 'demo@example.com';
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'correct-horse-battery-staple';
const TOTP_SECRET = process.env.DEMO_TOTP_SECRET || 'JBSWY3DPEHPK3PXP';
const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(session({ secret: 'demo-session-secret', resave: false, saveUninitialized: false }));

const page = (name) => path.join(__dirname, 'views', `${name}.html`);

app.get('/health', (_req, res) => res.send('ok'));
app.get('/', (_req, res) => res.redirect('/login'));
app.get('/login', (_req, res) => res.sendFile(page('login')));

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (email === DEMO_USER && password === DEMO_PASSWORD) {
    req.session.passwordOk = true;
    return res.redirect('/mfa');
  }
  return res.redirect('/login?error=credentials');
});

app.get('/mfa', (req, res) => {
  if (!req.session.passwordOk) return res.redirect('/login');
  return res.sendFile(page('mfa'));
});

app.post('/mfa', (req, res) => {
  if (!req.session.passwordOk) return res.redirect('/login');
  const code = (req.body.code || '').trim();
  if (authenticator.check(code, TOTP_SECRET)) {
    req.session.authenticated = true;
    return res.redirect('/dashboard');
  }
  return res.redirect('/mfa?error=code');
});

app.get('/dashboard', (req, res) => {
  if (!req.session.authenticated) return res.redirect('/login');
  return res.sendFile(page('dashboard'));
});

app.post('/logout', (req, res) => req.session.destroy(() => res.redirect('/login')));

app.listen(PORT, () => console.log(`Demo app on http://localhost:${PORT}`));

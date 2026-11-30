# Cypress end-to-end tests for a TOTP-protected login

[![E2E tests](https://github.com/sevdayildiz/cypress-totp-mfa-demo/actions/workflows/e2e.yml/badge.svg)](https://github.com/sevdayildiz/cypress-totp-mfa-demo/actions/workflows/e2e.yml)

When an application makes multi-factor authentication (MFA) mandatory, end-to-end suites often break: every test starts with a login, and the login now needs a one-time code from an authenticator app. The quick fix of switching MFA off for test accounts weakens security and means you no longer test the real login.

This repository shows a different approach. Cypress generates the time-based one-time password (TOTP) itself, the same way an authenticator app does, so the suite keeps running unattended against the real MFA flow. It runs on every push with GitHub Actions.

## What's in here

| Path | What it is |
|---|---|
| `app/` | A small Express demo app: email and password, then a 6-digit TOTP code, then a dashboard |
| `cypress/support/e2e.js` | `cy.submitPassword()` and `cy.loginWithMfa()` custom commands |
| `cypress/e2e/mfa-login.cy.js` | The test cases |
| `cypress.config.js` | Config, plus a `generateOtp` task that creates the code in Node with [`otplib`](https://github.com/yeojz/otplib) |
| `.github/workflows/e2e.yml` | CI: installs, starts the app, runs Cypress (via `start-server-and-test`) and uploads screenshots if a test fails |

## How it works

1. The TOTP **secret** (the value encoded in the QR code you scan when you set up MFA) is passed to Cypress as a secret value, never hard-coded in a test.
2. At the MFA step, a Cypress task generates the current code from that secret in Node.
3. Cypress types the code and continues. Secrets and codes are typed with `{ log: false }`, so they don't appear in the command log or screenshots.
4. `cy.session()` caches the logged-in state, so a large suite logs in once instead of before every test.

The project uses the **Cypress 16** split between public and secret configuration: the user's email is read with `Cypress.expose()`, and the password and TOTP secret with `cy.env()`.

## Test cases

- Signs in with a valid password and a generated TOTP code
- Rejects a wrong password before asking for a code
- Rejects an invalid TOTP code
- Does not let you skip the MFA step by going straight to the dashboard
- Sends signed-out visitors back to the login page

## Run it locally

```bash
npm install
npm test          # starts the app and runs Cypress headless
# or
npm start         # in one terminal
npm run cy:open   # in another, for the interactive runner
```

The app runs on http://localhost:3000. Demo credentials: `demo@example.com` / `correct-horse-battery-staple`.

## Notes

- All credentials and the TOTP secret (`JBSWY3DPEHPK3PXP`, a widely used example value) are **demo values**. In a real project they belong in CI secrets (`DEMO_TOTP_SECRET` is already wired up in the workflow) and in a test account that exists only for automation.
- TOTP codes change every 30 seconds. `otplib` accepts the current code, which is enough because the code is generated and used within a second or two.

## Tech

Cypress 16, Node.js, Express, otplib, GitHub Actions.

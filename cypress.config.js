const { defineConfig } = require('cypress');
const { authenticator } = require('otplib');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:3000',
    video: false,
    setupNodeEvents(on) {
      on('task', {
        // Generates the current TOTP code in Node, the same way an authenticator app does.
        generateOtp(secret) {
          return authenticator.generate(secret);
        },
      });
    },
  },
  // Cypress 16: public values go in `expose`, secrets in `env` (read with cy.env()).
  expose: {
    user: process.env.DEMO_USER || 'demo@example.com',
  },
  env: {
    password: process.env.DEMO_PASSWORD || 'correct-horse-battery-staple',
    totpSecret: process.env.DEMO_TOTP_SECRET || 'JBSWY3DPEHPK3PXP',
  },
});

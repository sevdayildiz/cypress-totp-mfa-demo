// Types the email and password and submits the first login step.
// Secrets are read with cy.env() (Cypress 16+) and never written to the command log.
Cypress.Commands.add('submitPassword', (password) => {
  cy.visit('/login');
  cy.get('[data-cy=email]').type(Cypress.expose('user'));
  if (password) {
    cy.get('[data-cy=password]').type(password);
  } else {
    cy.env(['password']).then(({ password: secret }) => {
      cy.get('[data-cy=password]').type(secret, { log: false });
    });
  }
  cy.get('[data-cy=sign-in]').click();
});

// Full login through the real UI, including the TOTP step.
// cy.session caches the logged-in state so other specs don't repeat the login.
Cypress.Commands.add('loginWithMfa', () => {
  cy.session('mfa-user', () => {
    cy.submitPassword();
    cy.location('pathname').should('eq', '/mfa');
    cy.env(['totpSecret'])
      .then(({ totpSecret }) => cy.task('generateOtp', totpSecret, { log: false }))
      .then((code) => cy.get('[data-cy=otp]').type(code, { log: false }));
    cy.get('[data-cy=verify]').click();
    cy.location('pathname').should('eq', '/dashboard');
  });
});

describe('Login with TOTP multi-factor authentication', () => {
  it('signs in with a valid password and a generated TOTP code', () => {
    cy.loginWithMfa();
    cy.visit('/dashboard');
    cy.get('[data-cy=welcome]').should('contain', 'Welcome back');
  });

  it('rejects a wrong password before asking for a code', () => {
    cy.submitPassword('wrong-password');
    cy.location('pathname').should('eq', '/login');
    cy.get('[data-cy=login-error]').should('be.visible');
  });

  it('rejects an invalid TOTP code', () => {
    cy.submitPassword();
    cy.get('[data-cy=otp]').type('000000');
    cy.get('[data-cy=verify]').click();
    cy.location('pathname').should('eq', '/mfa');
    cy.get('[data-cy=mfa-error]').should('be.visible');
  });

  it('does not let you skip the MFA step', () => {
    cy.submitPassword();
    cy.location('pathname').should('eq', '/mfa');
    cy.visit('/dashboard');
    cy.location('pathname').should('eq', '/login');
  });

  it('sends signed-out visitors back to the login page', () => {
    cy.visit('/dashboard');
    cy.location('pathname').should('eq', '/login');
  });
});

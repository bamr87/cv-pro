// A stored CV the schema refuses (cv-pro#29): the builder starts from the empty
// default, says so in a toast, and keeps the stored text under the backup key
// instead of letting the write-back overwrite it.
describe('A stored CV that fails the cv.json schema', () => {
  const bad = JSON.stringify({
    personalInfo: { fullName: 'Stored Person', email: '', phone: '', location: '', summary: '' },
    experience: 'not a list', education: [], projects: [], skills: [], certifications: [], languages: []
  });

  it('renders the empty default, shows an error toast, and keeps a backup', () => {
    cy.visit('/', { onBeforeLoad: (win) => win.localStorage.setItem('cv-data', bad) });
    cy.contains('[data-sonner-toast]', 'Your saved CV could not be loaded').should('be.visible');
    cy.get('input[id="fullName"]').should('have.value', '');
    cy.window().its('localStorage').invoke('getItem', 'cv-data.rejected-backup').should('equal', bad);
  });

  it('renders the empty default for a value that is not JSON', () => {
    cy.visit('/', { onBeforeLoad: (win) => win.localStorage.setItem('cv-data', '{not json') });
    cy.contains('[data-sonner-toast]', 'it is not valid JSON').should('be.visible');
    cy.get('input[id="fullName"]').should('have.value', '');
    cy.window().its('localStorage').invoke('getItem', 'cv-data.rejected-backup').should('equal', '{not json');
  });

  it('does not claim to save while the only copy could not be backed up', () => {
    cy.visit('/', { onBeforeLoad: (win) => {
      win.localStorage.setItem('cv-data', bad);
      const setItem = win.Storage.prototype.setItem;
      win.Storage.prototype.setItem = function (key, value) {
        if (key.startsWith('cv-data.rejected-backup')) throw new Error('quota');
        return setItem.call(this, key, value);
      };
    } });
    cy.contains('Save Progress').click();
    cy.contains('[data-sonner-toast]', 'Not saved').should('be.visible');
    cy.contains('[data-sonner-toast]', 'saved successfully').should('not.exist');
    cy.window().its('localStorage').invoke('getItem', 'cv-data').should('equal', bad);
  });
});

// Desktop Firefox and Safari take free text in a month field, so a stored CV
// can hold a date that is not YYYY-MM. It loads, and the text stays visible.
describe('A stored CV with a draft date', () => {
  it('loads whole and shows the stored text beside the month field', () => {
    const draft = JSON.stringify({
      personalInfo: { fullName: 'Stored Person', email: '', phone: '', location: '', summary: '' },
      experience: [{ id: 'e1', company: 'X', position: 'Y', startDate: 'June 2020', endDate: '', current: true, description: '', achievements: [] }],
      education: [], projects: [], skills: [], certifications: [], languages: []
    });
    cy.visit('/', { onBeforeLoad: (win) => win.localStorage.setItem('cv-data', draft) });
    cy.get('input[id="fullName"]').should('have.value', 'Stored Person');
    cy.contains('Experience').click();
    cy.contains('Saved as "June 2020"').should('be.visible');
    cy.window().its('localStorage').invoke('getItem', 'cv-data').should('contain', 'June 2020');
  });
});

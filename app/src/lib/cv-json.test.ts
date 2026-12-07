// parseCVData / normalizeCVData validate against contract/cv.schema.json (Ajv),
// so an import cannot drop a required field, and only a CV that meets the whole
// contract is exported as cv.json. Draft dates never cost the user their CV.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cvDataErrors, draftDates, exportCVFile, isStorableCVData, isValidCVData, normalizeCVData, parseCVData, serializeCVData } from './cv-json';
import { defaultCVData } from '../types/cv';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const fixture = () => JSON.parse(read('../../cypress/fixtures/cv.json'));

describe('parseCVData', () => {
  it('accepts the Cypress fixture and the build machine\'s data/cv.json', () => {
    expect(parseCVData(read('../../cypress/fixtures/cv.json')).personalInfo.fullName).toBe('Roundtrip Tester');
    expect(parseCVData(read('../../../cv/data/cv.json')).experience.length).toBeGreaterThan(0);
  });

  it('round-trips its own export', () => {
    const data = parseCVData(read('../../cypress/fixtures/cv.json'));
    expect(parseCVData(serializeCVData(data))).toEqual(data);
  });

  it('keeps a date that is not YYYY-MM, and the contract check names its path', () => {
    const cv = fixture();
    cv.experience[0].startDate = 'June 2020';
    const data = parseCVData(JSON.stringify(cv));
    expect(data.experience[0].startDate).toBe('June 2020');
    expect(cvDataErrors(data)).toEqual([expect.stringMatching(/^\/experience\/0\/startDate must match pattern/)]);
  });

  it('rejects a missing required field, naming the path', () => {
    const cv = fixture();
    delete cv.personalInfo.email;
    expect(() => parseCVData(JSON.stringify(cv))).toThrow(/\/personalInfo must have required property 'email'/);
  });

  it('rejects text that is not a JSON object', () => {
    expect(() => parseCVData('nope')).toThrow('Not valid JSON');
    expect(() => parseCVData('[]')).toThrow('Expected a JSON object');
  });
});

describe('normalizeCVData (AI responses)', () => {
  it('backfills ids and absent sections, then validates', () => {
    const data = normalizeCVData(JSON.stringify({
      personalInfo: { fullName: 'A', email: 'a@example.com', phone: '', location: '', summary: '' },
      experience: [{ company: 'X', position: 'Y', startDate: '2020-01', endDate: '', current: true, description: '', achievements: [] }],
    }));
    expect(data.experience[0].id).toMatch(/^exp-/);
    expect(data.education).toEqual([]);
    expect(isValidCVData(data)).toBe(true);
  });

  it('still rejects a date the schema refuses', () => {
    expect(() => normalizeCVData(JSON.stringify({
      personalInfo: { fullName: 'A' },
      experience: [{ company: 'X', startDate: 'June 2020' }],
    }))).toThrow(/\/experience\/0\/startDate must match pattern/);
  });

  it('leaves a start date the CV does not give blank', () => {
    const data = normalizeCVData(JSON.stringify({ personalInfo: { fullName: 'A' }, projects: [{ name: 'P' }] }));
    expect(data.projects[0].startDate).toBe('');
  });
});

describe('cvDataErrors', () => {
  it('passes the empty default CV', () => {
    expect(cvDataErrors(defaultCVData)).toEqual([]);
  });
});

describe('draft dates (what the forms can store)', () => {
  const entry = { id: 'x', company: '', position: '', startDate: '', endDate: '', current: false, description: '', achievements: [] };

  // Desktop Firefox and Safari take free text in <input type="month">.
  it.each(['', '2', '2020', '2020-0', 'June 2020'])('stores, exports and re-imports a start date of "%s" unchanged', (startDate) => {
    const data = { ...defaultCVData, experience: [{ ...entry, startDate }] };
    expect(isStorableCVData(data)).toBe(true);
    const file = exportCVFile(data);
    expect(file.name).toBe('cv-draft.json');
    expect(parseCVData(file.text)).toEqual(data);
  });

  it('only names a file cv.json when it meets the whole contract', () => {
    const data = { ...defaultCVData, experience: [{ ...entry, startDate: '2020-06' }] };
    const file = exportCVFile(data);
    expect(file.name).toBe('cv.json');
    expect(file.drafts).toEqual([]);
    expect(isValidCVData(JSON.parse(file.text))).toBe(true);
  });

  it('names the draft dates in words', () => {
    const data = { ...defaultCVData, experience: [entry, { ...entry, startDate: '2020-06', endDate: 'June 2021' }] };
    expect(draftDates(data)).toEqual(['experience 1 start date (blank)', 'experience 2 end date ("June 2021")']);
  });

  it('still refuses a date that is not text', () => {
    const data = { ...defaultCVData, experience: [{ ...entry, startDate: 2020 }] };
    expect(isStorableCVData(data)).toBe(false);
    expect(() => parseCVData(JSON.stringify(data))).toThrow(/\/experience\/0\/startDate must be string/);
  });
});

describe('unknown keys', () => {
  const extra = { ...defaultCVData, personalInfo: { ...defaultCVData.personalInfo, nickname: 'Z' } };

  it('do not cost the user a stored CV, but an import naming them is refused', () => {
    expect(isStorableCVData(extra)).toBe(true);
    expect(() => parseCVData(JSON.stringify(extra))).toThrow(/\/personalInfo must NOT have additional properties/);
  });
});

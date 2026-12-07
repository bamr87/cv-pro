// readPersisted is the hook's first read: a stored CV the schema refuses (or
// that is not JSON) yields the default, and the raw text survives under the
// backup key, before the hook's write-back overwrites `cv-data`.
import { describe, expect, it } from 'vitest';
import { backupKeyFor, readPersisted, writePersisted } from './usePersistedState';
import { isStorableCVData } from './cv-json';
import { defaultCVData, type CVData } from '../types/cv';

function memoryStorage(seed: Record<string, string> = {}) {
  const items = new Map(Object.entries(seed));
  return {
    items,
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => void items.set(k, v),
  };
}

const blankEntry = { id: 'e', company: '', position: '', startDate: '', endDate: '', current: false, description: '', achievements: [] };
const withBlank = (name: string) => JSON.stringify({ ...defaultCVData, personalInfo: { ...defaultCVData.personalInfo, fullName: name }, experience: [blankEntry] });
const broken = (name: string) => JSON.stringify({ ...defaultCVData, personalInfo: { ...defaultCVData.personalInfo, fullName: name }, experience: 'not a list' });

describe('readPersisted data safety', () => {
  it('loads a CV holding an entry the forms just added (blank startDate)', () => {
    const storage = memoryStorage({ 'cv-data': withBlank('Kept') });
    const read = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    expect(read.rejected).toBeUndefined();
    expect(read.value.personalInfo.fullName).toBe('Kept');
  });

  it('loads a CV holding a date that is not YYYY-MM, and backs nothing up', () => {
    const stored = { ...defaultCVData, experience: [{ ...blankEntry, company: 'Kept', startDate: 'June 2020', endDate: '20' }] };
    const storage = memoryStorage({ 'cv-data': JSON.stringify(stored) });
    expect(readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData)).toEqual({ value: stored });
    expect([...storage.items.keys()]).toEqual(['cv-data']);
  });

  it('keeps every refused value: a second rejection does not overwrite the first backup', () => {
    const first = broken('First');
    const second = broken('Second');
    const storage = memoryStorage({ 'cv-data': first });
    const a = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    storage.items.set('cv-data', second);
    const b = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    expect(a.rejected?.backupKey).toBe('cv-data.rejected-backup');
    expect(b.rejected?.backupKey).toBe('cv-data.rejected-backup.2');
    expect(storage.items.get('cv-data.rejected-backup')).toBe(first);
    expect(storage.items.get('cv-data.rejected-backup.2')).toBe(second);
  });

  it('reports backupWritten false when the backup write throws, and writes nothing', () => {
    const storage = { getItem: (k: string) => (k === 'cv-data' ? broken('Only copy') : null), setItem: () => { throw new Error('quota'); } };
    const read = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    expect(read.value).toBe(defaultCVData);
    expect(read.rejected?.backupWritten).toBe(false);
  });

  it('reports backupWritten true when the backup is written', () => {
    const storage = memoryStorage({ 'cv-data': broken('X') });
    expect(readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData).rejected?.backupWritten).toBe(true);
  });
});

describe('readPersisted', () => {
  it('returns the initial value when nothing is stored', () => {
    const storage = memoryStorage();
    expect(readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData)).toEqual({ value: defaultCVData });
    expect(storage.items.size).toBe(0);
  });

  it('loads a stored CV that conforms', () => {
    const stored = { ...defaultCVData, personalInfo: { ...defaultCVData.personalInfo, fullName: 'Kept' } };
    const storage = memoryStorage({ 'cv-data': JSON.stringify(stored) });
    const read = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    expect(read.value).toEqual(stored);
    expect(read.rejected).toBeUndefined();
  });

  it('refuses a CV that breaks the schema, keeping the raw text under the backup key', () => {
    const bad = JSON.stringify({ ...defaultCVData, experience: [{ id: 'e', company: 'X' }] });
    const storage = memoryStorage({ 'cv-data': bad });
    const read = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    expect(read.value).toBe(defaultCVData);
    expect(read.rejected).toEqual({ key: 'cv-data', backupKey: 'cv-data.rejected-backup', backupWritten: true, reason: 'it does not match the cv.json schema' });
    expect(storage.items.get(backupKeyFor('cv-data'))).toBe(bad);
  });

  it('refuses a value that is not JSON, keeping it under the backup key', () => {
    const storage = memoryStorage({ 'cv-data': '{not json' });
    const read = readPersisted<CVData>(storage, 'cv-data', defaultCVData, isStorableCVData);
    expect(read.value).toBe(defaultCVData);
    expect(read.rejected?.reason).toBe('it is not valid JSON');
    expect(storage.items.get('cv-data.rejected-backup')).toBe('{not json');
  });
});

describe('writePersisted (Save and the write-back)', () => {
  it('writes and reports success', () => {
    const storage = memoryStorage();
    expect(writePersisted(storage, 'cv-data', { a: 1 }, false)).toBe(true);
    expect(storage.items.get('cv-data')).toBe('{"a":1}');
  });

  it('reports failure while writes are held, leaving the only copy alone', () => {
    const storage = memoryStorage({ 'cv-data': 'only copy' });
    expect(writePersisted(storage, 'cv-data', { a: 1 }, true)).toBe(false);
    expect(storage.items.get('cv-data')).toBe('only copy');
  });

  it('reports failure when the browser refuses the write', () => {
    expect(writePersisted({ setItem: () => { throw new Error('quota'); } }, 'cv-data', {}, false)).toBe(false);
  });
});

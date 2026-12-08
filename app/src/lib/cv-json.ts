import Ajv, { type ErrorObject } from 'ajv';
import { CVData, defaultCVData, Education, Experience, Project, Skill } from '../types/cv';
import cvSchema from '../../contract/cv.schema.json';

// Canonical JSON round-trip with cv/data/cv.json in this repo.
//
// `serializeCVData` produces that file (Export → JSON) and `parseCVData` reads
// it back (Import cv.json), so a CV can move freely between the forms here and
// the build machine in cv/ (which renders Markdown/ASCII/LaTeX/HTML/PDF from
// the same shape — see https://github.com/bamr87/cv-pro).

// The one schema validator the app ships: Ajv over contract/cv.schema.json,
// the byte-identical copy of the contract the build machine (cv/) enforces.
// Compiled once, at module load. How strict it is depends on what is at stake:
//   - a file named cv.json is only written when it meets the whole contract;
//   - an import may also carry draft dates (the app's own drafts do);
//   - a stored CV may also carry unknown keys: one field must never cost the
//     user their CV.
const validateSchema = new Ajv({ allErrors: true, strict: false, verbose: true }).compile<CVData>(cvSchema);
const MONTH_OR_BLANK = new RegExp(cvSchema.definitions.monthOrEmpty.pattern);

function schemaErrors(value: unknown): ErrorObject[] {
  return validateSchema(value) ? [] : [...(validateSchema.errors ?? [])];
}

/** A date that is text but not YYYY-MM: a blank start date, "2020", "June 2020". */
function isDraftDateError(e: ErrorObject): boolean {
  return e.keyword === 'pattern' && /\/(start|end)Date$/.test(e.instancePath);
}

function describeError(e: ErrorObject): string {
  return `${e.instancePath || '/'} ${e.message ?? 'is invalid'}`;
}

/** Every way `value` breaks the CVData contract, as `<path> <message>`; empty when it conforms. */
export function cvDataErrors(value: unknown): string[] {
  return schemaErrors(value).map(describeError);
}

/** True when `value` is a CVData the contract accepts. */
export function isValidCVData(value: unknown): value is CVData {
  return cvDataErrors(value).length === 0;
}

/** True when `value` is a CVData the forms can hold: the contract, with draft dates and unknown keys allowed. */
export function isStorableCVData(value: unknown): value is CVData {
  return schemaErrors(value).every((e) => isDraftDateError(e) || e.keyword === 'additionalProperties');
}

/** True for YYYY-MM or blank, the two values a month field can show in every browser. */
export function isMonthOrBlank(value: string): boolean {
  return MONTH_OR_BLANK.test(value);
}

/** The dates the contract does not accept yet, in words: `experience 1 start date ("June 2020")`. */
export function draftDates(data: CVData): string[] {
  return schemaErrors(data).filter(isDraftDateError).map((e) => {
    const [, section, index, field] = e.instancePath.split('/');
    return `${section} ${Number(index) + 1} ${field === 'startDate' ? 'start' : 'end'} date (${e.data === '' ? 'blank' : `"${e.data}"`})`;
  });
}

/** At most three of `items`, then how many more there are. */
export function summarize(items: string[]): string {
  return items.slice(0, 3).join('; ') + (items.length > 3 ? ` (and ${items.length - 3} more)` : '');
}

function assertValidCVData(value: unknown, what: string, allowed: (e: ErrorObject) => boolean): void {
  const errors = schemaErrors(value).filter((e) => !allowed(e)).map(describeError);
  if (errors.length > 0) throw new Error(`${what} does not match the cv.json schema: ${summarize(errors)}`);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asOptString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

export function serializeCVData(data: CVData): string {
  // Stable key order (the contract's order) so diffs against the repo copy
  // stay minimal no matter what order the state object's keys are in.
  const ordered: CVData = {
    personalInfo: {
      fullName: data.personalInfo.fullName,
      email: data.personalInfo.email,
      phone: data.personalInfo.phone,
      location: data.personalInfo.location,
      website: data.personalInfo.website,
      linkedin: data.personalInfo.linkedin,
      github: data.personalInfo.github,
      summary: data.personalInfo.summary
    },
    experience: data.experience.map((exp) => ({
      id: exp.id,
      company: exp.company,
      position: exp.position,
      startDate: exp.startDate,
      endDate: exp.endDate,
      current: exp.current,
      description: exp.description,
      achievements: exp.achievements,
      ...(exp.location ? { location: exp.location } : {})
    })),
    education: data.education.map((edu) => ({
      id: edu.id,
      institution: edu.institution,
      degree: edu.degree,
      field: edu.field,
      startDate: edu.startDate,
      endDate: edu.endDate,
      ...(edu.gpa ? { gpa: edu.gpa } : {}),
      ...(edu.honors ? { honors: edu.honors } : {}),
      ...(edu.location ? { location: edu.location } : {})
    })),
    projects: data.projects.map((project) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      technologies: project.technologies,
      ...(project.url ? { url: project.url } : {}),
      ...(project.github ? { github: project.github } : {}),
      startDate: project.startDate,
      ...(project.endDate ? { endDate: project.endDate } : {})
    })),
    skills: data.skills.map((group) => ({ category: group.category, skills: group.skills })),
    certifications: data.certifications,
    languages: data.languages
  };
  return JSON.stringify(ordered, null, 2) + '\n';
}

/**
 * The file Export → cv.json downloads. Only a CV that meets the whole contract
 * is named cv.json, the drop-in for cv/data/cv.json. One with draft dates is
 * still downloaded, unchanged, as cv-draft.json, which Import reads back.
 */
export function exportCVFile(data: CVData): { name: string; text: string; drafts: string[] } {
  const text = serializeCVData(data);
  return { name: isValidCVData(JSON.parse(text)) ? 'cv.json' : 'cv-draft.json', text, drafts: draftDates(data) };
}

function readObject(text: string): Record<string, unknown> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Not valid JSON');
  }
  if (!isRecord(raw)) {
    throw new Error('Expected a JSON object in the cv.json format');
  }
  return raw;
}

/**
 * Read a cv.json file (Import cv.json). A missing required field, a wrong type
 * or an unknown key throws, naming the path, instead of being coerced or
 * dropped. A draft date is kept as it is, because the app's own drafts carry
 * them; the caller names those dates to the user (`draftDates`).
 */
export function parseCVData(text: string): CVData {
  const raw = readObject(text);
  assertValidCVData(raw, 'This file', isDraftDateError);
  return coerceCVData(raw);
}

/**
 * Normalize an AI provider's answer, which is CV-shaped but not a cv.json:
 * missing ids are backfilled and absent sections filled, then the result must
 * conform to the contract (so a date such as "June 2020" is rejected). Only a
 * blank start date is allowed: many CVs leave project dates out, and the user
 * fills them in on the form.
 */
export function normalizeCVData(text: string): CVData {
  const raw = readObject(text);
  if (!isRecord(raw.personalInfo) || typeof raw.personalInfo.fullName !== 'string') {
    throw new Error('Missing personalInfo.fullName — is this a cv.json file?');
  }
  const data = coerceCVData(raw);
  assertValidCVData(data, 'The parsed CV', (e) => isDraftDateError(e) && e.data === '');
  return data;
}

function coerceCVData(raw: Record<string, unknown>): CVData {
  const personal = isRecord(raw.personalInfo) ? raw.personalInfo : {};
  const stamp = Date.now();

  const experience: Experience[] = (Array.isArray(raw.experience) ? raw.experience : [])
    .filter(isRecord)
    .map((exp, index) => ({
      id: asString(exp.id, `exp-${stamp}-${index}`) || `exp-${stamp}-${index}`,
      company: asString(exp.company),
      position: asString(exp.position),
      startDate: asString(exp.startDate),
      endDate: asString(exp.endDate),
      current: exp.current === true,
      description: asString(exp.description),
      achievements: asStringArray(exp.achievements),
      ...(asOptString(exp.location) ? { location: asOptString(exp.location) } : {})
    }));

  const education: Education[] = (Array.isArray(raw.education) ? raw.education : [])
    .filter(isRecord)
    .map((edu, index) => ({
      id: asString(edu.id, `edu-${stamp}-${index}`) || `edu-${stamp}-${index}`,
      institution: asString(edu.institution),
      degree: asString(edu.degree),
      field: asString(edu.field),
      startDate: asString(edu.startDate),
      endDate: asString(edu.endDate),
      ...(asOptString(edu.gpa) ? { gpa: asOptString(edu.gpa) } : {}),
      ...(asOptString(edu.honors) ? { honors: asOptString(edu.honors) } : {}),
      ...(asOptString(edu.location) ? { location: asOptString(edu.location) } : {})
    }));

  const projects: Project[] = (Array.isArray(raw.projects) ? raw.projects : [])
    .filter(isRecord)
    .map((project, index) => ({
      id: asString(project.id, `proj-${stamp}-${index}`) || `proj-${stamp}-${index}`,
      name: asString(project.name),
      description: asString(project.description),
      technologies: asStringArray(project.technologies),
      ...(asOptString(project.url) ? { url: asOptString(project.url) } : {}),
      ...(asOptString(project.github) ? { github: asOptString(project.github) } : {}),
      startDate: asString(project.startDate),
      ...(asOptString(project.endDate) ? { endDate: asOptString(project.endDate) } : {})
    }));

  const skills: Skill[] = (Array.isArray(raw.skills) ? raw.skills : [])
    .filter(isRecord)
    .map((group) => ({
      category: asString(group.category),
      skills: asStringArray(group.skills)
    }));

  return {
    personalInfo: {
      ...defaultCVData.personalInfo,
      fullName: asString(personal.fullName),
      email: asString(personal.email),
      phone: asString(personal.phone),
      location: asString(personal.location),
      website: asString(personal.website),
      linkedin: asString(personal.linkedin),
      github: asString(personal.github),
      summary: asString(personal.summary)
    },
    experience,
    education,
    projects,
    skills,
    certifications: asStringArray(raw.certifications),
    languages: asStringArray(raw.languages)
  };
}

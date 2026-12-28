import { schoolDirectory } from './schools.js';

// Invented six-digit school codes, derived from the position in the directory.
export const schoolCodes = Object.fromEntries(
  schoolDirectory.map((s, i) => [s.name, String(520117 + i * 6841)]),
);

export function schoolCode(name) {
  return schoolCodes[name] || '';
}

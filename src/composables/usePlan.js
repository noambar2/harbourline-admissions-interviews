// Team board: shifts per interviewer per day, and cover at another campus.
import { reactive } from 'vue';
import { weekPlan, shiftTypes } from '../data/mock.js';

export const BASE = new Date(2025, 10, 24);
export const TODAY = new Date(2025, 10, 26);
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const WORK_DAYS = DAY_NAMES.length;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n) => String(n).padStart(2, '0');
export function dateOf(absWeek, i) {
  const d = new Date(BASE);
  d.setDate(d.getDate() + absWeek * 7 + i);
  return d;
}
export const fmt = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
export const weekOf = (d) => Math.floor(Math.round((d - BASE) / 86400000) / 7);

export const PLANNED_UNTIL = 1;
const templateRow = (absWeek, arr) => {
  const rot = ((absWeek % WORK_DAYS) + WORK_DAYS) % WORK_DAYS;
  return arr.slice(rot).concat(arr.slice(0, rot));
};
export const MAX_TASKS = 3;
const TYPE_ORDER = Object.keys(shiftTypes);
export const workTypes = TYPE_ORDER.filter((k) => !shiftTypes[k].fullDay);
export const dayTypes = TYPE_ORDER.filter((k) => shiftTypes[k].fullDay);
const isFullDay = (cell) => cell.some((k) => shiftTypes[k].fullDay);
const toCell = (c) => (Array.isArray(c) ? [...c] : c ? [c] : []);
export function canPick(cell, type) {
  return cell.includes(type) || shiftTypes[type].fullDay || isFullDay(cell) || cell.length < MAX_TASKS;
}
export function toggleTask(cell, type) {
  const at = cell.indexOf(type);
  if (at !== -1) { cell.splice(at, 1); return; }
  if (!canPick(cell, type)) return;
  if (shiftTypes[type].fullDay || isFullDay(cell)) { cell.splice(0, cell.length, type); return; }
  cell.push(type);
  cell.sort((a, b) => TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b));
}
const blankRow = () => Array.from({ length: WORK_DAYS }, () => []);
const edits = reactive({});
export function planFor(absWeek) {
  if (!edits[absWeek]) {
    edits[absWeek] = Object.fromEntries(Object.entries(weekPlan).map(([id, arr], n) => {
      if (absWeek > PLANNED_UNTIL) return [id, blankRow()];
      if (absWeek === PLANNED_UNTIL && absWeek > 0 && n % 3 === 0) return [id, blankRow()];
      return [id, templateRow(absWeek, arr).map(toCell)];
    }));
  }
  return edits[absWeek];
}
export const fmtFull = (d) => `${fmt(d)}/${d.getFullYear()}`;
export function parseDate(text) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(text).trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 ? d : null;
}
export function workDays(from, to) {
  const out = [];
  for (const d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
    const idx = d.getDay() - 1;
    if (idx >= 0 && idx < WORK_DAYS) out.push({ week: weekOf(d), idx });
  }
  return out;
}
export const loans = reactive([]);
let loanSeq = 0;
export function addLoan(personId, campus, from, to) {
  const days = workDays(from, to).map((d) => {
    const row = planFor(d.week)[personId];
    const prev = [...row[d.idx]];
    row[d.idx] = ['loaned'];
    return { ...d, prev };
  });
  loanSeq += 1;
  loans.push({ id: loanSeq, personId, campus, from: fmtFull(from), to: fmtFull(to), days });
}
export function removeLoan(id) {
  const i = loans.findIndex((l) => l.id === id);
  if (i === -1) return;
  loans[i].days.forEach((d) => {
    const row = planFor(d.week)[loans[i].personId];
    if (row[d.idx].length === 1 && row[d.idx][0] === 'loaned') row[d.idx] = [...d.prev];
  });
  loans.splice(i, 1);
}

// Summary review state: answers, comments and chapter approvals.
import { reactive, computed } from 'vue';
import { chapters, seedComments, seedBefore, employees } from '../data/mock.js';

const state = reactive({
  personId: null,
  comments: {},
  verdict: {},
  done: {},
  changed: {},
  returned: false,
  round: 0,
  answers: {},
  notes: {},
  before: null,
  seedBefore: false,
  turn: 0,
});

export const refixed = reactive({});
for (const e of employees) if (e.refix) refixed[e.id] = true;

const chapterOf = (k) => Number(String(k).split('.')[0]);
const countIn = (comments, id) =>
  Object.entries(comments).reduce((n, [k, list]) => n + (chapterOf(k) === id ? list.length : 0), 0);

export function openReview(person) {
  if (state.personId === person.id) return;
  const returned = person.status === 'returned';
  const refix = Boolean(person.refix) && person.status === 'sent';
  const reviewed = returned || refix;
  state.personId = person.id;
  state.comments = reviewed
    ? Object.fromEntries(Object.entries(seedComments).map(([k, v]) => [k, v.map((m) => ({ ...m, turn: m.role === 'lead' ? 0 : 1 }))]))
    : {};
  state.verdict = {};
  state.done = {};
  state.changed = {};
  state.returned = returned;
  state.round = 0;
  state.answers = {};
  state.notes = {};
  state.before = null;
  state.seedBefore = false;
  state.turn = refix ? 2 : returned ? 1 : 0;
  if (reviewed) for (const c of chapters) if (!countIn(state.comments, c.id)) state.verdict[c.id] = 'approved';
  if (refix) {
    state.round = 1;
    state.seedBefore = true;
    for (const k of Object.keys(seedBefore)) { state.changed[chapterOf(k)] = true; state.done[chapterOf(k)] = true; }
  }
}

export function useReview() {
  const commentCount = (id) => countIn(state.comments, id);
  const leadCount = (id) => Object.entries(state.comments).reduce((n, [k, list]) =>
    n + (chapterOf(k) === id ? list.filter((m) => m.role === 'lead').length : 0), 0);

  const replyCount = (id) => Object.entries(state.comments).reduce((n, [k, list]) =>
    n + (chapterOf(k) === id ? list.filter((m) => m.role === 'interviewer').length : 0), 0);

  const newCount = (id, role) => Object.entries(state.comments).reduce((n, [k, list]) =>
    n + (chapterOf(k) === id ? list.filter((m) => m.role === role && m.turn === state.turn - 1).length : 0), 0);

  return {
    state,
    newCount,
    commentCount,
    leadCount,
    replyCount,
    approvedCount: computed(() => chapters.filter((c) => state.verdict[c.id] === 'approved').length),
    doneCount: computed(() => chapters.filter((c) => state.done[c.id]).length),
  };
}

export function addComment(k, message) {
  if (!state.comments[k]) state.comments[k] = [];
  state.comments[k].push({ ...message, turn: state.turn });
}

export function setVerdict(id, value) {
  if (value) state.verdict[id] = 'approved';
  else delete state.verdict[id];
}

export function setDone(id, value) {
  if (value) state.done[id] = true;
  else delete state.done[id];
}

export function snapshotAnswers() {
  state.before = { answers: { ...state.answers }, notes: { ...state.notes } };
}
export function returnForFix() {
  delete refixed[state.personId];
  snapshotAnswers();
  state.turn += 1;
  state.returned = true;
  state.changed = {};
  for (const c of chapters) if (state.verdict[c.id] !== 'approved') delete state.done[c.id];
}

export function markChanged(id) {
  if (state.returned) state.changed[id] = true;
}

export function sendBack() {
  state.turn += 1;
  if (state.personId !== null) refixed[state.personId] = true;
  state.returned = false;
  state.round += 1;
}

export function chapterFlag(id) {
  const comments = countIn(state.comments, id);
  const changed = Boolean(state.changed[id]);
  if (state.verdict[id] === 'approved' && !comments && !changed) return 'unchanged';
  if (comments && changed) return 'fixed';
  if (comments) return 'untouched';
  return changed ? 'fixed' : 'pending';
}

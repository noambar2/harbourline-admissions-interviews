// Team lead inquiries: opening one from an interview, deciding, and holding the interview meanwhile.
import { reactive, ref, computed } from 'vue';
import { employees, seedInquiries, assignedApplicants, interviewers } from '../data/mock.js';

const state = reactive({
  list: seedInquiries.map((i) => ({ ...i })),
  seq: seedInquiries.length,
});

for (const i of state.list) {
  if (i.status !== 'open') continue;
  const person = employees.find((e) => e.id === i.personId);
  if (person) person.status = 'inquiry';
}

const now = ref(Date.now());
setInterval(() => { now.value = Date.now(); }, 20000);

export function useInquiries() {
  return {
    state,
    open: computed(() => state.list.filter((i) => i.status === 'open')),
    decided: computed(() => state.list.filter((i) => i.status === 'decided')),
  };
}

export const findInquiry = (id) => state.list.find((i) => i.id === id) || null;

const notified = new Set(state.list.map((i) => i.id));
export const unnotified = () => state.list.filter((i) => i.status === 'open' && !notified.has(i.id));
export const markNotified = (id) => notified.add(id);

export const typesLabel = (inq) => (inq.types || []).join(' · ');

export function waitedShort(inq) {
  const minutes = Math.max(0, Math.round((now.value - inq.created) / 60000));
  return minutes < 1 ? 'now' : `${minutes} min`;
}

export function waitedLabel(inq) {
  const minutes = Math.max(0, Math.round((now.value - inq.created) / 60000));
  if (minutes < 1) return 'Waiting less than a minute';
  if (minutes === 1) return 'Waiting 1 minute';
  return `Waiting ${minutes} minutes`;
}

export function openInquiry({ person, types, note, by }) {
  state.seq += 1;
  const inq = {
    id: state.seq, personId: person.id, name: person.name, types: [...types], note, by,
    created: Date.now(), status: 'open',
    decision: null, decisionNote: '', deferDate: null, decidedBy: null, decidedAt: null,
    released: false, releasedAt: null,
    person,
  };
  state.list.unshift(inq);
  person.status = 'inquiry';
  return inq;
}

export const hold = reactive({ inquiryId: null, resumed: false, person: null });
export function holdFor(inq, person) { hold.inquiryId = inq.id; hold.resumed = false; hold.person = person; }
export function clearHold() { hold.inquiryId = null; hold.resumed = false; hold.person = null; }
export function holdState() {
  const inq = hold.inquiryId ? findInquiry(hold.inquiryId) : null;
  if (!inq) return null;
  if (inq.released) return 'out';
  if (inq.status !== 'decided') return 'frozen';
  return inq.decision === 'approved' ? 'resume' : 'out';
}
export const interviewerNotice = ref('');

export function releaseInterviewer(id) {
  const inq = findInquiry(id);
  if (!inq || inq.released || inq.status !== 'open') return;
  inq.released = true;
  const at = assignedApplicants.findIndex((m) => m.id === inq.personId);
  if (at > -1) {
    const [row] = assignedApplicants.splice(at, 1);
    inq.row = row;
    const who = interviewers.find((i) => i.id === row.owner);
    if (who) { who.assigned = Math.max(0, who.assigned - 1); who.waiting = Math.max(0, who.waiting - 1); }
  }
  inq.releasedAt = new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function asDate(iso) {
  if (!iso) return '';
  const [y, m, d] = String(iso).split('-');
  return `${d}/${m}/${y}`;
}

export function decideInquiry(id, { types, decision, notes, deferDate, by }) {
  const inq = findInquiry(id);
  if (!inq) return null;
  if (inq.released && decision === 'approved') return null;
  inq.types = [...types];
  inq.decision = decision;
  inq.decisionNote = notes || '';
  inq.deferDate = decision === 'defer' ? deferDate : null;
  inq.decidedBy = by;
  inq.decidedAt = new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', hour12: false });
  inq.status = 'decided';
  const person = employees.find((e) => e.id === inq.personId) || inq.person;
  if (person) person.status = decision === 'approved' ? 'not-done' : 'stopped';
  return inq;
}

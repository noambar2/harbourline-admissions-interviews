// Applicant portal account state and history (simulated).
import { reactive } from 'vue';
import { loginHistorySeed, loginOverrides, contactDetails, lead, interviewer, fullName } from '../data/mock.js';
import { useRole } from './useRole.js';

const store = new Map();
const pad = (n) => String(n).padStart(2, '0');
function stamp() {
  const d = new Date();
  return { date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}
const contact = (label) => contactDetails.find((c) => c.label === label)?.value ?? '';

function build(id) {
  const o = loginOverrides[id] || {};
  const blockRow = { text: 'Account blocked', by: 'Nell Frankel a7000001', source: 'sso', date: '02/06/2026', time: '17:55', kind: 'system' };
  return reactive({
    exists: !o.none,
    email: contact('Email'), phone: contact('Mobile'), kiosk: contact('Access code'),
    lastLogin: o.fresh ? '' : '07/11/2022', firstLogin: o.fresh ? '' : '12/02/2021',
    pendingEmail: '', pendingPhone: '',
    blocked: !!o.blocked,
    mustReset: false,
    abroad: !!o.abroad,
    exempt: false, exemptSince: '',
    history: o.fresh ? [] : [...(o.blocked ? [blockRow] : []), ...loginHistorySeed],
  });
}

export function useLogin(person) {
  if (!store.has(person.id)) store.set(person.id, build(person.id));
  const login = store.get(person.id);
  const { isLead } = useRole();
  const log = (text) => {
    const who = fullName(isLead.value ? lead : interviewer);
    login.history.unshift({ text, by: who, source: 'Harbourline Admissions', ...stamp(), kind: 'system' });
  };
  return {
    login,
    resetPassword() { login.mustReset = true; log('Password reset'); },
    block() { login.blocked = true; log('Account blocked'); },
    unblock() { login.blocked = false; log('Unblock'); },
    exempt() { login.exempt = true; login.exemptSince = stamp().date; log('Overseas access'); },
    updateEmail(v) { login.pendingEmail = v; log('Update portal email'); },
    updatePhone(v) { login.pendingPhone = v; log('Update portal mobile'); },
    unexempt() { login.exempt = false; login.exemptSince = ''; log('Overseas access removed'); },
  };
}

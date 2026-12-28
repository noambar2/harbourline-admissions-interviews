// The day list: every applicant of the day with a stage, shared by the interviewer and team lead screens.
import { computed } from 'vue';
import {
  arrivals, assignedApplicants, employees, interviewers, fullName,
} from '../data/mock.js';
import { maybe } from './useMockData.js';
import { useInquiries, waitedShort } from './useInquiries.js';
import { useRole } from './useRole.js';

export const DAY_STAGES = {
  intake:    { label: 'Awaiting check-in', tile: 'At check-in', chip: 'neutral',
               where: 'Awaiting check-in' },
  assign:    { label: 'Awaiting assignment', tile: 'To assign', chip: 'warning',
               where: 'Awaiting assignment' },
  waiting:   { label: 'Waiting with interviewer', tile: 'With interviewer',
               byInterviewer: 'Waiting to start', tileByInterviewer: 'To start', chip: 'info',
               where: 'Waiting with', staff: true },
  interview: { label: 'In interview', chip: 'mint', where: 'In interview with', staff: true },
  progress:  { label: 'In progress', chip: 'indigo', where: 'In progress with', staff: true },
  inquiry:   { label: 'In team lead inquiry', tile: 'In inquiry', chip: 'error',
               where: 'In team lead inquiry' },
  review:    { label: 'Awaiting approval', tile: 'To approve',
               byInterviewer: 'Sent for approval', tileByInterviewer: 'To approve', chip: 'purple',
               where: 'Awaiting approval' },
  fix:       { label: 'Returned for fixes', tile: 'To fix',
               byInterviewer: 'Waiting for fixes', tileByInterviewer: 'To fix', chip: 'orange',
               where: 'Being fixed by', staff: true },
  done:      { label: 'Completed', chip: 'success', where: 'Finished' },
};
export const STAGE_ORDER = Object.keys(DAY_STAGES);
export const searchIn = (label) => `Search in ${label}`;
export const ACTION_STAGES = ['inquiry', 'assign', 'review'];
export const FLOW_STAGES = ['fix', 'interview', 'progress', 'waiting'];
export const BACKGROUND_STAGES = ['intake', 'done'];
export const STAGE_GROUPS = { action: ACTION_STAGES, flow: FLOW_STAGES, background: BACKGROUND_STAGES };
export const STAGE_PRIORITY = [...ACTION_STAGES, ...FLOW_STAGES, ...BACKGROUND_STAGES];
export const priorityIndex = (k) => STAGE_PRIORITY.indexOf(k);
export const MY_STAGES = STAGE_ORDER.filter((k) => k !== 'intake' && k !== 'assign');
export const stageIndex = (k) => STAGE_ORDER.indexOf(k);
export const STAGE_STATUS = {
  intake: 'not-done', assign: 'not-done', waiting: 'not-done', inquiry: 'not-done',
  interview: 'in-progress', progress: 'in-progress',
  review: 'sent', fix: 'returned', done: 'done',
};

const byFullName = (name) => interviewers.find((i) => fullName(i) === name);

export function assignApplicant(m, interviewerId) {
  const who = interviewers.find((i) => i.id === interviewerId);
  if (!who) return false;
  const at = arrivals.findIndex((a) => a.id === m.id);
  if (at > -1) arrivals.splice(at, 1);
  assignedApplicants.push({
    id: m.id, name: m.name, gender: m.gender, minor: m.minor, at: m.at,
    need: m.need ?? 'regular', tags: m.tags ?? [],
    owner: interviewerId, state: 'waiting',
  });
  who.assigned += 1;
  who.waiting += 1;
  return true;
}

export function useDay() {
  const { open: openInquiries, decided: decidedInquiries } = useInquiries();
  const { isLead } = useRole();
  const stageLabel = (k) => (!isLead.value && DAY_STAGES[k].byInterviewer
    ? DAY_STAGES[k].byInterviewer : DAY_STAGES[k].label);
  const stageTile = (k) => {
    const m = DAY_STAGES[k];
    if (!isLead.value && m.tileByInterviewer) return m.tileByInterviewer;
    return m.tile ?? stageLabel(k);
  };

  const rows = computed(() => {
    const out = new Map();
    const put = (r) => {
      const prev = out.get(r.id);
      if (prev && stageIndex(prev.stage) > stageIndex(r.stage)) return;
      out.set(r.id, prev ? { ...prev, ...r } : r);
    };
    maybe(arrivals)
      .filter((a) => a.stage === 'intake' || a.stage === 'assign')
      .forEach((a) => put({ ...a }));
    const CARRIED_STAGE = { summary: 'progress', approval: 'review', fix: 'fix' };
    maybe(arrivals)
      .filter((a) => a.stage === 'carried')
      .forEach((a) => put({ ...a, stage: CARRIED_STAGE[a.taskStage] ?? 'progress', by: a.owner }));
    maybe(assignedApplicants).forEach((m) => put({ ...m, stage: m.state }));
    maybe(openInquiries.value).forEach((i) => put({
      id: i.personId, name: i.name, gender: employees.find((e) => e.id === i.personId)?.gender,
      minor: employees.find((e) => e.id === i.personId)?.minor,
      stage: 'inquiry', at: waitedShort(i),
      inquiry: i, by: i.by, owner: i.released ? undefined : byFullName(i.by)?.id,
    }));
    const fromStatus = { sent: 'review', returned: 'fix', 'in-progress': 'progress' };
    maybe(employees).forEach((e) => {
      const stage = fromStatus[e.status];
      if (!stage) return;
      put({
        id: e.id, name: e.name, gender: e.gender, minor: e.minor, stage, at: e.at || e.savedAt,
        by: e.by, owner: byFullName(e.by)?.id, person: e,
      });
    });
    maybe(decidedInquiries.value).forEach((i) => {
      const base = { id: i.personId, name: i.name, inquiry: i,
                     gender: employees.find((e) => e.id === i.personId)?.gender,
                     minor: employees.find((e) => e.id === i.personId)?.minor };
      if (i.decision !== 'approved') { put({ ...base, stage: 'done', at: i.decidedAt, by: i.decidedBy }); return; }
      put({ ...base, stage: 'waiting', at: i.decidedAt, by: i.by, owner: byFullName(i.by)?.id });
    });
    return [...out.values()];
  });

  const tilesFor = (list, keys = STAGE_ORDER) => {
    const n = {};
    for (const r of list) n[r.stage] = (n[r.stage] || 0) + 1;
    return [
      { key: '', label: 'All', chip: 'neutral', n: list.length },
      ...keys.map((k) => ({ key: k, chip: DAY_STAGES[k].chip, label: stageTile(k), n: n[k] || 0 })),
    ];
  };

  const inStage = (r, stage) => !stage
    || (STAGE_GROUPS[stage] ? STAGE_GROUPS[stage].includes(r.stage) : r.stage === stage);
  const filterRows = (list, stage, query) => {
    const q = (query || '').trim();
    return list
      .filter((r) => inStage(r, stage)
        && (!q || r.name.includes(q) || String(r.id).includes(q)))
      .slice()
      .sort((a, b) => priorityIndex(a.stage) - priorityIndex(b.stage));
  };
  const countsFor = (list) => {
    const n = {};
    for (const r of list) n[r.stage] = (n[r.stage] || 0) + 1;
    return n;
  };

  return { rows, tilesFor, filterRows, countsFor, stageLabel, stageTile };
}

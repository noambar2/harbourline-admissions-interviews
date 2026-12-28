<!-- Team lead operations: KPI charts, the day table, the team table, assignment panel, bulk assignment and breach approval. -->
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import {
  employees, interviewers, interviewerStatuses, statusGroups,
  needMeta, slaReasons, unassignedReasons, fullName, pairFits, pairWarning,
  waitTargetMin, invitedToday,
  assignedApplicants, assignedStates,
} from '../data/mock.js';
import { useInquiries, asDate } from '../composables/useInquiries.js';
import {
  useDay, assignApplicant, priorityIndex, searchIn,
  DAY_STAGES, STAGE_GROUPS,
} from '../composables/useDay.js';
import { useTeam } from '../composables/useTeam.js';
import { useScope } from '../composables/useScope.js';
import { useOpsView } from '../composables/useOpsView.js';
import { maybe } from '../composables/useMockData.js';
import { refixed } from '../composables/useReview.js';
import Icon from '../components/ui/Icon.vue';
import SelectField from '../components/ui/SelectField.vue';
import PersonIcon from '../components/ui/PersonIcon.vue';
import GenderChip from '../components/ui/GenderChip.vue';
import TitledName from '../components/ui/TitledName.vue';
import StatusChip from '../components/ui/StatusChip.vue';
import DonutChart from '../components/charts/DonutChart.vue';
import BarChart from '../components/charts/BarChart.vue';
import GaugeChart from '../components/charts/GaugeChart.vue';

const props = defineProps({ query: { type: String, default: '' }, reassign: Object });
const emit = defineEmits(['open', 'inquiry', 'profile', 'interviewer']);
const personOf = (m) => m.person ?? employees.find((e) => e.id === m.id) ?? m;

const { open: allInquiries } = useInquiries();
const openInquiries = computed(() => maybe(allInquiries.value));
const team = computed(() => maybe(interviewers));
const DECISIONS = {
  approved: { label: 'Approved', tone: 'success' },
  exempt: { label: 'Waived', tone: 'neutral' },
  defer: { label: 'Deferred', tone: 'error' },
};
const decisionLabel = (i) => DECISIONS[i.decision]?.label || '';
const decisionTone = (i) => DECISIONS[i.decision]?.tone || 'neutral';

const { rows: dayRows, filterRows, countsFor, stageLabel, stageTile } = useDay();
const { isMine, leadName, leadTone, mine: myTeam } = useTeam();

const stageKey = ref('');
const { view, opsViews } = useOpsView();
const owner = ref('');
const dayQuery = ref('');
const { scope } = useScope();
const staffOf = (r) => (r.owner ? team.value.find((i) => i.id === r.owner) : null);
const inScope = (r) => scope.value === 'all' || r.stage === 'inquiry'
  || !staffOf(r) || isMine(staffOf(r));
const DAY_RANGES = [
  { key: '', label: 'All dates' },
  { key: 'today', label: 'Checked in today' },
  { key: 'prev', label: 'From earlier days' },
  { key: 'week', label: 'Over a week' },
];
const dayRange = ref('');
watch(dayRange, (v) => { if (v) stageKey.value = ''; });
const inRange = (r) => {
  const age = r.daysAgo ?? 0;
  if (dayRange.value === 'today') return age === 0;
  if (dayRange.value === 'prev') return age >= 1;
  if (dayRange.value === 'week') return age > 7;
  return true;
};
const ownerScoped = computed(() => (owner.value
  ? dayRows.value.filter((r) => r.owner === owner.value)
  : dayRows.value.filter(inScope)).filter(inRange));
const stageCounts = computed(() => countsFor(ownerScoped.value));
const GROUP_META = [
  { key: 'action', label: 'Needs action', horizontal: false },
  { key: 'flow', label: 'With interviewers', horizontal: true },
];
const CHART_CHIP = { assign: 'info' };
const stageGroups = computed(() => GROUP_META.map((g) => {
  const stages = STAGE_GROUPS[g.key].map((k) => ({
    key: k, chip: CHART_CHIP[k] ?? DAY_STAGES[k].chip, label: stageTile(k), n: stageCounts.value[k] || 0,
  }));
  return { ...g, stages, n: stages.reduce((sum, t) => sum + t.n, 0) };
}));
const backgroundStages = computed(() => STAGE_GROUPS.background.map((k) => ({
  key: k, label: stageTile(k), n: stageCounts.value[k] || 0,
})));
const toggleStage = (key) => { stageKey.value = stageKey.value === key ? '' : key; };
const ACTION_RANK = { inquiry: 0, assignLate: 1, reviewLate: 2, review: 3, assign: 4 };
function dayRank(m) {
  if (m.stage === 'inquiry') return ACTION_RANK.inquiry;
  const late = !!breachOf(m) && !approvedBreach[m.id];
  if (m.stage === 'assign') return late ? ACTION_RANK.assignLate : ACTION_RANK.assign;
  if (m.stage === 'review') return late ? ACTION_RANK.reviewLate : ACTION_RANK.review;
  return 5 + priorityIndex(m.stage);
}
const onIntake = computed(() => stageKey.value === 'intake');
const daySearchHint = computed(() => {
  if (!stageKey.value) return 'Search by full name or applicant ID';
  return searchIn(stageLabel(stageKey.value));
});
const rows = computed(() => filterRows(ownerScoped.value, stageKey.value, dayQuery.value)
  .slice().sort((a, b) => dayRank(a) - dayRank(b)));
const showTeamCol = computed(() => scope.value === 'all'
  || rows.value.some((m) => staffOf(m) && !isMine(staffOf(m))));
const outOfTeam = computed(() => {
  if (!panel.applicant || !rec.value || isMine(rec.value)) return '';
  return need.value?.cert
    ? `No one free in your team is accredited for ${need.value.label}`
    : 'No suitable free interviewer in your team right now';
});
const ownerName = computed(() => {
  const i = interviewers.find((x) => x.id === owner.value);
  return i ? fullName(i) : '';
});
function clearDayFilters() { owner.value = ''; stageKey.value = ''; dayQuery.value = ''; dayRange.value = ''; }
function showFor(id, state) {
  owner.value = id; stageKey.value = state || '';
  view.value = 'day';
}

const stageOf = (m) => ({ label: stageLabel(m.stage), chip: DAY_STAGES[m.stage].chip });
const ownerOf = (m) => (m.owner ? interviewers.find((i) => i.id === m.owner) : null);
function rowAction(m) {
  if (m.stage === 'assign') return { label: 'Assign ›', kind: 'assign' };
  if (m.stage === 'waiting') return { label: 'Reassign ›', kind: 'reassign' };
  if (m.stage === 'inquiry') return { label: 'Inquiry file ›', kind: 'inquiry', id: m.inquiry.id };
  if (m.stage === 'review' || m.stage === 'fix') return { label: 'Review ›', kind: 'open', id: m.id };
  if (m.stage === 'progress') return { label: 'View ›', kind: 'open', id: m.id };
  return null;
}


const panel = reactive({
  kind: null, applicant: null, interviewer: null, recommended: null,
  choice: null, warn: '', reason: '',
});
function recommendFor(m) {
  const cert = needMeta[m.need]?.cert;
  const fit = team.value.filter((i) => (!cert || i.certs.includes(cert))
    && pairFits(m, i) && i.assigned < i.capacity);
  if (!fit.length) return null;
  return [...fit].sort((a, b) => (isMine(b) - isMine(a))
    || (pickRank(a) - pickRank(b))
    || (a.assigned / a.capacity - b.assigned / b.capacity))[0].id;
}
function unfitReason(i) {
  if (!panel.applicant) return '';
  const cert = needMeta[panel.applicant.need]?.cert;
  return [
    pairWarning(panel.applicant, i).replace(/\.$/, ''),
    cert && !i.certs.includes(cert) ? `Not accredited for ${cert}` : '',
  ].filter(Boolean).join(' · ');
}
function openAssign(m) {
  pickQuery.value = '';
  const rec = recommendFor(m);
  Object.assign(panel, {
    kind: rec ? 'assign' : 'decide', applicant: m,
    interviewer: rec, recommended: rec, warn: '', reason: '',
  });
}

const assignRows = computed(() => dayRows.value
  .filter((r) => r.stage === 'assign')
  .slice()
  .sort((a, b) => (b.waited ?? 0) - (a.waited ?? 0)));

const bulk = reactive({ on: false, rec: {}, picks: {}, checked: {}, editing: '', query: '' });
const fitsFor = (m, i) => (!needMeta[m.need]?.cert || i.certs.includes(needMeta[m.need].cert)) && pairFits(m, i);
function planAssignments(list) {
  const extra = {};
  const load = (i) => i.assigned + (extra[i.id] ?? 0);
  const out = {};
  for (const m of list) {
    const fit = team.value.filter((i) => fitsFor(m, i) && load(i) < i.capacity);
    const best = [...fit].sort((a, b) => (isMine(b) - isMine(a))
      || (pickRank(a) - pickRank(b))
      || (load(a) / a.capacity - load(b) / b.capacity))[0];
    out[m.id] = best?.id ?? null;
    if (best) extra[best.id] = load(best) - best.assigned + 1;
  }
  return out;
}
function openBulk() {
  const rec = planAssignments(assignRows.value);
  Object.assign(bulk, {
    on: true, rec, picks: { ...rec }, editing: '', query: '',
    checked: Object.fromEntries(assignRows.value.map((m) => [m.id, !!rec[m.id]])),
  });
}
const byId = (id) => interviewers.find((i) => i.id === id);
const bulkRows = computed(() => {
  const q = bulk.query.trim();
  return assignRows.value.filter((m) => !q || m.name.includes(q) || String(m.id).includes(q));
});
const bulkChecked = computed(() => assignRows.value.filter((m) => bulk.checked[m.id] && bulk.picks[m.id]));
const bulkAllOn = computed(() => {
  const can = bulkRows.value.filter((m) => bulk.picks[m.id]);
  return can.length > 0 && can.every((m) => bulk.checked[m.id]);
});
function toggleBulkAll() {
  const on = !bulkAllOn.value;
  bulkRows.value.forEach((m) => { if (bulk.picks[m.id]) bulk.checked[m.id] = on; });
}
const bulkAdded = computed(() => {
  const add = {};
  bulkChecked.value.forEach((m) => { add[bulk.picks[m.id]] = (add[bulk.picks[m.id]] ?? 0) + 1; });
  return add;
});
const bulkLoad = computed(() => team.value
  .filter((i) => scope.value === 'all' || isMine(i) || bulkAdded.value[i.id])
  .map((i) => ({ key: i.id, label: fullName(i), now: i.assigned, add: bulkAdded.value[i.id] ?? 0, cap: i.capacity, wait: bulkWaitOf(i) }))
  .sort((a, b) => (b.now + b.add) / b.cap - (a.now + a.add) / a.cap));
const bulkFull = computed(() => bulkLoad.value.filter((i) => i.add && i.now + i.add >= i.cap).length);
function bulkReason(m) {
  const i = byId(bulk.picks[m.id]);
  if (!i) return 'No suitable interviewer with quota left';
  if (i.id !== bulk.rec[m.id]) return 'Chosen manually';
  const cert = needMeta[m.need]?.cert;
  return [isMine(i) ? 'From your team' : `From the team of ${leadName(i)}`,
    cert ? `Accredited for ${cert}` : '', groupOf(i).label].filter(Boolean).join(' · ');
}
function bulkWarn(m) {
  const i = byId(bulk.picks[m.id]);
  if (!i) return '';
  const cert = needMeta[m.need]?.cert;
  if (pairWarning(m, i)) return pairWarning(m, i).replace(/\.$/, '');
  if (cert && !i.certs.includes(cert)) return `Not accredited for ${cert}`;
  if (i.assigned + (bulkAdded.value[i.id] ?? 0) > i.capacity) return 'Over the daily quota';
  return '';
}
const bulkEdit = computed(() => assignRows.value.find((m) => m.id === bulk.editing) ?? null);
const bulkQuery = ref('');
function toggleBulkEdit(m) {
  bulkQuery.value = '';
  bulk.editing = bulk.editing === m.id ? '' : m.id;
}
const bulkLoadOf = (i) => i.assigned + (bulkAdded.value[i.id] ?? 0);
const bulkWaitOf = (i) => i.waiting + (bulkAdded.value[i.id] ?? 0);
function bulkUnfit(m, i) {
  const cert = needMeta[m.need]?.cert;
  return [pairWarning(m, i).replace(/\.$/, ''),
    cert && !i.certs.includes(cert) ? `Not accredited for ${cert}` : ''].filter(Boolean).join(' · ');
}
const bulkPickGroups = computed(() => {
  const m = bulkEdit.value;
  if (!m) return [];
  const q = bulkQuery.value.trim();
  const ok = (i) => fitsFor(m, i) && bulkLoadOf(i) < i.capacity;
  const list = team.value
    .filter((i) => !q || fullName(i).includes(q) || String(i.staffNo).includes(q))
    .slice()
    .sort((x, y) => (ok(y) - ok(x)) || (pickRank(x) - pickRank(y))
      || (bulkLoadOf(x) / x.capacity - bulkLoadOf(y) / y.capacity));
  return [
    { key: 'mine', label: 'My team', rows: list.filter(isMine) },
    { key: 'others', label: 'Not in my team', rows: list.filter((i) => !isMine(i)) },
  ].filter((g) => g.rows.length);
});
function bulkPick(m, id) {
  bulk.picks[m.id] = id; bulk.checked[m.id] = !!id; bulk.editing = '';
}
function approveBulk() {
  bulkChecked.value.forEach((m) => assignApplicant(m, bulk.picks[m.id]));
  bulk.on = false;
}
function confirmAssign() {
  if (!panel.applicant || !panel.interviewer) return;
  assignApplicant(panel.applicant, panel.interviewer);
  closePanel();
}
const emitInterviewer = (i) => emit('interviewer', i);
function openReassign(m) {
  pickQuery.value = '';
  Object.assign(panel, {
    kind: 'assign', applicant: m,
    interviewer: m.owner, recommended: recommendFor(m), warn: '', reason: '',
  });
}
function closePanel() { panel.kind = null; }

const who = computed(() => interviewers.find((i) => i.id === panel.interviewer));
const rec = computed(() => interviewers.find((i) => i.id === panel.recommended));
const need = computed(() => (panel.applicant
  ? needMeta[panel.applicant.need] ?? needMeta.regular : null));

const pickQuery = ref('');
const pickFits = (i) => (!need.value?.cert || i.certs.includes(need.value.cert))
  && (!panel.applicant || pairFits(panel.applicant, i)) && i.assigned < i.capacity;
const PICK_ORDER = { free: 0, task: 1, interview: 2, away: 3 };
const pickRank = (i) => PICK_ORDER[interviewerStatuses[i.status].group];
const pickList = computed(() => {
  const q = pickQuery.value.trim();
  return team.value
    .filter((i) => !q || fullName(i).includes(q) || String(i.staffNo).includes(q))
    .slice()
    .sort((a, b) => (pickFits(b) - pickFits(a))
      || (pickRank(a) - pickRank(b))
      || (a.assigned / a.capacity - b.assigned / b.capacity));
});

watch(() => props.reassign, (m) => { if (m) openReassign(m); }, { immediate: true });
const pickGroups = computed(() => [
  { key: 'mine', label: 'My team', rows: pickList.value.filter(isMine) },
  { key: 'others', label: 'Not in my team', rows: pickList.value.filter((i) => !isMine(i)) },
].filter((g) => g.rows.length));

function pick(id) {
  panel.interviewer = id;
  const target = interviewers.find((i) => i.id === id);
  const cert = need.value && need.value.cert;
  const over = target.assigned >= target.capacity;
  const pairWarn = pairWarning(panel.applicant, target);
  if (cert && !target.certs.includes(cert)) panel.warn = `${fullName(target)} is not accredited for ${need.value.label}.`;
  else if (pairWarn) panel.warn = pairWarn;
  else if (over) panel.warn = `${fullName(target)} is over the daily quota (${target.capacity}).`;
  else panel.warn = '';
}

const tick = ref(0);
let clock;
onMounted(() => { clock = setInterval(() => { tick.value += 1; }, 1000); });
onUnmounted(() => clearInterval(clock));
function sinceLabel(i) {
  const total = i.since * 60 + tick.value;
  const two = (n) => String(n).padStart(2, '0');
  return `${two(Math.floor(total / 3600))}:${two(Math.floor((total % 3600) / 60))}:${two(total % 60)}`;
}
const inInterview = (i) => groupOf(i).chip === statusGroups.interview.chip;

const teamQuery = ref('');
const teamStatus = ref('');
const scopeBase = computed(() => (scope.value === 'mine' ? myTeam.value : team.value));
const PULSE_CHIP = { interview: 'mint' };
const pulse = computed(() => Object.keys(statusGroups).map((g) => ({
  key: g, ...statusGroups[g], chip: PULSE_CHIP[g] ?? statusGroups[g].chip,
  n: scopeBase.value.filter((i) => interviewerStatuses[i.status].group === g).length,
})));
function openTeam(status = '') {
  teamStatus.value = status; teamQuery.value = ''; teamPick.value = '';
  view.value = 'team';
}

const teamPick = ref('');
const toggleTeamStatus = (key) => {
  teamStatus.value = teamStatus.value === key ? '' : key;
  if (teamPick.value.startsWith('status:')) teamPick.value = '';
};
const SUB_CHIPS = ['info', 'indigo', 'mint', 'purple', 'orange', 'neutral', 'error', 'success'];
const statusDrill = computed(() => {
  const g = teamStatus.value;
  if (!g) return null;
  const keys = Object.keys(interviewerStatuses).filter((k) => interviewerStatuses[k].group === g);
  if (keys.length < 2) return null;
  const items = keys
    .map((k) => ({ key: k, label: interviewerStatuses[k].label, n: scopeBase.value.filter((i) => i.status === k).length }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n)
    .map((x, idx) => ({ ...x, chip: SUB_CHIPS[idx % SUB_CHIPS.length] }));
  return { label: statusGroups[g].label, items, n: items.reduce((sum, x) => sum + x.n, 0) };
});
const cardFilter = computed(() => {
  if (view.value === 'day') return stageKey.value ? stageTile(stageKey.value) : '';
  const [kind, key] = teamPick.value.split(':');
  if (kind === 'status') return interviewerStatuses[key].label;
  if (kind === 'load') return LOAD_META.find((g) => g.key === key).label;
  if (kind === 'cert') return key === 'none' ? 'No accreditations' : key;
  return teamStatus.value ? statusGroups[teamStatus.value].label : '';
});
function clearCardFilter() {
  if (view.value === 'day') stageKey.value = '';
  else { teamStatus.value = ''; teamPick.value = ''; }
}
const statusItems = computed(() => statusDrill.value?.items ?? pulse.value);
const pickStatus = (key) => (statusDrill.value ? pickTeam(`status:${key}`) : toggleTeamStatus(key));
const statusOn = (key) => (statusDrill.value ? teamPick.value === `status:${key}` : teamStatus.value === key);
const pickTeam = (key) => { teamPick.value = teamPick.value === key ? '' : key; };
const loadOf = (i) => (i.assigned >= i.capacity ? 'full' : i.assigned >= i.capacity * 0.8 ? 'near' : 'room');
const teamPickTest = (i) => {
  const [kind, key] = teamPick.value.split(':');
  if (kind === 'status') return i.status === key;
  if (kind === 'load') return loadOf(i) === key;
  if (kind === 'cert') return key === 'none' ? !(i.certs || []).length : (i.certs || []).includes(key);
  return true;
};
const sumOf = (f) => scopeBase.value.reduce((n, i) => n + f(i), 0);
const LOAD_META = [
  { key: 'full', label: 'Quota full', chip: 'error' },
  { key: 'near', label: 'Near quota', chip: 'orange' },
  { key: 'room', label: 'With room left', chip: 'success' },
];
const quota = computed(() => ({
  assigned: sumOf((i) => i.assigned), capacity: sumOf((i) => i.capacity),
  groups: LOAD_META.map((g) => ({ ...g, n: scopeBase.value.filter((i) => loadOf(i) === g.key).length })),
}));
const CERTS_SHOWN = 5;
const certsOpen = ref(false);
const certsView = computed(() => (certsOpen.value ? certsTop.value
  : certsTop.value.filter((c, idx) => idx < CERTS_SHOWN || c.key === 'cert:none' || c.key === teamPick.value)));
const certsHidden = computed(() => certsTop.value.length - certsView.value.length);
const certsTop = computed(() => {
  const count = {};
  scopeBase.value.forEach((i) => (i.certs || []).forEach((c) => { count[c] = (count[c] || 0) + 1; }));
  const none = scopeBase.value.filter((i) => !(i.certs || []).length).length;
  return [
    ...Object.keys(count).map((c) => ({ key: `cert:${c}`, label: c, n: count[c], chip: 'indigo' }))
      .sort((x, y) => y.n - x.n),
    { key: 'cert:none', label: 'No accreditations', n: none, chip: 'neutral' },
  ];
});

const teamRows = computed(() => {
  const q = teamQuery.value.trim();
  return scopeBase.value.filter((i) =>
    (!teamStatus.value || interviewerStatuses[i.status].group === teamStatus.value)
    && teamPickTest(i)
    && (!q || fullName(i).includes(q) || String(i.staffNo).includes(q)));
});

const full = ref(false);

function onEsc(e) {
  if (e.key !== 'Escape') return;
  if (sla.open) sla.open = false;
  else if (panel.kind) closePanel();
  else if (full.value) full.value = false;
}
onMounted(() => window.addEventListener('keydown', onEsc));
onUnmounted(() => window.removeEventListener('keydown', onEsc));

const statusOf = (i) => interviewerStatuses[i.status];
const groupOf = (i) => statusGroups[statusOf(i).group];

function breachOf(m) {
  if (m.inquiry) return null;
  if (m.waited !== null && m.waited !== undefined) {
    const over = m.waited - waitTargetMin;
    if (over <= 0) return null;
    return over === 1 ? '1 minute over' : `${over} min over`;
  }
  if (m.sla !== null && m.sla !== undefined && m.sla < 0) {
    const days = -m.sla;
    return days === 1 ? '1 day over' : `${days} days over`;
  }
  return null;
}

const approvedBreach = reactive({});
const SLA_WAIT = 'Approve handling-time breach';
const SLA_DUE = 'Approve target-date breach';
const sla = reactive({ open: false, reason: slaReasons[0], row: null, label: '', title: SLA_WAIT });
function openSla(row, label, title) {
  sla.row = row; sla.label = label; sla.title = title || SLA_WAIT;
  sla.reason = slaReasons[0]; sla.open = true;
}
function approveSla() {
  if (sla.row) approvedBreach[sla.row.id] = sla.reason;
  sla.open = false;
}

</script>

<template>
  <div class="ops-screen">

    <div v-if="view === 'day'" class="ops-kpis" :class="{ 'is-filtered': stageKey }">
      <template v-for="(g, gi) in stageGroups" :key="g.key">
        <section class="card ops-kpi" :aria-label="g.label">
          <div class="ops-kpi__head">
            <h3 class="ops-kpi__title">{{ g.label }} <span class="ops-kpi__n ltr">{{ g.n }}</span></h3>
            <button v-if="g.key === 'action'" class="ui-btn ui-btn-primary btn-sm ops-kpi__go"
                    :disabled="!assignRows.length" @click="openBulk">
              Assign now
            </button>
          </div>
          <BarChart :horizontal="g.horizontal" class="ops-kpi__chart" :items="g.stages" :selected="stageKey"
                    :label="`${g.label} by stage`" @pick="toggleStage" />
        </section>

        <section v-if="gi === 0" class="card ops-kpi" aria-label="Interviewer status">
          <div class="ops-kpi__head">
            <h3 class="ops-kpi__title">Interviewers</h3>
            <button class="link-plain" @click="openTeam()">Full list ›</button>
          </div>
          <div class="ops-crew">
            <DonutChart :items="pulse" label="Interviewers by status" @pick="openTeam">
              <span class="ltr">{{ scopeBase.length }}</span>
            </DonutChart>
            <div class="ops-legend ops-legend--col">
              <button v-for="f in pulse" :key="f.key" type="button" class="ops-leg stage-tone" :class="`kpi--${f.chip}`"
                      :title="`Show interviewers with status ${f.label}`" @click="openTeam(f.key)">
                <span class="ops-leg__dot" aria-hidden="true"></span>
                <span class="ops-leg__n ltr">{{ f.n }}</span>{{ f.label }}
              </button>
            </div>
          </div>
        </section>
      </template>
    </div>

    <div v-if="view === 'team'" class="ops-kpis ops-kpis--team">
      <section class="card ops-kpi" aria-label="Interviewer status">
        <div class="ops-kpi__head">
          <h3 class="ops-kpi__title">Status<template v-if="statusDrill"> · {{ statusDrill.label }}</template></h3>
          <button v-if="teamStatus || teamPick" class="link-plain" @click="teamStatus = ''; teamPick = ''">
            {{ statusDrill ? '‹ All statuses' : 'Clear filter' }}
          </button>
        </div>
        <div class="ops-crew">
          <DonutChart :items="statusItems" :label="statusDrill ? `${statusDrill.label} by status` : 'Interviewers by status'" @pick="pickStatus">
            <span class="ltr">{{ statusDrill ? statusDrill.n : scopeBase.length }}</span>
          </DonutChart>
          <div class="ops-legend" :class="{ 'ops-legend--col': statusItems.length <= 4, 'ops-legend--two': statusItems.length > 4 }">
            <button v-for="f in statusItems" :key="f.key" type="button" class="ops-leg stage-tone"
                    :class="[`kpi--${f.chip}`, { 'is-on': statusOn(f.key) }]"
                    :aria-pressed="statusOn(f.key)" @click="pickStatus(f.key)">
              <span class="ops-leg__dot" aria-hidden="true"></span>
              <span class="ops-leg__n ltr">{{ f.n }}</span>{{ f.label }}
            </button>
          </div>
        </div>
      </section>
      <section class="card ops-kpi" aria-label="Daily quota used">
        <div class="ops-kpi__head"><h3 class="ops-kpi__title">Daily quota used</h3></div>
        <div class="ops-crew ops-gauge">
          <GaugeChart :value="quota.assigned" :max="quota.capacity" label="Assigned out of the team’s daily quota" />
          <div class="ops-legend ops-legend--col">
            <button v-for="g in quota.groups" :key="g.key" type="button" class="ops-leg stage-tone"
                    :class="[`kpi--${g.chip}`, { 'is-on': teamPick === `load:${g.key}` }]" @click="pickTeam(`load:${g.key}`)">
              <span class="ops-leg__dot" aria-hidden="true"></span>
              <span class="ops-leg__n ltr">{{ g.n }}</span>{{ g.label }}
            </button>
          </div>
        </div>
      </section>

      <section class="card ops-kpi" aria-label="Accreditations">
        <div class="ops-kpi__head"><h3 class="ops-kpi__title">Team accreditations</h3></div>
        <div class="ops-certs" :class="{ 'is-filtered': teamPick.startsWith('cert:') }">
          <button v-for="c in certsView" :key="c.key" type="button" class="ops-cert stage-tone"
                  :class="[`kpi--${c.chip}`, { 'is-on': teamPick === c.key }]"
                  :aria-pressed="teamPick === c.key" @click="pickTeam(c.key)">
            {{ c.label }}<span class="ops-cert__n ltr">{{ c.n }}</span>
          </button>
          <button v-if="certsHidden || certsOpen" type="button" class="link-plain ops-certs__more" @click="certsOpen = !certsOpen">
            <template v-if="certsOpen">Less</template>
            <template v-else><span class="ltr">{{ certsHidden }}</span> more ›</template>
          </button>
        </div>
      </section>
    </div>

    <section class="card ops-table-card" :class="[view === 'team' ? 'ops-team' : 'ops-day', { 'card--full': full }]">
      <div class="vsec__head">
        <div class="tabs ops-tabs" role="tablist" aria-label="Table shown">
          <button v-for="v in opsViews" :key="v.key" type="button" class="tabs__opt" role="tab"
                  :aria-selected="view === v.key" :class="{ 'is-on': view === v.key }"
                  @click="view = v.key">{{ v.label }}</button>
        </div>
        <span v-if="view === 'day'" class="muted ops-tabs__sum">{{ dayRows.length }} checked in of {{ invitedToday }} invited
          <template v-for="t in backgroundStages" :key="t.key">
            · <button type="button" class="link-plain ops-tabs__stage" :class="{ 'is-on': stageKey === t.key }"
                      :aria-pressed="stageKey === t.key" :title="`Show ${t.label} in the table`"
                      @click="toggleStage(t.key)"><span class="ltr">{{ t.n }}</span> {{ t.label.toLowerCase() }}</button>
          </template>
        </span>
        <span v-else class="muted ops-tabs__sum">{{ scopeBase.length }} {{ scope === 'mine' ? 'in my team' : 'in all teams' }}</span>
        <button v-if="cardFilter" type="button" class="filter-clear" :title="`Clear filter: ${cardFilter}`" @click="clearCardFilter">
          {{ cardFilter }}<Icon name="close" :size="14" />
        </button>
        <template v-if="view === 'day'">
          <label class="search day-range" :class="{ 'is-on': dayRange }">
            <Icon name="calendar" :size="18" />
            <SelectField v-model="dayRange" bare aria-label="Filter by check-in date"
                         :options="DAY_RANGES.map((r) => ({ value: r.key, label: r.label }))" />
          </label>
          <label class="search day-search">
            <Icon name="search" />
            <input v-model="dayQuery" type="search" :placeholder="daySearchHint"
                   :aria-label="daySearchHint" />
            <button v-if="dayQuery" class="search__clear" aria-label="Clear"
                    @click.prevent="dayQuery = ''"><Icon name="close" :size="18" /></button>
          </label>
        </template>
        <label v-else class="search team-search">
          <Icon name="search" />
          <input v-model="teamQuery" type="search" placeholder="Search by full name or staff no."
                 aria-label="Search interviewers" />
          <button v-if="teamQuery" class="search__clear" aria-label="Clear"
                  @click.prevent="teamQuery = ''"><Icon name="close" :size="18" /></button>
        </label>
        <button class="ui-btn ui-icon-btn card__full" :aria-label="full ? 'Close' : 'Expand to full screen'"
                @click="full = !full">
          <Icon :name="full ? 'close' : 'expand'" :size="16" />
        </button>
      </div>

      <template v-if="view === 'day'">
      <div v-if="owner" class="task-filters">
        <StatusChip :label="`Interviewer: ${ownerName}`" tone="info" />
        <button class="link-plain" @click="owner = ''">Clear filter</button>
      </div>

      <div class="table-wrap">
        <table v-if="rows.length" class="table">
          <thead>
            <tr>
              <th>Full name</th><th>Applicant ID</th>
              <th title="Check-in time, with the time elapsed since then below it">Time</th>
              <th v-if="!onIntake">Interviewer</th>
              <th v-if="showTeamCol">Team</th>
              <th>Interview type</th>
              <th>Flags</th>
              <th>Overrun</th>
              <th>Status</th>
              <th v-if="onIntake">Current desk</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in rows" :key="m.id" :class="{ 'row--inquiry': m.stage === 'inquiry' }">
              <td>
                <button class="link-cell" :title="`Open profile of ${m.name}`"
                        @click="$emit('profile', personOf(m))"><strong>{{ m.name }}</strong></button>
              </td>
              <td><span class="ltr">{{ m.id }}</span></td>
              <td>
                <span class="ltr">{{ m.at }}</span>
                <span v-if="m.waited !== null && m.waited !== undefined" class="status-detail"
                      :title="`Since check-in ${m.at} until now`">{{ m.waited }} min handling</span>
              </td>
              <td v-if="!onIntake">
                <button v-if="ownerOf(m)" class="link-cell" :title="`Open page of ${ownerOf(m).name}`"
                        @click="emitInterviewer(ownerOf(m))"><TitledName :person="ownerOf(m)" /></button>
                <span v-else-if="m.by">{{ m.by }}</span>
                <span v-else class="muted">-</span>
              </td>
              <td v-if="showTeamCol" class="cell-nowrap">
                <StatusChip v-if="staffOf(m)" :label="isMine(staffOf(m)) ? 'My team' : leadName(staffOf(m))"
                            :tone="leadTone(staffOf(m))" />
                <span v-else class="muted">-</span>
              </td>
              <td class="cell-nowrap">
                <span v-if="m.need">{{ needMeta[m.need].label }}</span>
                <span v-else class="muted">-</span>
              </td>
              <td>
                <span class="tag-row">
                  <span v-for="t in (m.tags || [])" :key="t" class="tag">{{ t }}</span>
                  <template v-if="m.inquiry">
                    <span v-for="t in m.inquiry.types" :key="t" class="tag">{{ t }}</span>
                  </template>
                  <span v-if="!(m.tags || []).length && !m.inquiry" class="muted">-</span>
                </span>
              </td>
              <td>
                <button v-if="breachOf(m) && !approvedBreach[m.id]" class="ui-chip ui-chip-error chip-btn"
                        :title="`Approve the handling-time breach for ${m.name}`" @click="openSla(m, breachOf(m), SLA_WAIT)">{{ breachOf(m) }} ›</button>
                <StatusChip v-else-if="approvedBreach[m.id]" :label="`Approved · ${approvedBreach[m.id]}`" tone="success" />
                <span v-else class="muted">-</span>
              </td>
              <td>
                <template v-if="m.stage === 'done' && m.inquiry && m.inquiry.status === 'decided'">
                  <StatusChip :label="decisionLabel(m.inquiry)" :tone="decisionTone(m.inquiry)" />
                  <span v-if="m.inquiry.deferDate" class="status-detail">
                    Returns <span class="ltr">{{ asDate(m.inquiry.deferDate) }}</span>
                  </span>
                </template>
                <template v-else>
                  <StatusChip :label="stageOf(m).label" :tone="stageOf(m).chip" />
                  <span v-if="m.stage === 'review' && refixed[m.id]" class="status-detail status-detail--refix">
                    <Icon name="rotate" :size="14" />Back from fixes
                  </span>
                </template>
              </td>
              <td v-if="onIntake" class="cell-nowrap">
                <span v-if="m.desk">{{ m.desk }}</span>
                <span v-else class="muted">-</span>
              </td>
              <td class="cell-end">
                <button v-if="rowAction(m)" class="link-plain"
                        @click="rowAction(m).kind === 'assign' ? openAssign(m)
                          : rowAction(m).kind === 'reassign' ? openReassign(m)
                          : rowAction(m).kind === 'inquiry' ? $emit('inquiry', rowAction(m).id)
                          : $emit('open', rowAction(m).id)">{{ rowAction(m).label }}</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="!rows.length" class="empty">
          {{ dayRows.length ? 'No applicant matches the filter.' : 'No applicants have checked in yet today.' }}
        </div>
      </div>
      </template>

      <template v-else>
      <div class="table-wrap">
        <table v-if="teamRows.length" class="table">
          <thead>
            <tr>
              <th>Interviewer</th>
              <th v-if="scope === 'all'">Team lead</th>
              <th>Applicant</th><th>Waiting</th><th>Done</th><th>Total assigned</th>
              <th>Open tasks</th><th>Time in current status</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="i in teamRows" :key="i.id" class="is-clickable" @click="emitInterviewer(i)">
              <td>
                <span class="who-line">
                  <PersonIcon :gender="i.gender" />
                  <span class="who-stack">
                    <strong>{{ fullName(i) }}</strong>
                    <span class="muted ltr">{{ i.staffNo }}</span>
                  </span>
                </span>
              </td>
              <td v-if="scope === 'all'" class="cell-nowrap">
                <StatusChip :label="isMine(i) ? 'My team' : leadName(i)" :tone="leadTone(i)" />
              </td>
              <td>
                <button v-if="inInterview(i) && i.current" class="link-cell"
                        :title="`Open profile of ${i.current.name}`"
                        @click.stop="$emit('profile', i.current)">
                  <span class="who-stack">
                    <strong>{{ i.current.name }}</strong>
                    <span class="muted ltr">{{ i.current.id }}</span>
                  </span>
                </button>
                <span v-else class="muted">-</span>
              </td>
              <td>{{ i.waiting }}</td>
              <td>{{ i.done }}</td>
              <td :class="{ 'is-late': i.assigned >= i.capacity }">
                <button class="num-link" @click.stop="showFor(i.id)">{{ i.assigned }}</button>/{{ i.capacity }}
              </td>
              <td>{{ i.openTasks }}</td>
              <td><span class="ltr">{{ sinceLabel(i) }}</span></td>
              <td><StatusChip :label="statusOf(i).label" :tone="groupOf(i).chip" /></td>
            </tr>
          </tbody>
        </table>
        <div v-else class="empty">
          <template v-if="!team.length">No interviewers on shift.</template>
          <template v-else-if="!scopeBase.length">No interviewers in your team. You can build it in Resources.</template>
          <template v-else>No interviewer matches the filter.</template>
        </div>
      </div>
      </template>
    </section>

    <div v-if="full" class="panel-scrim panel-scrim--full" @click="full = false"></div>

    <div v-if="panel.kind" class="panel-scrim" @click.self="closePanel">
      <aside class="panel" role="dialog" aria-modal="true">
        <div class="vsec__head">
          <h3 class="section-title">
            {{ panel.kind === 'who' ? 'Interviewer details' : panel.kind === 'decide' ? 'Decision needed' : 'Assign applicant' }}
          </h3>
          <button class="modal__close" aria-label="Close" @click="closePanel"><Icon name="close" :size="18" /></button>
        </div>

        <template v-if="panel.kind === 'assign'">
          <div class="panel__who">
            <span class="who-line">
              <span class="panel__who-name">
                <strong>{{ panel.applicant.name }}</strong>
                <span class="muted ltr">{{ panel.applicant.id }}</span>
              </span>
            </span>
            <span v-if="panel.applicant.waited != null" class="panel__waited">
              <span>Checked in at <span class="ltr">{{ panel.applicant.at }}</span> ·
                {{ panel.applicant.waited }} min handling</span>
              <StatusChip v-if="breachOf(panel.applicant)" :label="breachOf(panel.applicant)" tone="error" />
            </span>
          </div>
          <div class="panel__chips">
            <GenderChip v-if="panel.applicant.gender" :gender="panel.applicant.gender" />
            <StatusChip :label="`Interview type: ${need.short}`" :tone="need.tone" />
            <span v-for="t in panel.applicant.tags" :key="t" class="tag">{{ t }}</span>
          </div>

          <template v-if="rec">
            <h4 class="brief-group__title">System recommendation</h4>
            <button type="button" class="rec-card" :class="{ 'is-on': panel.interviewer === panel.recommended }"
                    @click="pick(panel.recommended)">
              <span class="rec__head">
                <span class="who-line"><PersonIcon :gender="rec.gender" :size="20" />
                  <TitledName :person="rec" /></span>
                <StatusChip :label="groupOf(rec).label" :tone="groupOf(rec).chip" />
              </span>
              <span v-if="outOfTeam" class="rec__why rec__why--out">
                <Icon name="info" :size="14" />{{ outOfTeam }}
              </span>
              <span class="rec__why">
                Why recommended:
                <template v-if="isMine(rec)">From your team</template>
                <template v-else>From the team of {{ leadName(rec) }}</template>
                <template v-if="need.cert"> · Accredited for {{ need.label }}</template>
                · <span class="ltr">{{ rec.assigned }}/{{ rec.capacity }}</span> assignments today
                · {{ rec.certs.length }} accreditations
              </span>
            </button>
          </template>

          <div class="pick-head">
            <h4 class="brief-group__title">Choose manually <span class="muted">({{ pickList.length }})</span></h4>
            <label class="search pick-search">
              <Icon name="search" />
              <input v-model="pickQuery" type="search" placeholder="Search interviewers in all teams"
                     aria-label="Search interviewers in all teams" />
              <button v-if="pickQuery" class="search__clear" aria-label="Clear"
                      @click.prevent="pickQuery = ''"><Icon name="close" :size="18" /></button>
            </label>
          </div>
          <div v-for="g in pickGroups" :key="g.key" class="pick-sec">
            <div class="pick-group">{{ g.label }} <span class="muted">({{ g.rows.length }})</span></div>
            <ul class="pick-list">
              <li v-for="i in g.rows" :key="i.id">
                <button class="pick" :class="{ 'is-on': panel.interviewer === i.id, 'is-unfit': !!unfitReason(i) }"
                        @click="pick(i.id)">
                  <span class="pick__row">
                    <span class="pick__name">
                      <PersonIcon :gender="i.gender" :size="20" /><TitledName :person="i" />
                    </span>
                    <StatusChip :label="statusOf(i).label" :tone="groupOf(i).chip" />
                    <span class="pick__load" :title="`Assigned today: ${i.assigned} applicants of a quota of ${i.capacity}`">
                      <span class="ltr">{{ i.assigned }}/{{ i.capacity }}</span>
                      <small>assignments today</small>
                    </span>
                  </span>
                  <span v-if="unfitReason(i)" class="pick__why">
                    <StatusChip label="Not suitable for this applicant" tone="error" />
                    <span class="muted">{{ unfitReason(i) }}</span>
                  </span>
                </button>
              </li>
            </ul>
          </div>
          <div v-if="!pickList.length" class="empty">No interviewer matches the search.</div>

          <div v-if="panel.warn" class="warn-box"><Icon name="danger" :size="16" />Note: {{ panel.warn }}</div>

          <div class="form-actions">
            <button class="ui-btn ui-btn-secondary" @click="closePanel">Cancel</button>
            <button class="ui-btn ui-btn-primary" @click="confirmAssign">Confirm assignment</button>
          </div>
        </template>

        <template v-else-if="panel.kind === 'decide'">
          <div class="panel__who">
            <span class="who-line">
              <span class="panel__who-name">
                <strong>{{ panel.applicant.name }}</strong>
                <span class="muted ltr">{{ panel.applicant.id }}</span>
              </span>
            </span>
          </div>
          <div class="panel__chips">
            <GenderChip v-if="panel.applicant.gender" :gender="panel.applicant.gender" />
            <StatusChip :label="`Interview type: ${need.short}`" :tone="need.tone" />
            <span v-for="t in panel.applicant.tags" :key="t" class="tag">{{ t }}</span>
          </div>
          <div class="warn-box">
            <Icon name="danger" :size="16" />
            The applicant needs {{ need.label }}, and no interviewer meets the set conditions. What is your decision?
          </div>
          <label class="field"><span class="field__label">Reason</span>
            <SelectField v-model="panel.reason" :options="unassignedReasons" /></label>
          <div class="form-actions form-actions--stack">
            <button class="ui-btn ui-btn-secondary" @click="closePanel">Defer to a later date</button>
            <button class="ui-btn ui-btn-outline-danger" @click="closePanel">Waive the interview</button>
          </div>
        </template>

        <template v-else>
          <div class="panel__who">
            <span class="who-line"><PersonIcon :gender="who.gender" :size="20" /><TitledName :person="who" /></span>
            <StatusChip :label="groupOf(who).label" :tone="groupOf(who).chip" />
          </div>
          <dl class="brief-fields--grid panel__facts">
            <div class="brief-field"><dt>Current status</dt><dd>{{ statusOf(who).label }} · {{ who.since }} min</dd></div>
            <div class="brief-field"><dt>Average interviews a day</dt><dd>{{ who.avgPerDay }}</dd></div>
            <div class="brief-field"><dt>Daily quota</dt><dd>{{ who.assigned }}/{{ who.capacity }}</dd></div>
            <div class="brief-field"><dt>Contract end</dt><dd><span class="ltr">{{ who.contractEnd }}</span></dd></div>
          </dl>
          <h4 class="brief-group__title">Their applicants <span class="muted">({{ assignedApplicants.filter((m) => m.owner === who.id).length }})</span></h4>
          <ul class="mini-list">
            <li v-for="m in assignedApplicants.filter((x) => x.owner === who.id)" :key="m.id">
              <span><strong>{{ m.name }}</strong> <span class="muted ltr">{{ m.id }}</span></span>
              <StatusChip :label="assignedStates[m.state].label" :tone="assignedStates[m.state].chip" />
            </li>
          </ul>

          <h4 class="brief-group__title">Accreditations</h4>
          <span class="tag-row">
            <span v-for="c in who.certs" :key="c" class="tag">{{ c }}</span>
            <span v-if="!who.certs.length" class="muted">No accreditations</span>
          </span>
        </template>
      </aside>
    </div>

    <div v-if="bulk.on" class="modal-scrim modal-scrim--bulk" @click.self="bulk.on = false">
      <div class="modal modal--bulk" role="dialog" aria-modal="true" aria-label="Assign applicants">
        <div class="bulk__head">
          <h3 class="section-title">Assign applicants <span class="muted ltr">{{ assignRows.length }}</span></h3>
          <label class="search bulk__search">
            <Icon name="search" />
            <input v-model="bulk.query" type="search" placeholder="Search by full name or applicant ID"
                   aria-label="Search applicants" />
          </label>
          <button class="modal__close" aria-label="Close" @click="bulk.on = false"><Icon name="close" :size="18" /></button>
        </div>
        <div class="bulk__body">
          <div class="table-wrap bulk__table" :class="{ 'is-editing': bulkEdit }">
            <table class="table">
              <thead><tr>
                <th class="bulk__check"><input type="checkbox" :checked="bulkAllOn" aria-label="Select all" @change="toggleBulkAll" /></th>
                <th>Full name</th><th>Interview type</th><th>Interviewer and why recommended</th><th></th>
              </tr></thead>
              <tbody>
                <tr v-for="m in bulkRows" :key="m.id" :class="{ 'bulk__off': !bulk.checked[m.id], 'bulk__editing': bulk.editing === m.id }">
                  <td class="bulk__check"><input v-model="bulk.checked[m.id]" type="checkbox" :disabled="!bulk.picks[m.id]"
                                                 :aria-label="`Assign ${m.name}`" /></td>
                  <td class="bulk__name">
                    <div class="bulk__person">
                      <PersonIcon :gender="m.gender" :size="18" />
                      <div>
                        <strong>{{ m.name }}</strong><span class="muted ltr">{{ m.id }}</span>
                        <span v-if="breachOf(m)" class="bulk__warn"><Icon name="danger" :size="14" />{{ breachOf(m) }}</span>
                      </div>
                    </div>
                  </td>
                  <td><StatusChip :label="(needMeta[m.need] ?? needMeta.regular).short" :tone="(needMeta[m.need] ?? needMeta.regular).tone" /></td>
                  <td>
                    <span v-if="byId(bulk.picks[m.id])" class="who-line">
                      <PersonIcon :gender="byId(bulk.picks[m.id]).gender" :size="18" />
                      <TitledName :person="byId(bulk.picks[m.id])" />
                    </span>
                    <span v-else class="muted">No recommendation</span>
                    <span class="bulk__why">{{ bulkReason(m) }}</span>
                    <span v-if="bulkWarn(m)" class="bulk__warn"><Icon name="danger" :size="14" />{{ bulkWarn(m) }}</span>
                  </td>
                  <td class="td-actions">
                    <button v-if="bulk.rec[m.id] && bulk.picks[m.id] !== bulk.rec[m.id]" class="link-plain"
                            @click="bulkPick(m, bulk.rec[m.id])">Back to recommendation</button>
                    <button class="link-plain" :aria-pressed="bulk.editing === m.id" @click="toggleBulkEdit(m)">
                      {{ bulk.editing === m.id ? 'Close' : bulk.picks[m.id] ? 'Change' : 'Choose' }}</button>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-if="!bulkRows.length" class="empty">No applicant matches the search.</div>
          </div>
          <aside v-if="bulkEdit" class="bulk__side bulk__side--edit" aria-label="Change interviewer">
            <div class="bulk__side-head">
              <h4 class="brief-group__title">Change interviewer for {{ bulkEdit.name }}</h4>
              <button class="link-plain" @click="bulk.editing = ''">Back to team state ›</button>
            </div>
            <template v-if="byId(bulk.rec[bulkEdit.id])">
              <h4 class="brief-group__title">System recommendation</h4>
              <button type="button" class="rec-card" :class="{ 'is-on': bulk.picks[bulkEdit.id] === bulk.rec[bulkEdit.id] }"
                      @click="bulkPick(bulkEdit, bulk.rec[bulkEdit.id])">
                <span class="rec__head">
                  <span class="who-line"><PersonIcon :gender="byId(bulk.rec[bulkEdit.id]).gender" :size="20" />
                    <TitledName :person="byId(bulk.rec[bulkEdit.id])" /></span>
                  <StatusChip :label="groupOf(byId(bulk.rec[bulkEdit.id])).label" :tone="groupOf(byId(bulk.rec[bulkEdit.id])).chip" />
                </span>
                <span class="rec__why">
                  <template v-if="isMine(byId(bulk.rec[bulkEdit.id]))">From your team</template>
                  <template v-else>From the team of {{ leadName(byId(bulk.rec[bulkEdit.id])) }}</template>
                  <template v-if="needMeta[bulkEdit.need]?.cert"> · Accredited for {{ needMeta[bulkEdit.need].cert }}</template>
                  · <span class="ltr">{{ bulkLoadOf(byId(bulk.rec[bulkEdit.id])) }}/{{ byId(bulk.rec[bulkEdit.id]).capacity }}</span> after confirming
                </span>
              </button>
            </template>
            <div class="pick-head">
              <h4 class="brief-group__title">Choose manually</h4>
              <label class="search pick-search">
                <Icon name="search" />
                <input v-model="bulkQuery" type="search" placeholder="Search interviewers" aria-label="Search interviewers in all teams" />
              </label>
            </div>
            <div v-for="g in bulkPickGroups" :key="g.key" class="pick-sec">
              <div class="pick-group">{{ g.label }} <span class="muted">({{ g.rows.length }})</span></div>
              <ul class="pick-list">
                <li v-for="i in g.rows" :key="i.id">
                  <button class="pick" :class="{ 'is-on': bulk.picks[bulkEdit.id] === i.id, 'is-unfit': !!bulkUnfit(bulkEdit, i) }"
                          @click="bulkPick(bulkEdit, i.id)">
                    <span class="pick__row">
                      <span class="pick__name"><PersonIcon :gender="i.gender" :size="20" /><TitledName :person="i" /></span>
                      <StatusChip :label="statusOf(i).label" :tone="groupOf(i).chip" />
                      <span class="pick__load"><span class="ltr">{{ bulkWaitOf(i) }}</span><small>Waiting</small></span>
                      <span class="pick__load pick__load--next"><span class="ltr">{{ bulkLoadOf(i) }}/{{ i.capacity }}</span><small>Quota</small></span>
                    </span>
                    <span v-if="bulkUnfit(bulkEdit, i)" class="pick__why">
                      <StatusChip label="Not suitable for this applicant" tone="error" />
                      <span class="muted">{{ bulkUnfit(bulkEdit, i) }}</span>
                    </span>
                  </button>
                </li>
              </ul>
            </div>
            <div v-if="!bulkPickGroups.length" class="empty">No interviewer matches the search.</div>
            <div v-if="bulkWarn(bulkEdit)" class="warn-box"><Icon name="danger" :size="16" />Note: {{ bulkWarn(bulkEdit) }}</div>
          </aside>
          <aside v-else class="bulk__side" aria-label="Team state after confirming">
            <h4 class="brief-group__title">Team state after confirming</h4>
            <table v-if="bulkLoad.length" class="bulk__state">
              <thead><tr><th>Interviewer</th><th>added</th><th>Quota</th><th>Waiting</th></tr></thead>
              <tbody>
                <tr v-for="i in bulkLoad" :key="i.key" :class="{ 'bulk__same': !i.add }">
                  <td>{{ i.label }}</td>
                  <td><span v-if="i.add" class="bulk__plus ltr">+{{ i.add }}</span></td>
                  <td :class="{ 'bulk__full': i.now + i.add >= i.cap }"><span class="ltr">{{ i.now + i.add }}/{{ i.cap }}</span></td>
                  <td><span class="ltr">{{ i.wait }}</span></td>
                </tr>
              </tbody>
            </table>
          </aside>
        </div>
        <div class="bulk__foot">
          <span class="muted">Selected <strong class="ltr">{{ bulkChecked.length }}</strong> of <span class="ltr">{{ assignRows.length }}</span>
            <template v-if="bulkFull"> · <span class="ltr">{{ bulkFull }}</span> interviewers will reach full quota</template></span>
          <div class="form-actions">
            <button class="ui-btn ui-btn-secondary" @click="bulk.on = false">Cancel</button>
            <button class="ui-btn ui-btn-primary" :disabled="!bulkChecked.length" @click="approveBulk">
              Confirm <span class="ltr">{{ bulkChecked.length }}</span> assignments
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="sla.open" class="modal-scrim" @click.self="sla.open = false">
      <div class="modal modal--sm" role="dialog" aria-modal="true">
        <h3 class="section-title">{{ sla.title }}</h3>
        <p class="muted" v-if="sla.row">
          {{ sla.row.name }} <span class="page-head__sep"></span> {{ sla.label }}
        </p>
        <label class="field"><span class="field__label">Reason for approval</span>
          <SelectField v-model="sla.reason" :options="slaReasons" /></label>
        <div class="form-actions">
          <button class="ui-btn ui-btn-secondary" @click="sla.open = false">Cancel</button>
          <button class="ui-btn ui-btn-primary" @click="approveSla">Approve breach</button>
        </div>
      </div>
    </div>
  </div>
</template>

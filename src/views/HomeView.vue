<!-- Home: the interviewer task list, or the team lead operations screen. -->
<script setup>
import { ref, computed, inject } from 'vue';
import {
  employees, noShows, upcoming, interviewers, interviewer, lead, fullName, steps, planAlerts,
} from '../data/mock.js';
import { useRole } from '../composables/useRole.js';
import { useScope } from '../composables/useScope.js';
import { useNow } from '../composables/useNow.js';
import { useOpsView } from '../composables/useOpsView.js';

const { myLook, myLooks } = useOpsView();
const narrow = inject('narrow', ref(false));
import { maybe } from '../composables/useMockData.js';
import { useDay, DAY_STAGES, MY_STAGES, STAGE_STATUS, searchIn } from '../composables/useDay.js';
import { interviewerNotice } from '../composables/useInquiries.js';
import Icon from '../components/ui/Icon.vue';
import SelectField from '../components/ui/SelectField.vue';
import BarChart from '../components/charts/BarChart.vue';
import GaugeChart from '../components/charts/GaugeChart.vue';

const resourceDue = computed(() => maybe(planAlerts).find((a) => a.due) ?? null);
import OpsBar from '../components/layout/OpsBar.vue';
import LeadOpsView from './LeadOpsView.vue';
import StatusChip from '../components/ui/StatusChip.vue';

const props = defineProps({ recentIds: Array, reassign: Object });
const emit = defineEmits(['open', 'resources', 'inquiry', 'profile', 'interviewer']);

const query = ref('');
const { now, dayName, dateLabel, timeLabel } = useNow();
const greeting = computed(() => {
  const h = now.value.getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 18) return 'Good afternoon';
  return 'Good evening';
});
const byId = (id) => employees.find((e) => e.id === id);

const { isLead } = useRole();
const firstName = computed(() => (isLead.value ? lead : interviewer).name.split(' ')[0]);
const { scope, scopes } = useScope();

const { rows: dayRows, tilesFor, filterRows, stageLabel } = useDay();

const registry = computed(() => {
  const out = new Map();
  const put = (p) => out.set(p.id, { ...(out.get(p.id) || {}), ...p });
  employees.forEach(put);
  noShows.forEach(put);
  upcoming.forEach(put);
  dayRows.value.forEach((r) => {
    if (out.has(r.id)) return;
    out.set(r.id, {
      id: r.id, name: r.name, gender: r.gender, minor: r.minor,
      status: STAGE_STATUS[r.stage] ?? 'not-done',
    });
  });
  return [...out.values()];
});
const dayById = computed(() => new Map(dayRows.value.map((r) => [r.id, r])));
const staffName = (r) => {
  const who = r.owner && interviewers.find((i) => i.id === r.owner);
  return who ? fullName(who) : (r.by || '');
};
function arrivalNote(at) {
  if (/^\d{1,2}:\d{2}$/.test(at || '')) return `Checked in ${at}`;
  if (/^\d{1,2}\/\d{1,2}/.test(at || '')) return `From ${at}`;
  return '';
}
function placeOf(e) {
  const r = dayById.value.get(e.id);
  if (r) {
    const meta = DAY_STAGES[r.stage];
    const who = staffName(r);
    const notes = [arrivalNote(r.at)];
    if (r.stage === 'review' && who) notes.push(`Interview of ${who}`);
    return {
      order: 0, when: 'Invited today',
      label: meta.where + (meta.staff && who ? ` ${who}` : ''),
      tone: meta.chip,
      note: notes.filter(Boolean).join(' · '),
    };
  }
  if (e.inviteAt) {
    return { order: 1, when: 'Invited today', label: 'Not checked in yet', tone: 'warning', note: `Invited for ${e.inviteAt}` };
  }
  if (e.inviteOn) return { order: 2, when: `Invited for ${e.inviteOn}`, note: '' };
  return { order: 3, when: 'No open invitation', status: e.status, note: '' };
}
const results = computed(() => {
  const q = query.value.trim();
  if (!q) return [];
  return registry.value
    .filter((e) => e.name.includes(q) || e.id.includes(q))
    .map((e) => ({ ...e, place: placeOf(e) }))
    .sort((a, b) => a.place.order - b.place.order);
});
function openResult(e) { if (isLead.value) emit('profile', e); else emit('open', e); }
const outByInquiry = (r) => !!r.inquiry
  && (r.inquiry.status === 'open' || r.inquiry.released || r.inquiry.decision !== 'approved');
const mine = computed(() => dayRows.value.filter((r) => !outByInquiry(r)
  && (r.owner === 'dd'
    || r.by === fullName(interviewer)
    || (r.stage === 'fix' && !r.by))));
const MY_ACTION = ['fix', 'progress', 'waiting'];
const MY_OUT = ['review', 'done'];
const MY_RANK = [...MY_ACTION, ...MY_OUT];
const myStage = ref('');
const myQuery = ref('');
const pickMyStage = (k) => { myStage.value = myStage.value === k ? '' : k; };
const myStatus = computed(() => {
  const all = tilesFor(mine.value, MY_STAGES);
  const pick = (keys, quiet) => keys.map((k) => all.find((t) => t.key === k)).filter(Boolean)
    .map((t) => ({ ...t, quiet }));
  const action = pick(MY_ACTION, false);
  const out = pick(MY_OUT, true);
  const sum = (list) => list.reduce((n, t) => n + t.n, 0);
  return { stages: [...action, ...out], todo: sum(action), done: sum(out) };
});
const myRank = (k) => (MY_RANK.includes(k) ? MY_RANK.indexOf(k) : MY_RANK.length);
const myRows = computed(() => filterRows(mine.value, myStage.value, myQuery.value)
  .sort((a, b) => myRank(a.stage) - myRank(b.stage)));
const mySearchHint = computed(() => (myStage.value
  ? searchIn(stageLabel(myStage.value)) : 'Search by full name or applicant ID'));
const stepOf = (e) => steps[e.stepIndex ?? steps.length - 1];
const rowNote = (r) => {
  if (r.stage === 'progress' && r.person) return `You left at the ${stepOf(r.person)} · ${r.person.savedAt}`;
  if (r.stage === 'review' && r.at) return `Sent ${r.at}`;
  return '';
};
const myAction = (r) => ({
  waiting: 'Start interview ›',
  interview: 'Back to interview ›',
  progress: 'Continue ›',
  fix: 'Fix ›',
}[r.stage] ?? 'View ›');
const recent = computed(() => maybe(props.recentIds.map(byId).filter(Boolean)));
const recentOpen = ref(false);
function openById(id) {
  const e = byId(id) ?? registry.value.find((r) => r.id === id);
  if (e) emit('open', e);
}
function openRecent(e) { recentOpen.value = false; emit('open', e); }
</script>

<template>
  <div class="page home" :class="{ 'home--fit': !isLead && !query }">
    <header class="page-head page-head--sticky">
      <div class="page-head__greet">
        <h1 class="page-title">{{ greeting }}, {{ firstName }}</h1>
        <p class="page-sub">{{ dayName }} · <span class="ltr">{{ dateLabel }}</span>
          · <span class="ltr">{{ timeLabel }}</span></p>
      </div>
      <div class="page-head__tools">
        <button v-if="isLead" class="ui-btn ui-btn-quiet page-head__action"
                :title="resourceDue ? `In resources: ${resourceDue.text} ${resourceDue.due}` : null"
                @click="emit('resources')">
          <Icon name="calendar" :size="16" />Resources
          <span v-if="resourceDue" class="page-head__dot" role="img"
                :aria-label="`Resources warning: ${resourceDue.due}`"></span>
        </button>
        <div v-if="!isLead && !query" class="tabs" aria-label="Screen view">
          <button v-for="l in myLooks" :key="l.key" type="button" class="tabs__opt" role="tab"
                  :aria-selected="myLook === l.key" :class="{ 'is-on': myLook === l.key }"
                  @click="myLook = l.key">{{ l.label }}</button>
        </div>
        <OpsBar v-model="query" />
        <button v-if="!isLead" class="ui-btn ui-icon-btn" title="Recent searches"
                aria-label="Recent searches" @click="recentOpen = true">
          <Icon name="clock" :size="18" />
        </button>
        <div v-if="isLead && !query" class="tabs">
          <button v-for="sc in scopes" :key="sc.key" type="button" class="tabs__opt" role="tab"
                  :aria-selected="scope === sc.key" :class="{ 'is-on': scope === sc.key }"
                  @click="scope = sc.key">
            <Transition name="tab-icon">
              <Icon v-if="scope === sc.key" :name="sc.icon" :size="16" />
            </Transition>{{ sc.label }}
          </button>
        </div>
      </div>
    </header>

    <LeadOpsView v-if="isLead && !query" :query="query" :reassign="reassign" @open="openById"
                      @inquiry="emit('inquiry', $event)" @profile="emit('profile', $event)"
                      @interviewer="emit('interviewer', $event)" />

    <template v-else>
    <section v-if="query" class="card">
      <h2 class="card__title">Search results <span class="muted">({{ results.length }})</span></h2>
      <div v-if="!results.length" class="empty">No applicants found. Check the name or the applicant ID.</div>
      <ul v-else class="list">
        <li v-for="e in results" :key="e.id">
          <button class="list-row" @click="openResult(e)">
            <span class="list-row__main"><strong>{{ e.name }}</strong><span class="muted ltr">{{ e.id }}</span></span>
            <span class="list-row__where">
              <span class="list-row__when">
                {{ e.place.when }}
                <span v-if="e.place.note" class="muted">· {{ e.place.note }}</span>
              </span>
              <StatusChip v-if="e.place.label" :label="e.place.label" :tone="e.place.tone" />
              <StatusChip v-else-if="e.place.status" :status="e.place.status" />
            </span>
          </button>
        </li>
      </ul>
    </section>

    <template v-else>
      <p v-if="interviewerNotice" class="hold-note" role="status">
        <Icon name="info" :size="18" /><span>{{ interviewerNotice }}</span>
        <button class="ui-btn ui-icon-btn" aria-label="Dismiss message" title="Close"
                @click="interviewerNotice = ''"><Icon name="close" :size="16" /></button>
      </p>
      <div v-if="myLook === 'charts'" class="ops-kpis ops-kpis--mine" :class="{ 'is-filtered': myStage }">
        <section class="card ops-kpi" aria-label="Task status">
          <div class="ops-kpi__head">
            <h3 class="ops-kpi__title">Task status <span class="ops-kpi__n ltr">{{ mine.length }}</span></h3>
          </div>
          <BarChart class="ops-kpi__chart" :items="myStatus.stages" :selected="myStage"
                    label="My applicants by stage" @pick="pickMyStage" />
        </section>
        <section class="card ops-kpi" aria-label="My progress today">
          <div class="ops-kpi__head"><h3 class="ops-kpi__title">My progress today</h3></div>
          <div class="ops-crew ops-gauge">
            <GaugeChart :value="myStatus.done" :max="mine.length" label="Interviews I finished out of my applicants today" />
            <div class="ops-legend ops-legend--col">
              <span class="ops-leg ops-leg--static stage-tone kpi--info">
                <span class="ops-leg__dot" aria-hidden="true"></span>
                <span class="ops-leg__n ltr">{{ myStatus.done }}</span>Done
              </span>
              <span class="ops-leg ops-leg--static stage-tone kpi--neutral">
                <span class="ops-leg__dot" aria-hidden="true"></span>
                <span class="ops-leg__n ltr">{{ myStatus.todo }}</span>Still to go
              </span>
            </div>
          </div>
        </section>
      </div>

      <section class="card ops-table-card ops-day">
        <div class="vsec__head">
          <h2 class="section-title">My applicants today <span class="muted">({{ mine.length }})</span></h2>
          <button v-if="myStage && myLook === 'charts'" type="button" class="filter-clear" :title="`Clear filter: ${stageLabel(myStage)}`"
                  @click="myStage = ''">{{ stageLabel(myStage) }}<Icon name="close" :size="14" /></button>
          <template v-if="myLook === 'clean'">
            <label v-if="narrow" class="search day-range" :class="{ 'is-on': myStage }">
              <Icon name="filter" :size="18" />
              <SelectField v-model="myStage" bare aria-label="Filter by status"
                           :options="[{ value: '', label: `All statuses (${mine.length})` },
                                      ...myStatus.stages.map((t) => ({ value: t.key, label: `${t.label} (${t.n})` }))]" />
            </label>
            <div v-else class="kpis kpis--head" :class="{ 'is-filtered': myStage }">
              <button v-for="t in myStatus.stages" :key="t.key" class="kpi" :class="[`kpi--${t.chip}`, { 'is-on': myStage === t.key }]"
                      :aria-pressed="myStage === t.key" @click="pickMyStage(t.key)">
                <span class="kpi__label">{{ t.label }}</span>
                <span class="kpi__value ltr">{{ t.n }}</span>
              </button>
            </div>
          </template>
          <label class="search day-search">
            <Icon name="search" />
            <input v-model="myQuery" type="search" :placeholder="mySearchHint"
                   :aria-label="mySearchHint" />
            <button v-if="myQuery" class="search__clear" aria-label="Clear"
                    @click.prevent="myQuery = ''"><Icon name="close" :size="18" /></button>
          </label>
        </div>

        <div class="table-wrap">
          <table v-if="myRows.length" class="table">
            <thead>
              <tr><th>Full name</th><th>Applicant ID</th><th>Time</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              <tr v-for="r in myRows" :key="r.id">
                <td>
                  <button class="link-cell" :title="`Open profile of ${r.name}`"
                          @click="emit('profile', r.person ?? byId(r.id) ?? r)"><strong>{{ r.name }}</strong></button>
                </td>
                <td><span class="ltr">{{ r.id }}</span></td>
                <td><span class="ltr">{{ r.at || '-' }}</span></td>
                <td>
                  <StatusChip :label="stageLabel(r.stage)" :tone="DAY_STAGES[r.stage].chip" />
                  <span v-if="rowNote(r)" class="status-detail">{{ rowNote(r) }}</span>
                </td>
                <td class="cell-end">
                  <button class="link-plain" @click="openById(r.id)">{{ myAction(r) }}</button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="empty">
            {{ mine.length ? 'No applicant matches the filter.' : 'No applicants have been assigned to you yet today.' }}
          </div>
        </div>
      </section>

    </template>
    </template>
    <div v-if="recentOpen" class="modal-scrim" @click.self="recentOpen = false">
      <div class="modal modal--sm" role="dialog" aria-modal="true" aria-labelledby="recent-title">
        <div class="vsec__head">
          <h3 id="recent-title" class="section-title">Recent searches</h3>
          <button class="modal__close" aria-label="Close" @click="recentOpen = false">
            <Icon name="close" :size="18" />
          </button>
        </div>
        <div v-if="!recent.length" class="empty">No searches yet. Your recent searches will appear here.</div>
        <ul v-else class="list">
          <li v-for="e in recent" :key="e.id">
            <button class="list-row" @click="openRecent(e)">
              <span class="list-row__main"><strong>{{ e.name }}</strong><span class="muted ltr">{{ e.id }}</span></span>
              <StatusChip :status="e.status" />
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

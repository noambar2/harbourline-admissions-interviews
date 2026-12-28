<!-- Interviewer page for team leads: status, load, applicants, cover and details editing. -->
<script setup>
import { computed, reactive, ref } from 'vue';
import { fullName, interviewerStatuses, statusGroups, certsFor, leads, campuses } from '../data/mock.js';
import { TODAY, parseDate, workDays, addLoan, fmtFull } from '../composables/usePlan.js';
import { useDay, DAY_STAGES, stageIndex } from '../composables/useDay.js';
import { useTeam } from '../composables/useTeam.js';
import Icon from '../components/ui/Icon.vue';
import SelectField from '../components/ui/SelectField.vue';
import SidePanel from '../components/ui/SidePanel.vue';
import PersonIcon from '../components/ui/PersonIcon.vue';
import GenderChip from '../components/ui/GenderChip.vue';
import StatusChip from '../components/ui/StatusChip.vue';
import MonthPlan from '../components/ui/MonthPlan.vue';
import GaugeChart from '../components/charts/GaugeChart.vue';

const props = defineProps({ person: { type: Object, required: true } });
defineEmits(['back', 'applicant', 'reassign', 'task', 'board']);

const { rows: dayRows } = useDay();
const { isMine, leadName, setTeam, assignment } = useTeam();
const statusOf = (i) => interviewerStatuses[i.status];
const groupOf = (i) => statusGroups[statusOf(i).group];
const mine = computed(() => dayRows.value.filter((r) => r.owner === props.person.id));
const menLabel = (n) => (n === 1 ? '1 man' : `${n} men`);
const womenLabel = (n) => (n === 1 ? '1 woman' : `${n} women`);
const byGender = computed(() => ({
  m: mine.value.filter((r) => r.gender === 'm').length,
  f: mine.value.filter((r) => r.gender === 'f').length,
}));
const byStage = computed(() => {
  const n = new Map();
  for (const r of mine.value) n.set(r.stage, (n.get(r.stage) || 0) + 1);
  return [...n.entries()]
    .sort((a, b) => stageIndex(a[0]) - stageIndex(b[0]))
    .map(([key, count]) => ({ key, count, ...DAY_STAGES[key] }));
});

const editing = ref(false);
const draft = reactive({ team: '', capacity: 0, endRole: '', certs: [] });
function openEdit() {
  draft.team = assignment[props.person.id] ?? '';
  draft.capacity = props.person.capacity;
  draft.endRole = props.person.endRole ?? '';
  draft.certs = [...props.person.certs];
  editing.value = true;
}
const toggleCert = (c) => {
  const i = draft.certs.indexOf(c);
  if (i === -1) draft.certs.push(c); else draft.certs.splice(i, 1);
};
const certOptions = computed(() => certsFor(props.person));
const editValid = computed(() => Number(draft.capacity) > 0 && Number(draft.capacity) <= 20);
function saveEdit() {
  if (!editValid.value) return;
  setTeam(props.person.id, draft.team || null);
  props.person.capacity = Number(draft.capacity);
  props.person.endRole = draft.endRole.trim();
  props.person.certs = [...draft.certs];
  editing.value = false;
}

const loaning = ref(false);
const loan = reactive({ campus: '', from: '', to: '' });
function openLoan() {
  const next = new Date(TODAY);
  do { next.setDate(next.getDate() + 1); } while (next.getDay() === 0 || next.getDay() === 6);
  loan.campus = ''; loan.from = fmtFull(next); loan.to = fmtFull(next);
  loaning.value = true;
}
const loanCheck = computed(() => {
  const from = parseDate(loan.from);
  const to = parseDate(loan.to);
  if (!loan.from.trim() || !loan.to.trim()) return { ok: false };
  if (!from || !to) return { ok: false, error: 'Use dd/mm/yy, e.g. 30/11/2025.' };
  if (from < TODAY) return { ok: false, error: 'Cover can’t start before today.' };
  if (to < from) return { ok: false, error: 'The end date is before the start date.' };
  const count = workDays(from, to).length;
  if (!count) return { ok: false, error: 'No working days in the selected range.' };
  return { ok: !!loan.campus, from, to, count };
});
function saveLoan() {
  const c = loanCheck.value;
  if (!c.ok) return;
  addLoan(props.person.id, loan.campus, c.from, c.to);
  loaning.value = false;
}

const quota = computed(() => {
  const { assigned, capacity } = props.person;
  return {
    full: capacity > 0 && assigned >= capacity,
  };
});
</script>

<template>
  <div class="page">
    <header class="page-head page-head--sticky page-head--row">
      <button class="ui-btn ui-icon-btn page-head__back" aria-label="Back" title="Back"
              @click="$emit('back')"><Icon name="chevron" :size="18" /></button>
      <div class="page-head__ident">
        <PersonIcon :gender="person.gender" :size="24" />
        <div class="page-head__greet">
          <h1 class="page-title">{{ fullName(person) }}</h1>
          <p class="page-sub">Staff no. <span class="ltr">{{ person.staffNo }}</span>
            · Contract end <span class="ltr">{{ person.contractEnd }}</span></p>
        </div>
      </div>
      <div class="page-head__tools">
        <button class="ui-btn ui-btn-secondary btn-sm page-head__action" @click="openLoan">
          <Icon name="routing" :size="14" />Cover at another campus
        </button>
        <button class="ui-btn ui-btn-secondary btn-sm page-head__action" @click="openEdit">
          <Icon name="edit" :size="14" />Edit interviewer details
        </button>
      </div>
    </header>

    <div class="psum">
      <section class="card psum__card" aria-label="now">
        <dl class="psum__stats">
          <div class="psum__stat">
            <dt>Status</dt>
            <dd><StatusChip :label="statusOf(person).label" :tone="groupOf(person).chip" /></dd>
          </div>
          <div class="psum__stat">
            <dt>Time in status</dt>
            <dd><span><span class="ltr">{{ person.since }}</span> min</span></dd>
          </div>
          <div class="psum__stat psum__stat--break">
            <dt>Applicant in interview</dt>
            <dd>
              <button v-if="person.current" class="link-cell" @click="$emit('applicant', person.current)">
                {{ person.current.name }}
              </button>
              <span v-else class="muted">-</span>
            </dd>
          </div>
        </dl>
      </section>

      <section class="card psum__card psum__card--load" aria-label="Today’s load">
        <dl class="psum__stats">
          <div class="psum__stat psum__stat--num">
            <dt>Open tasks</dt><dd class="ltr">{{ person.openTasks }}</dd>
          </div>
          <div class="psum__stat psum__stat--num">
            <dt>Average interviews a day</dt><dd class="ltr">{{ person.avgPerDay }}</dd>
          </div>
        </dl>
        <figure class="psum__gauge">
          <GaugeChart :value="person.assigned" :max="person.capacity" :full="quota.full"
                      :label="`Daily quota used: ${person.assigned} of ${person.capacity}`" />
          <figcaption>Daily quota used</figcaption>
        </figure>
      </section>

      <section class="card psum__card" aria-label="Rostering">
        <dl class="psum__stats">
          <div class="psum__stat">
            <dt>Team lead</dt>
            <dd>{{ isMine(person) ? 'My team' : leadName(person) }}</dd>
          </div>
          <div class="psum__stat">
            <dt>Role end</dt>
            <dd><span v-if="person.endRole" class="ltr">{{ person.endRole }}</span><span v-else class="muted">-</span></dd>
          </div>
          <div class="psum__stat psum__stat--wide psum__stat--break">
            <dt>Accreditations <span class="muted">({{ person.certs.length }})</span></dt>
            <dd>
              <span v-if="person.certs.length" class="tag-row">
                <span v-for="c in person.certs" :key="c" class="tag">{{ c }}</span>
              </span>
              <span v-else class="muted">No special accreditations</span>
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <SidePanel v-if="loaning" :title="`Cover at another campus - ${fullName(person)}`" @close="loaning = false">
      <form class="inst-form" @submit.prevent="saveLoan">
        <div class="inst-form__fields">
          <label class="field field--grow">
            <span class="field__label">Campus <span class="req">*</span></span>
            <SelectField v-model="loan.campus" :options="campuses" placeholder="Select a campus" />
          </label>
          <label class="field">
            <span class="field__label">From <span class="req">*</span></span>
            <input v-model="loan.from" class="input ltr" dir="ltr" inputmode="numeric"
                   placeholder="dd.mm.yy" maxlength="8" required />
          </label>
          <label class="field">
            <span class="field__label">To <span class="req">*</span></span>
            <input v-model="loan.to" class="input ltr" dir="ltr" inputmode="numeric"
                   placeholder="dd.mm.yy" maxlength="8" required />
          </label>
          <p class="field--grow loan-note" :class="{ 'loan-note--error': loanCheck.error }" aria-live="polite">
            <template v-if="loanCheck.error">{{ loanCheck.error }}</template>
            <template v-else-if="loanCheck.count">
              <template v-if="loanCheck.count === 1">1 working day will be marked on the board as cover.</template>
              <template v-else><span class="ltr">{{ loanCheck.count }}</span> working days will be marked on the board as cover, Monday to Friday.</template>
            </template>
          </p>
        </div>
        <div class="form-actions">
          <button type="button" class="ui-btn ui-btn-secondary" @click="loaning = false">Cancel</button>
          <button type="submit" class="ui-btn ui-btn-primary" :disabled="!loanCheck.ok">Send as cover</button>
        </div>
      </form>
    </SidePanel>

    <SidePanel v-if="editing" :title="`Edit ${fullName(person)}`" @close="editing = false">
      <form class="inst-form" @submit.prevent="saveEdit">
        <div class="inst-form__fields">
          <label class="field field--grow">
            <span class="field__label">Team</span>
            <SelectField v-model="draft.team"
                         :options="[{ value: '', label: 'No team lead' },
                                    ...leads.map((c) => ({ value: c.id, label: fullName(c) + (c.id === 'c1' ? ' (my team)' : '') }))]" />
          </label>
          <label class="field">
            <span class="field__label">Daily quota <span class="req">*</span></span>
            <input v-model.number="draft.capacity" class="input ltr" type="number" min="1" max="20" required />
          </label>
          <label class="field">
            <span class="field__label">Role end</span>
            <input v-model="draft.endRole" class="input ltr" dir="ltr" inputmode="numeric"
                   placeholder="dd.mm.yy" maxlength="8" />
          </label>
          <label class="field field--grow">
            <span class="field__label">Accreditations <span class="muted">({{ draft.certs.length }})</span></span>
            <div class="seg seg--wrap">
              <button v-for="c in certOptions" :key="c" type="button" class="seg__opt"
                      :aria-pressed="draft.certs.includes(c)"
                      :class="{ 'is-on': draft.certs.includes(c) }" @click="toggleCert(c)">{{ c }}</button>
            </div>
          </label>
        </div>
        <div class="form-actions">
          <button type="button" class="ui-btn ui-btn-secondary" @click="editing = false">Cancel</button>
          <button type="submit" class="ui-btn ui-btn-primary" :disabled="!editValid">Save</button>
        </div>
      </form>
    </SidePanel>

    <div class="pbody">
    <section class="card pbody__main">
      <div class="vsec__head">
        <h3 class="section-title">Their applicants today <span class="muted">({{ mine.length }})</span></h3>
        <div v-if="mine.length" class="chip-summary">
          <span class="ui-chip ui-chip-male chip-icon">
            <PersonIcon gender="m" :size="14" />{{ menLabel(byGender.m) }}
          </span>
          <span class="ui-chip ui-chip-female chip-icon">
            <PersonIcon gender="f" :size="14" />{{ womenLabel(byGender.f) }}
          </span>
          <span class="chip-sep" aria-hidden="true">|</span>
          <StatusChip v-for="st in byStage" :key="st.key"
                      :label="`${st.count} ${st.label}`" :tone="st.chip" />
        </div>
      </div>
      <div class="table-wrap">
        <table v-if="mine.length" class="table">
          <thead><tr><th>Full name</th><th>Applicant ID</th><th>Gender</th><th>Time</th><th>Status</th><th></th></tr></thead>
          <tbody>
            <tr v-for="m in mine" :key="m.id">
              <td class="cell-nowrap">
                <button class="link-cell" :title="`Open profile of ${m.name}`"
                        @click="$emit('applicant', m)"><strong>{{ m.name }}</strong></button>
              </td>
              <td><span class="ltr">{{ m.id }}</span></td>
              <td>
                <GenderChip v-if="m.gender" :gender="m.gender" />
                <span v-else class="muted">-</span>
              </td>
              <td><span class="ltr">{{ m.at || '-' }}</span></td>
              <td><StatusChip :label="DAY_STAGES[m.stage].label" :tone="DAY_STAGES[m.stage].chip" /></td>
              <td class="cell-end">
                <button v-if="m.stage === 'waiting'" class="link-plain link-accent"
                        @click="$emit('reassign', m)">Reassign ›</button>
                <button v-else-if="m.stage === 'review'" class="link-plain link-accent"
                        @click="$emit('task', m)">Start task ›</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="empty">No applicants assigned to them today.</div>
      </div>
    </section>
    <MonthPlan :person-id="person.id" @board="$emit('board')" />
    </div>
  </div>
</template>

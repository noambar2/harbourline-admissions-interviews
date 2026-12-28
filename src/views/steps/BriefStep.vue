<!-- Step 1 - briefing: everything known about the applicant before the interview. -->
<script setup>
import { ref, reactive, computed } from 'vue';
import {
  briefEvents, eventStatusMeta, briefFlags, fileFlags,
  personalGroups, scoreGroups, linkedTasks, opinions, access, appeals,
  notices, relatives, institutions, year12Results, pathway, languages,
  addresses, contactDetails, applicantTasks, taskStatusMeta, inquiryTypes,
} from '../../data/mock.js';
import { usePlatform } from '../../composables/usePlatform.js';
import { maybe } from '../../composables/useMockData.js';
import { schoolCode } from '../../data/schoolCodes.js';
import Icon from '../../components/ui/Icon.vue';
import SelectField from '../../components/ui/SelectField.vue';
import StatusChip from '../../components/ui/StatusChip.vue';
import FlagsTable from '../../components/ui/FlagsTable.vue';
import GuidelinesCard from '../../components/ui/GuidelinesCard.vue';

const props = defineProps({ embedded: Boolean, person: Object });

const personal = computed(() => personalGroups.map((g) => ({
  ...g,
  fields: g.fields.map((f) => (f.label === 'Applicant ID' && props.person
    ? { ...f, value: props.person.id } : f)),
})));
const emit = defineEmits(['next', 'inquiry']);

const stopOpen = ref(false);
const stop = reactive({ types: [], note: '' });
const toggleType = (t) => {
  const i = stop.types.indexOf(t);
  if (i === -1) stop.types.push(t); else stop.types.splice(i, 1);
};
const canSend = computed(() => stop.types.length > 0 && !!stop.note.trim());
function sendInquiry() {
  if (!canSend.value) return;
  emit('inquiry', { types: [...stop.types], note: stop.note.trim() });
  stopOpen.value = false;
}
const { isTablet } = usePlatform();

const eventList = computed(() => maybe(briefEvents));
const flagList = computed(() => maybe(briefFlags));
const indList = computed(() => maybe(fileFlags));
const scoreList = computed(() => maybe(scoreGroups));
const stripTasks = computed(() => maybe(linkedTasks));
const allTasks = computed(() => maybe(applicantTasks));
const opinionList = computed(() => maybe(opinions));
const accessFields = computed(() => maybe(access));
const appealList = computed(() => maybe(appeals));
const noticeList = computed(() => maybe(notices));
const relativeList = computed(() => maybe(relatives));
const contactList = computed(() => maybe(contactDetails));
const addressList = computed(() => maybe(addresses));
const pathwayFields = computed(() => maybe(pathway));
const resultList = computed(() => maybe(year12Results));
const languageList = computed(() => maybe(languages));

const indOpen = ref(false);
const flaggedTypes = computed(() => [...new Set(indList.value.filter((i) => i.flag).map((i) => i.name))]);
const frames = computed(() => maybe(institutions));
function monthsBetween(from, to) {
  const [d1, m1, y1] = String(from).split('/').map(Number);
  const [d2, m2, y2] = String(to).split('/').map(Number);
  return Math.max(0, (y2 - y1) * 12 + (m2 - m1) + (d2 >= d1 ? 0 : -1));
}
function spanLabel(months) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y && m) return `${y} ${y === 1 ? 'year' : 'years'} and ${m} ${m === 1 ? 'month' : 'months'}`;
  if (y) return `${y} ${y === 1 ? 'year' : 'years'}`;
  return `${m} ${m === 1 ? 'month' : 'months'}`;
}

const tasksOpen = ref(false);
const filters = reactive({ q: '', status: '', topic: '' });
const topics = computed(() => [...new Set(allTasks.value.map((t) => t.topic))]);
const hasFilters = computed(() => !!(filters.q || filters.status || filters.topic));
const taskSort = ref({ key: 'due', dir: 'asc' });
const taskCols = [
  { key: 'name', label: 'Task' }, { key: 'topic', label: 'Topic' },
  { key: 'due', label: 'Due date' }, { key: 'left', label: 'State' },
  { key: 'status', label: 'Status' },
];
const statusOrder = ['doing', 'todo', 'done'];
function compareTasks(a, b) {
  const dir = taskSort.value.dir === 'asc' ? 1 : -1;
  const k = taskSort.value.key;
  if (k === 'name' || k === 'topic') return a[k].localeCompare(b[k], 'en') * dir;
  if (k === 'status') return (statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)) * dir;
  return (a.left - b.left) * dir;
}
function sortTasks(key) {
  const s = taskSort.value;
  taskSort.value = s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' };
}
const filteredTasks = computed(() => {
  const q = filters.q.trim();
  return allTasks.value
    .filter((t) => (!q || t.name.includes(q))
      && (!filters.status || t.status === filters.status)
      && (!filters.topic || t.topic === filters.topic))
    .slice()
    .sort(compareTasks);
});
function clearFilters() { filters.q = ''; filters.status = ''; filters.topic = ''; }
const dueLabel = (t) => (t.left >= 0 ? `${t.left} days left` : `${-t.left} days overdue`);
</script>

<template>
  <div class="page step brief">
    <GuidelinesCard :person="person" />

    <nav v-if="eventList.length" class="events" aria-label="Events">
      <div v-for="e in eventList" :key="e.name" class="event" :class="`is-${e.status}`">
        <span class="event__icon"><Icon :name="e.status === 'done' ? 'check' : e.icon" :size="18" /></span>
        <span class="event__text"><strong>{{ e.name }}</strong><small class="ltr">{{ e.date }}</small></span>
        <StatusChip :label="eventStatusMeta[e.status].label" :tone="eventStatusMeta[e.status].chip" />
      </div>
    </nav>

    <slot name="top" />

    <div class="brief-cols brief-cols--split">
      <section class="card">
        <div class="vsec__head">
          <h3 class="section-title">Personal details</h3>
          <span v-if="flagList.length" class="brief-alerts">
            <Icon name="danger" :size="16" />
            <span v-for="t in flagList" :key="t">{{ t }}</span>
          </span>
        </div>

        <div class="pgroup">
          <h4 class="pgroup__title">{{ personal[0].name }}</h4>
          <dl class="brief-fields--grid">
            <div v-for="f in personal[0].fields" :key="f.label" class="brief-field" :class="{ 'is-flagged': f.flag, 'is-wide': f.wide, 'is-half': f.half }">
              <dt>{{ f.label }}</dt><dd>{{ f.value }}</dd>
            </div>
          </dl>
        </div>
        <div class="pgroup-pair">
          <div v-for="g in personal.slice(1)" :key="g.name" class="pgroup">
            <h4 class="pgroup__title">{{ g.name }}</h4>
            <dl class="brief-fields--grid">
              <div v-for="f in g.fields" :key="f.label" class="brief-field" :class="{ 'is-flagged': f.flag, 'is-wide': f.wide, 'is-half': f.half }">
                <dt>{{ f.label }}</dt><dd>{{ f.value }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section class="card brief-ind">
        <div class="vsec__head">
          <h3 class="section-title">Flags</h3>
          <span v-if="flaggedTypes.length" class="brief-alerts">
            <Icon name="danger" :size="16" />
            <span v-for="t in flaggedTypes" :key="t">{{ t }}</span>
          </span>
          <button v-if="indList.length" class="icon-btn-plain" aria-label="Expand"
                  @click="indOpen = true"><Icon name="expand" :size="14" /></button>
        </div>
        <div class="brief-ind__body">
          <FlagsTable :rows="indList" @more="indOpen = true" />
        </div>
      </section>
    </div>

    <section class="card">
      <h3 class="section-title">Admission data</h3>
      <h4 v-if="scoreList.length" class="brief-group__title">General data</h4>
      <div v-if="scoreList.length" class="qgroups">
        <dl v-for="(g, gi) in scoreList" :key="gi" class="brief-fields brief-fields--grid qgroup">
          <div v-for="(f, i) in g" :key="i" class="brief-field">
            <dt>{{ f.label }}</dt><dd>{{ f.value }}</dd>
          </div>
        </dl>
      </div>
      <div v-else class="empty">No admission data recorded for this applicant.</div>
    </section>

    <section class="card">
      <div class="vsec__head">
        <h3 class="section-title">Linked tasks <span class="muted">({{ allTasks.length }})</span></h3>
        <button v-if="allTasks.length" class="link-plain card__full" @click="tasksOpen = true">
          View all tasks<Icon name="expand" :size="14" />
        </button>
      </div>
      <div v-if="!stripTasks.length" class="empty">No tasks linked to this file.</div>
      <div v-else class="tasks-strip">
        <div v-for="t in stripTasks" :key="t.name" class="task-card">
          <div class="task-card__head">
            <strong>{{ t.name }}</strong>
            <StatusChip :label="taskStatusMeta[t.status].label" :tone="taskStatusMeta[t.status].chip" />
          </div>
          <small class="muted">Due <span class="ltr">{{ t.due }}</span> <template v-if="t.left">({{ t.left }} days left)</template></small>
        </div>
      </div>

      <div v-if="opinionList.length" class="opinions">
        <article v-for="o in opinionList" :key="o.title" class="opinion">
          <h4>{{ o.title }}</h4>
          <p>{{ o.text }}</p>
          <button class="link-plain">Read more ›</button>
        </article>
      </div>
    </section>

    <section class="card">
      <h3 class="section-title">Access</h3>
      <template v-if="accessFields.length">
        <h4 class="brief-group__title">General data</h4>
        <dl class="brief-fields brief-fields--grid">
          <div v-for="f in accessFields" :key="f.label" class="brief-field"><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></div>
        </dl>
      </template>
      <div v-else class="empty">No access and adjustment data recorded.</div>
    </section>

    <section class="card">
      <div class="vsec__head">
        <h3 class="section-title">Requests and appeals</h3>
        <StatusChip v-if="!appealList.length" label="No requests on file" tone="success" />
      </div>
      <div v-if="appealList.length" class="table-wrap">
        <table class="table">
          <thead><tr><th>Lodged</th><th>Request type</th><th>Request</th><th>Fee</th><th>Status</th><th>Outcome</th></tr></thead>
          <tbody>
            <tr v-for="(o, i) in appealList" :key="i">
              <td><span class="ltr">{{ o.date }}</span></td><td>{{ o.kind }}</td><td>{{ o.what }}</td>
              <td>{{ o.count }}</td><td>{{ o.status }}</td><td>{{ o.proof }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h3 class="section-title">Notices</h3>
      <div v-if="!noticeList.length" class="empty">No notices on file.</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead><tr><th>Start</th><th>Notice type</th><th>Description</th><th>Issuing office</th><th>Note 1</th><th>Note 2</th></tr></thead>
          <tbody>
            <tr v-for="(d, i) in noticeList" :key="i">
              <td><span class="ltr">{{ d.from }}</span></td><td>{{ d.kind }}</td><td>{{ d.text }}</td>
              <td>{{ d.dept }}</td><td>{{ d.note1 }}</td><td>{{ d.note2 }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h3 class="section-title">Family contacts</h3>
      <div v-if="!relativeList.length" class="empty">No family contacts recorded.</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead><tr><th>Relation</th><th>First name</th><th>Surname</th><th>Marital status</th><th>Date of birth</th><th>Date of death</th><th>Country of birth</th><th>Phone</th></tr></thead>
          <tbody>
            <tr v-for="(r, i) in relativeList" :key="i">
              <td><strong>{{ r.kind }}</strong></td><td>{{ r.first }}</td><td>{{ r.last }}</td>
              <td>{{ r.marital }}</td><td><span class="ltr">{{ r.born }}</span></td><td>{{ r.died }}</td><td>{{ r.country }}</td>
              <td>
                <span class="ltr">{{ r.phone }}</span>
                <span v-if="r.note" class="brief-note"><Icon name="info" :size="14" />{{ r.note }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h3 class="section-title">Schools attended
        <span v-if="frames.length" class="muted">Shown in chronological order</span></h3>
      <div v-if="!frames.length" class="empty">No schools recorded.</div>
      <div v-else class="table-wrap">
        <table class="table">
          <thead><tr><th>Year levels</th><th>School type</th><th>School</th><th>City</th><th>Duration</th><th>Start</th><th>End</th></tr></thead>
          <tbody>
            <template v-for="x in frames" :key="x.id">
              <tr v-if="x.gap" class="is-gap-row">
                <td colspan="7">{{ spanLabel(x.months) }} not in school</td>
              </tr>
              <tr v-else>
                <td>{{ x.grades }}</td><td>{{ x.type }}</td><td><span v-if="schoolCode(x.name)" class="school-code">{{ schoolCode(x.name) }}</span>{{ x.name }}</td>
                <td>{{ x.city }}</td><td>{{ spanLabel(monthsBetween(x.from, x.to)) }}</td>
                <td><span class="ltr">{{ x.from }}</span></td><td><span class="ltr">{{ x.to }}</span></td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </section>

    <div class="brief-cols brief-cols--even">
      <div class="brief-stack">
        <section class="card">
          <h3 class="section-title">Contact details</h3>
          <div v-if="!contactList.length" class="empty">No contact details recorded.</div>
          <dl v-else class="brief-fields">
            <div v-for="c in contactList" :key="c.label" class="brief-field">
              <dt>{{ c.label }}</dt>
              <dd>
                <span class="ltr">{{ c.value }}</span>
                <span v-if="c.note" class="brief-note"><Icon name="info" :size="14" />{{ c.note }}</span>
              </dd>
            </div>
          </dl>
        </section>

        <section class="card">
          <h3 class="section-title">Addresses</h3>
          <div v-if="!addressList.length" class="empty">No address recorded.</div>
          <div v-else class="table-wrap">
            <table class="table">
              <thead><tr><th>Type</th><th>Street</th><th>No.</th><th>City</th></tr></thead>
              <tbody>
                <tr v-for="(a, i) in addressList" :key="i">
                  <td><strong>{{ a.kind }}</strong></td><td>{{ a.street }}</td><td>{{ a.no }}</td><td>{{ a.city }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <h3 class="section-title">Foundation program</h3>
          <div v-if="!pathwayFields.length" class="empty">No foundation program data recorded.</div>
          <dl v-else class="brief-fields">
            <div v-for="f in pathwayFields" :key="f.label" class="brief-field"><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></div>
          </dl>
        </section>
      </div>

      <div class="brief-stack">
        <section class="card brief-results">
          <h3 class="section-title">Year 12 results</h3>
          <div class="brief-results__body">
          <div v-if="!resultList.length" class="empty">No Year 12 results recorded.</div>
          <div v-else class="table-wrap">
            <table class="table">
              <thead><tr><th>Subject</th><th>Units</th><th>School</th></tr></thead>
              <tbody>
                <tr v-for="b in resultList" :key="b.id">
                  <td><strong>{{ b.subject }}</strong></td><td>{{ b.units ?? '-' }}</td><td><span v-if="schoolCode(b.school)" class="school-code">{{ schoolCode(b.school) }}</span>{{ b.school }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          </div>
        </section>

        <section class="card">
          <h3 class="section-title">Languages</h3>
          <div v-if="!languageList.length" class="empty">No languages recorded.</div>
          <div v-else class="table-wrap">
            <table class="table">
              <thead><tr><th>Language</th><th>Speaking</th><th>Reading</th><th>Writing</th><th>Level</th></tr></thead>
              <tbody>
                <tr v-for="l in languageList" :key="l.lang">
                  <td><strong>{{ l.lang }}</strong></td><td>{{ l.speak }}</td><td>{{ l.read }}</td>
                  <td>{{ l.write }}</td><td>{{ l.level }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>

    <footer v-if="!embedded" class="footer-bar">
      <span class="muted">After the briefing you can start recording</span>
      <span class="footer-bar__actions">
        <button class="ui-btn ui-btn-secondary" @click="stopOpen = true">Stop for team lead inquiry</button>
        <button class="ui-btn ui-btn-primary" @click="$emit('next')">Go to interview</button>
      </span>
    </footer>

    <div v-if="stopOpen && !embedded" class="modal-scrim" @click.self="stopOpen = false">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="stop-title">
        <h3 id="stop-title" class="section-title">Send the applicant to a team lead inquiry</h3>
        <p class="muted">The interview stops here and the inquiry opens straight away for all team leads.</p>

        <label class="field">
          <span class="field__label">Inquiry type <span class="req">*</span>
            <span class="muted">You can select more than one</span></span>
          <div class="seg seg--wrap">
            <button v-for="t in inquiryTypes" :key="t" type="button" class="seg__opt"
                    :aria-pressed="stop.types.includes(t)"
                    :class="{ 'is-on': stop.types.includes(t) }" @click="toggleType(t)">{{ t }}</button>
          </div>
        </label>

        <label class="field">
          <span class="field__label">What happened <span class="req">*</span></span>
          <textarea v-model="stop.note" class="input" rows="3"
                    placeholder="In a sentence or two: what was said and what doesn’t add up"></textarea>
        </label>

        <div class="form-actions">
          <button class="ui-btn ui-btn-secondary" @click="stopOpen = false">Back to briefing</button>
          <button class="ui-btn ui-btn-primary" :disabled="!canSend" @click="sendInquiry">Send to team lead</button>
        </div>
      </div>
    </div>

    <div v-if="indOpen" class="modal-scrim" @click.self="indOpen = false">
      <div class="modal modal--ind" role="dialog" aria-modal="true" aria-labelledby="ind-title">
        <div class="vsec__head">
          <h3 id="ind-title" class="section-title">Flags</h3>
          <button class="modal__close" aria-label="Close" @click="indOpen = false"><Icon name="close" :size="18" /></button>
        </div>
        <FlagsTable :rows="indList" sortable />
      </div>
    </div>

    <div v-if="tasksOpen" class="modal-scrim" :class="{ 'modal-scrim--full': isTablet }" @click.self="tasksOpen = false">
      <div class="modal modal--tasks" role="dialog" aria-modal="true" aria-labelledby="tasks-title">
        <div class="vsec__head">
          <h3 id="tasks-title" class="section-title">All tasks <span class="muted">({{ filteredTasks.length }})</span></h3>
          <button class="modal__close" aria-label="Close" @click="tasksOpen = false"><Icon name="close" :size="18" /></button>
        </div>
        <div class="task-filters">
          <label class="search task-filters__search">
            <Icon name="search" :size="18" />
            <input v-model="filters.q" type="search" placeholder="Search tasks" aria-label="Search tasks" />
          </label>
          <SelectField v-model="filters.status" class="input--sm-select" aria-label="Filter by status"
                       :options="[{ value: '', label: 'All statuses' },
                                  ...Object.entries(taskStatusMeta).map(([k, m]) => ({ value: k, label: m.label }))]" />
          <SelectField v-model="filters.topic" class="input--sm-select" aria-label="Filter by topic"
                       :options="[{ value: '', label: 'All topics' }, ...topics]" />
          <button v-if="hasFilters" class="link-plain" @click="clearFilters">Clear filter</button>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th v-for="c in taskCols" :key="c.key">
                  <button class="th-sort" :class="{ 'is-on': taskSort.key === c.key }" @click="sortTasks(c.key)">
                    {{ c.label }}
                    <Icon name="chevronDown" :size="12"
                          :class="['th-sort__arrow', { 'is-up': taskSort.key === c.key && taskSort.dir === 'asc' }]" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in filteredTasks" :key="t.id">
                <td><strong>{{ t.name }}</strong></td><td>{{ t.topic }}</td>
                <td><span class="ltr">{{ t.due }}</span></td>
                <td :class="{ 'is-late': t.left < 0 && t.status !== 'done' }">{{ dueLabel(t) }}</td>
                <td><StatusChip :label="taskStatusMeta[t.status].label" :tone="taskStatusMeta[t.status].chip" /></td>
              </tr>
            </tbody>
          </table>
          <div v-if="!filteredTasks.length" class="empty">No tasks match the filter.</div>
        </div>
      </div>
    </div>
  </div>
</template>

<!-- Resources: messages, my team, and the team board. -->
<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import {
  interviewers, shiftTypes, weekPlan, casualStaff, planAlerts, planRanges, fullName,
} from '../data/mock.js';
import { maybe } from '../composables/useMockData.js';
import { DAY_NAMES, WORK_DAYS, MONTHS, dateOf, fmt, planFor, loans, PLANNED_UNTIL } from '../composables/usePlan.js';
import ShiftMenu from '../components/ui/ShiftMenu.vue';
import { useTeam } from '../composables/useTeam.js';
import { useScope } from '../composables/useScope.js';
import { useNow } from '../composables/useNow.js';

const { dayName, dateLabel, timeLabel } = useNow();
import Icon from '../components/ui/Icon.vue';
import PersonIcon from '../components/ui/PersonIcon.vue';
import StatusChip from '../components/ui/StatusChip.vue';

defineEmits(['back', 'interviewer']);
const props = defineProps({ openCalendar: { type: Boolean, default: false } });

const staff = computed(() => maybe(interviewers));
const casual = computed(() => maybe(casualStaff));
const alertList = computed(() => maybe(alerts.value));

const { isMine, leadName, leadTone, mine: myTeam, toggleMine } = useTeam();
const { scope, scopes } = useScope();

const calOpen = ref(props.openCalendar);
function onEsc(e) {
  if (e.key !== 'Escape') return;
  if (edit.value) edit.value = null;
  else if (calOpen.value) calOpen.value = false;
}
function onOutside(e) {
  if (edit.value && !e.target.closest('.shift-menu, .shift, .shift-set')) edit.value = null;
  if (tip.value && !e.target.closest('.plan__cell--week .shift')) tip.value = null;
}
function toggleEdit(ev, id, day) {
  const e = edit.value;
  if (e && e.id === id && e.day === day) { edit.value = null; return; }
  const box = calWrap.value?.getBoundingClientRect();
  const r = ev.currentTarget.getBoundingClientRect();
  const foot = calWrap.value?.querySelector('tfoot')?.getBoundingClientRect().height || 0;
  const below = box ? box.bottom - foot - r.bottom : Infinity;
  edit.value = { id, day, up: below < 400 && r.top - box.top > below };
}
const calWrap = ref(null);
const calMore = ref(false);
function syncCalMore() {
  const el = calWrap.value;
  calMore.value = !!el && el.scrollHeight - el.scrollTop - el.clientHeight > 1;
}
onMounted(() => {
  window.addEventListener('keydown', onEsc);
  document.addEventListener('pointerdown', onOutside);
  window.addEventListener('resize', syncCalMore);
  nextTick(syncCalMore);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onEsc);
  document.removeEventListener('pointerdown', onOutside);
  window.removeEventListener('resize', syncCalMore);
});
const inScope = (i) => scope.value === 'all' || isMine(i);
const teamQuery = ref('');
const teamRows = computed(() => {
  const q = teamQuery.value.trim();
  return staff.value
    .filter(inScope)
    .filter((i) => !q || fullName(i).includes(q) || String(i.staffNo).includes(q))
    .slice()
    .sort((a, b) => (isMine(b) - isMine(a)) || fullName(a).localeCompare(fullName(b), 'en'));
});

const range = ref('week');
const weeks = computed(() => planRanges.find((r) => r.key === range.value).weeks);
const offset = ref(0);
function move(dir) { offset.value += dir * weeks.value; }
function today() { offset.value = 0; }
function openWeek(idx) { offset.value = idx; range.value = 'week'; }


const BASE_DEMAND = [24, 31, 28, 30, 22];
const demandOf = (absWeek, i) => Math.max(4, BASE_DEMAND[i] + ((absWeek * 3 + i * 5) % 9) - 4);

const minorsOf = (absWeek, i) => Math.round(demandOf(absWeek, i) * (0.5 + ((absWeek + i * 2) % 4) * 0.04));
const intlOf = (absWeek, i) => Math.min(demandOf(absWeek, i) - minorsOf(absWeek, i), 2 + ((absWeek * 2 + i * 3) % 4));

function daysOf(absWeek) {
  return DAY_NAMES.map((name, i) => ({
    key: `${absWeek}-${i}`, name, date: fmt(dateOf(absWeek, i)),
    demand: demandOf(absWeek, i), minors: minorsOf(absWeek, i), intl: intlOf(absWeek, i),
    today: absWeek === 0 && i === 2,
  }));
}
const byDay = computed(() => weeks.value === 1);
const planDays = computed(() => daysOf(offset.value));
const weekCols = computed(() => Array.from({ length: weeks.value }, (_, i) => {
  const w = offset.value + i;
  return { key: `w${w}`, idx: w, name: w === 0 ? 'This week' : `Week ${w > 0 ? `+${w}` : w}`,
           date: `${fmt(dateOf(w, 0))} - ${fmt(dateOf(w, WORK_DAYS - 1))}` };
}));
const rangeLabel = computed(() => {
  const from = dateOf(offset.value, 0);
  const to = dateOf(offset.value + weeks.value - 1, WORK_DAYS - 1);
  return `${fmt(from)} - ${fmt(to)}/${to.getFullYear()}`;
});

const edit = ref(null);
const tip = ref(null);
function showTip(td, id, week) {
  const box = calWrap.value?.getBoundingClientRect();
  const r = td.closest('td').getBoundingClientRect();
  const up = !!box && box.bottom - r.bottom < 230 && r.top - box.top > box.bottom - r.bottom;
  const end = !!box && box.right - r.left < 240;
  tip.value = { id, week, up, end };
}
function tipHover(e, id, week) { if (e.pointerType === 'mouse') showTip(e.currentTarget, id, week); }
function tipLeave(e) { if (e.pointerType === 'mouse') tip.value = null; }
function tipTap(e, id, week) {
  if (e.pointerType === 'mouse') return;
  const t = tip.value;
  if (t && t.id === id && t.week === week) tip.value = null;
  else showTip(e.currentTarget, id, week);
}
function cell(id, i) { return planFor(offset.value)[id][i]; }
function casualCell(r, i) { if (offset.value > PLANNED_UNTIL) return null; const rot = ((offset.value % WORK_DAYS) + WORK_DAYS) % WORK_DAYS; return r.days[(i + rot) % WORK_DAYS]; }

function dayCount(i, kind) {
  const p = planFor(offset.value);
  return interviewers.filter((v) => p[v.id][i].includes(kind)).length
    + casualStaff.filter((r) => casualCell(r, i) === kind).length;
}
function dayMix(i) {
  const p = planFor(offset.value);
  const on = [...interviewers.filter((v) => p[v.id][i].includes('interview')),
    ...casualStaff.filter((r) => casualCell(r, i) === 'interview')];
  return {
    intl: on.filter((v) => v.intlTeam).length,
    minors: on.filter((v) => v.minorsOk).length,
    sub: on.filter((v) => (v.certs || []).includes('Alternative interview')).length,
  };
}
const unplanned = computed(() => {
  const p = planFor(offset.value);
  const rows = calGroups.value.flatMap((g) => g.rows).map((v) => p[v.id]);
  return { people: rows.filter((r) => r.some((c) => !c.length)).length,
           all: rows.length > 0 && rows.every((r) => r.every((c) => !c.length)) };
});
const dayGap = (i) => Math.max(0, Math.ceil(planDays.value[i].demand / 8) - dayCount(i, 'interview'));

function weekSummary(id, absWeek) {
  const days = planFor(absWeek)[id];
  const counts = {};
  days.flat().forEach((d) => { counts[d] = (counts[d] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2);
}
const alerts = computed(() => {
  const gaps = planDays.value.map((d, i) => ({ d, gap: dayGap(i) })).filter((x) => x.gap > 0);
  const worst = gaps.sort((a, b) => b.gap - a.gap)[0];
  return [
    ...planAlerts.filter((a) => a.kind !== 'short'),
    ...loans.map((l) => ({ kind: 'loan',
      text: `${fullName(interviewers.find((v) => v.id === l.personId))} covering at ${l.campus}, ${l.from} - ${l.to}.` })),
    ...(worst && !unplanned.value.people ? [{ kind: 'short',
      text: `On ${worst.d.name} ${worst.d.date} the roster has ${dayCount(planDays.value.indexOf(worst.d), 'interview')} interviewers on interviews against a demand of ${worst.d.demand} invitations - a gap of ${worst.gap}.` }] : []),
  ];
});
const alertIcon = { contract: 'clock', short: 'danger', loan: 'routing', plan: 'calendar', birthday: 'cake' };
const birthdays = computed(() => {
  const m = new Date().getMonth() + 1;
  return interviewers
    .filter((i) => i.birthMonth === m)
    .slice()
    .sort((a, b) => a.birthDay - b.birthDay)
    .map((i) => ({
      kind: 'birthday',
      text: `Birthday: ${fullName(i)} on ${i.birthDay} ${MONTHS[m - 1]}.`,
    }));
});
const allMessages = computed(() => [...alertList.value, ...birthdays.value]);
const dueMessages = computed(() => allMessages.value.filter((a) => a.due));
const messages = computed(() => {
  const order = (a) => (a.kind === 'short' ? 0 : 1);
  return allMessages.value.filter((a) => !a.due).sort((a, b) => order(a) - order(b));
});
const calGroups = computed(() => {
  const rows = staff.value.filter(inScope);
  if (scope.value !== 'all') return [{ key: 'mine', label: '', rows }];
  const map = new Map();
  rows.forEach((v) => {
    const label = isMine(v) ? 'My team' : leadName(v);
    if (!map.has(label)) map.set(label, { key: label, label, tone: isMine(v) ? '' : leadTone(v), rows: [] });
    map.get(label).rows.push(v);
  });
  const order = (g) => (g.label === 'My team' ? 0 : g.label === 'No team lead' ? 2 : 1);
  return [...map.values()].sort((a, b) => order(a) - order(b) || a.label.localeCompare(b.label, 'en'));
});
const teamCount = (rows, i) => rows.filter((v) => cell(v.id, i).includes('interview')).length;
const calCols = computed(() => 1 + (byDay.value ? planDays.value.length : weekCols.value.length));

watch([calOpen, range, offset, scope], () => nextTick(syncCalMore));
</script>

<template>
  <div class="page resources">
    <header class="page-head page-head--sticky page-head--row">
      <button class="ui-btn ui-icon-btn page-head__back" aria-label="Back to home"
              title="Back to home" @click="$emit('back')"><Icon name="chevron" :size="18" /></button>
      <div class="page-head__greet">
        <h1 class="page-title">Resources</h1>
        <p class="page-sub">{{ dayName }} · <span class="ltr">{{ dateLabel }}</span>
          · <span class="ltr">{{ timeLabel }}</span></p>
      </div>
      <div class="page-head__tools">
        <button class="ui-btn ui-btn-quiet page-head__action" @click="calOpen = true">
          <Icon name="calendar" :size="16" />Team board
        </button>
        <div class="tabs">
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

    <div class="res-row">
    <section class="card msgs">
      <h3 class="section-title">Notices <span class="muted">({{ allMessages.length }})</span></h3>
      <div class="alerts">
        <div v-for="a in dueMessages" :key="a.text" class="alert alert--due">
          <Icon name="clock" :size="16" />
          <span><strong class="alert__due">{{ a.due }}</strong>{{ a.text }}</span>
        </div>
        <div v-for="a in messages" :key="a.text" class="alert" :class="`alert--${a.kind}`">
          <Icon :name="alertIcon[a.kind] || 'alert'" :size="16" />
          <span>{{ a.text }}</span>
        </div>
      </div>
    </section>

    <section class="card ops-table-card res-table">
      <div class="vsec__head">
        <h3 class="section-title">My team <span class="muted">({{ myTeam.length }} of {{ staff.length }})</span></h3>
        <label class="search team-search">
          <Icon name="search" />
          <input v-model="teamQuery" type="search" placeholder="Search by full name or staff no."
                 aria-label="Search interviewers" />
          <button v-if="teamQuery" class="search__clear" aria-label="Clear"
                  @click.prevent="teamQuery = ''"><Icon name="close" :size="18" /></button>
        </label>
      </div>
      <p class="muted">Your team sets what shows by default on the operations screen and in the assignment list. You can change it at any time.</p>
      <div class="table-wrap">
        <table v-if="teamRows.length" class="table">
          <thead>
            <tr><th>Interviewer</th><th>Staff no.</th><th>Team lead</th><th>Accreditations</th><th>Daily quota</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="i in teamRows" :key="i.id" class="is-clickable"
                :title="`Open profile of ${fullName(i)}`" @click="$emit('interviewer', i)">
              <td>
                <span class="who-line"><PersonIcon :gender="i.gender" /><strong>{{ fullName(i) }}</strong></span>
              </td>
              <td><span class="ltr">{{ i.staffNo }}</span></td>
              <td class="cell-nowrap">
                <StatusChip :label="isMine(i) ? 'My team' : leadName(i)" :tone="leadTone(i)" />
              </td>
              <td>
                <span class="tag-row">
                  <span v-for="c in i.certs" :key="c" class="tag">{{ c }}</span>
                  <span v-if="!i.certs.length" class="muted">-</span>
                </span>
              </td>
              <td><span class="ltr">{{ i.capacity }}</span></td>
              <td class="cell-end">
                <button class="ui-btn btn-sm" :class="isMine(i) ? 'ui-btn-cancel' : 'ui-btn-outline'"
                        @click.stop="toggleMine(i)">
                  {{ isMine(i) ? 'Remove from team' : 'Add to team' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-else class="empty">
          {{ staff.length ? 'No interviewer matches the search.' : 'No interviewers in the teams.' }}
        </div>
      </div>
    </section>
    </div>

    <div v-if="calOpen" class="panel-scrim panel-scrim--full" @click="calOpen = false"></div>
    <section v-if="calOpen" class="card ops-table-card res-table res-cal card--full"
             role="dialog" aria-modal="true" aria-label="Team board">
      <div class="vsec__head">
        <h3 class="section-title">Team board</h3>
        <div class="range-nav">
          <button class="range-nav__btn range-nav__btn--prev" aria-label="Previous range" @click="move(-1)"><Icon name="chevron" :size="16" /></button>
          <strong class="range-nav__label">{{ rangeLabel }}</strong>
          <button class="range-nav__btn range-nav__btn--next" aria-label="Next range" @click="move(1)"><Icon name="chevron" :size="16" /></button>
        </div>
        <button v-if="offset !== 0" class="link-plain range-nav__today" @click="today">Back to today</button>
        <div class="tabs res-cal__scope">
          <button v-for="sc in scopes" :key="sc.key" type="button" class="tabs__opt" role="tab"
                  :aria-selected="scope === sc.key" :class="{ 'is-on': scope === sc.key }"
                  @click="scope = sc.key">
            <Transition name="tab-icon">
              <Icon v-if="scope === sc.key" :name="sc.icon" :size="16" />
            </Transition>{{ sc.label }}
          </button>
        </div>
        <div class="tabs tabs--sm">
          <button v-for="r in planRanges" :key="r.key" class="tabs__btn"
                  :class="{ 'is-on': range === r.key }" @click="range = r.key">{{ r.label }}</button>
        </div>
        <button class="ui-btn ui-icon-btn card__full" aria-label="Close" title="Close"
                @click="calOpen = false"><Icon name="close" :size="16" /></button>
      </div>

      <div v-if="byDay && unplanned.people" class="plan-empty" role="status">
        <Icon name="calendar" :size="18" />
        <span v-if="unplanned.all"><strong>Shifts for this week have not been rostered yet.</strong>
          Click a cell to set that day’s shift.</span>
        <span v-else><strong>Rostering for this week is not complete.</strong>
          <template v-if="unplanned.people === 1">1 interviewer still has shifts missing.</template>
          <template v-else><span class="ltr">{{ unplanned.people }}</span> interviewers still have shifts missing.</template></span>
      </div>

      <div ref="calWrap" class="table-wrap" :class="{ 'is-more': calMore }" @scroll.passive="syncCalMore">
        <div v-if="!staff.length && !casual.length" class="empty">No interviewers on the shift board.</div>
        <table v-else class="table plan">
          <thead>
            <tr>
              <th class="plan__name">Interviewer</th>
              <template v-if="byDay">
                <th v-for="(d, i) in planDays" :key="d.key" :class="{ 'is-today': d.today }">
                  {{ d.name }}<span class="plan__date ltr">{{ d.date }}</span>
                </th>
              </template>
              <th v-for="w in weekCols" v-else :key="w.key">
                <button class="plan__week" :title="`Open ${w.name} to edit`" @click="openWeek(w.idx)">
                  <span class="plan__week-name">{{ w.name }}</span><span class="plan__date ltr">{{ w.date }}</span>
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="g in calGroups" :key="g.key">
            <tr v-if="g.label" class="plan__group">
              <td :colspan="byDay ? 1 : calCols">{{ g.label === 'My team' || g.label === 'No team lead' ? g.label : `Team of ${g.label}` }}
                <span class="muted">({{ g.rows.length }})</span></td>
              <template v-if="byDay">
                <td v-for="(d, i) in planDays" :key="d.key">
                  <span class="plan__sum">{{ teamCount(g.rows, i) }} interviewing</span>
                </td>
              </template>
            </tr>
            <tr v-for="v in g.rows" :key="v.id">
              <td class="plan__name">
                <div class="plan__who">
                  <PersonIcon :gender="v.gender" />
                  <button class="link-cell" :title="`Open profile of ${fullName(v)}`" @click="$emit('interviewer', v)">
                    <strong>{{ fullName(v) }}</strong>
                  </button>
                  <span class="plan__certs">{{ v.certs.length ? v.certs.join(' · ') : 'No accreditations' }}</span>
                </div>
              </td>
              <template v-if="byDay">
                <td v-for="(d, i) in planDays" :key="d.key" class="plan__cell" :class="{ 'is-today': d.today }">
                  <button v-if="cell(v.id, i).length" class="shift-set"
                          :aria-expanded="!!edit && edit.id === v.id && edit.day === i"
                          :aria-label="`Tasks of ${fullName(v)} on ${d.name}: ${cell(v.id, i).map((k) => shiftTypes[k].label).join(', ')}`"
                          @click="toggleEdit($event, v.id, i)">
                    <span v-for="k in cell(v.id, i)" :key="k" class="shift" :class="`shift--${k}`">{{ shiftTypes[k].short }}</span>
                  </button>
                  <button v-else class="shift shift--none" :aria-label="`Set shift for ${fullName(v)} on ${d.name}`"
                          @click="toggleEdit($event, v.id, i)"><Icon name="plus" :size="14" /></button>
                  <ShiftMenu v-if="edit && edit.id === v.id && edit.day === i" :cell="cell(v.id, i)" :up="edit.up"
                             @close="edit = null" />
                </td>
              </template>
              <td v-for="w in weekCols" v-else :key="w.key" class="plan__cell plan__cell--week">
                <span v-for="[k, n] in weekSummary(v.id, w.idx)" :key="k" class="shift shift--sm" :class="`shift--${k}`"
                      @pointerenter="tipHover($event, v.id, w.idx)" @pointerleave="tipLeave($event)"
                      @click="tipTap($event, v.id, w.idx)">
                  {{ shiftTypes[k].short }} ×{{ n }}
                </span>
                <span v-if="!weekSummary(v.id, w.idx).length" class="plan__none">Not rostered</span>
                <div v-if="tip && tip.id === v.id && tip.week === w.idx" class="week-tip"
                     :class="{ 'week-tip--up': tip.up, 'week-tip--end': tip.end }" role="tooltip">
                  <strong class="week-tip__who">{{ fullName(v) }}</strong>
                  <span class="week-tip__range">{{ w.name }} · <span class="ltr">{{ w.date }}</span></span>
                  <ul class="week-tip__days">
                    <li v-for="(tasks, di) in planFor(w.idx)[v.id]" :key="di">
                      <span class="week-tip__day">{{ DAY_NAMES[di] }} <span class="ltr">{{ fmt(dateOf(w.idx, di)) }}</span></span>
                      <span v-if="tasks.length" class="week-tip__types">
                        <span v-for="k in tasks" :key="k" class="week-tip__type"><span class="shift-dot" :class="`shift--${k}`"></span>{{ shiftTypes[k].label }}</span>
                      </span>
                      <span v-else class="week-tip__type muted">Not rostered</span>
                    </li>
                  </ul>
                </div>
              </td>
            </tr>
            </template>

            <tr v-if="scope === 'all' && casual.length" class="plan__group">
              <td :colspan="byDay ? 1 : calCols">Casual interviewers <span class="muted">({{ casual.length }})</span></td>
              <template v-if="byDay">
                <td v-for="(d, i) in planDays" :key="d.key">
                  <span class="plan__sum">{{ casual.filter((r) => casualCell(r, i) === 'interview').length }} interviewing</span>
                </td>
              </template>
            </tr>
            <tr v-for="r in casual" :key="r.id" class="plan__casual">
              <td class="plan__name">
                <div class="plan__who">
                  <PersonIcon :gender="r.gender" />
                  <strong>{{ r.honorific }} {{ r.name }}</strong>
                  <span class="plan__certs">Casual · {{ r.certs.join(' · ') }}</span>
                </div>
              </td>
              <template v-if="byDay">
                <td v-for="(d, i) in planDays" :key="d.key" class="plan__cell" :class="{ 'is-today': d.today }">
                  <span v-if="casualCell(r, i)" class="shift" :class="`shift--${casualCell(r, i)}`">{{ shiftTypes[casualCell(r, i)].short }}</span>
                  <span v-else class="muted">-</span>
                </td>
              </template>
              <td v-for="w in weekCols" v-else :key="w.key" class="plan__cell">
                <span v-if="w.idx <= PLANNED_UNTIL" class="shift shift--sm shift--interview">Interview ×3</span>
                <span v-else class="plan__none">Not rostered</span>
              </td>
            </tr>
          </tbody>
          <tfoot v-if="byDay">
            <tr>
              <td class="plan__name">Planned vs demand</td>
              <td v-for="(d, i) in planDays" :key="d.key" class="plan__cell" :class="{ 'is-today': d.today }">
                <span class="plan__sum">{{ dayCount(i, 'interview') }} interviewing · {{ d.demand }} invitations</span>
                <span v-if="dayGap(i) && !unplanned.people" class="plan__gap">short {{ dayGap(i) }}</span>
              </td>
            </tr>
            <tr class="plan__mix">
              <td class="plan__name">Invited</td>
              <td v-for="d in planDays" :key="d.key" class="plan__cell" :class="{ 'is-today': d.today }">
                <span class="plan__sum"><span>{{ d.minors }} under 18</span> · <span>{{ d.intl }} intl</span></span>
              </td>
            </tr>
            <tr class="plan__mix">
              <td class="plan__name">On interviews</td>
              <td v-for="(d, i) in planDays" :key="d.key" class="plan__cell" :class="{ 'is-today': d.today }">
                <span class="plan__sum"><span>{{ dayMix(i).minors }} for U18</span> · <span>{{ dayMix(i).intl }} intl</span> · <span>{{ dayMix(i).sub }} alt</span></span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="legend">
        <span v-for="(t, k) in shiftTypes" :key="k" class="legend__item">
          <span class="shift-dot" :class="`shift--${k}`"></span>{{ t.label }}
        </span>
      </div>
    </section>
  </div>
</template>

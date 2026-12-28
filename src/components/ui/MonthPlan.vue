<!-- Monthly board of one interviewer. -->
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { shiftTypes, interviewers } from '../../data/mock.js';
import { DAY_NAMES, MONTHS, TODAY, dateOf, weekOf, planFor, loans, removeLoan } from '../../composables/usePlan.js';
import Icon from './Icon.vue';
import ShiftMenu from './ShiftMenu.vue';

const props = defineProps({ personId: { type: String, required: true } });
defineEmits(['board']);

const shift = ref(0);
const first = computed(() => new Date(TODAY.getFullYear(), TODAY.getMonth() + shift.value, 1));
const label = computed(() => `${MONTHS[first.value.getMonth()]} ${first.value.getFullYear()}`);

const person = computed(() => interviewers.find((v) => v.id === props.personId));
const WEEKDAYS = ['Sunday', ...DAY_NAMES, 'Saturday'];
const birthday = computed(() => {
  const p = person.value;
  if (!p?.birthMonth || p.birthMonth - 1 !== first.value.getMonth()) return null;
  const d = new Date(first.value.getFullYear(), p.birthMonth - 1, p.birthDay);
  return { day: p.birthDay, offGrid: d.getDay() === 0 || d.getDay() === 6, name: WEEKDAYS[d.getDay()],
           date: `${String(p.birthDay).padStart(2, '0')}/${String(p.birthMonth).padStart(2, '0')}` };
});

const weeks = computed(() => {
  const m = first.value.getMonth();
  const last = new Date(first.value.getFullYear(), m + 1, 0);
  const rows = [];
  for (let w = weekOf(first.value); w <= weekOf(last); w += 1) {
    const plan = planFor(w)[props.personId];
    const days = DAY_NAMES.map((_, i) => {
      const d = dateOf(w, i);
      return { key: `${w}-${i}`, week: w, idx: i, num: d.getDate(), inMonth: d.getMonth() === m,
               today: d.getTime() === TODAY.getTime(), tasks: plan?.[i] || [],
               birthday: d.getMonth() === m && birthday.value?.day === d.getDate() };
    });
    if (days.some((d) => d.inMonth)) rows.push({ key: w, days });
  }
  return rows;
});

const myLoans = computed(() => loans.filter((l) => l.personId === props.personId));
const dropping = ref(null);
function dropLoan(id) { removeLoan(id); dropping.value = null; }

const edit = ref(null);
function toggle(e, d) {
  if (edit.value?.key === d.key) { edit.value = null; return; }
  const r = e.currentTarget.getBoundingClientRect();
  edit.value = { key: d.key, up: window.innerHeight - r.bottom < 380 && r.top > 380, end: window.innerWidth - r.right < 220 };
}
function onOutside(e) { if (edit.value && !e.target.closest('.mplan__day')) edit.value = null; }
function onEsc(e) { if (e.key === 'Escape') edit.value = null; }
onMounted(() => {
  document.addEventListener('pointerdown', onOutside);
  window.addEventListener('keydown', onEsc);
});
onUnmounted(() => {
  document.removeEventListener('pointerdown', onOutside);
  window.removeEventListener('keydown', onEsc);
});
</script>

<template>
  <section class="card mplan" aria-label="Monthly board">
    <div class="vsec__head">
      <h3 class="section-title">Monthly board</h3>
      <button class="mplan__board" title="Go to the team board" aria-label="Go to the team board"
              @click="$emit('board')"><Icon name="calendar" :size="16" /></button>
      <div class="range-nav">
        <button class="range-nav__btn range-nav__btn--prev" aria-label="Previous month" @click="shift -= 1"><Icon name="chevron" :size="16" /></button>
        <strong class="range-nav__label">{{ label }}</strong>
        <button class="range-nav__btn range-nav__btn--next" aria-label="Next month" @click="shift += 1"><Icon name="chevron" :size="16" /></button>
      </div>
    </div>
    <div class="mplan__grid" role="table">
      <div class="mplan__row mplan__row--head" role="row">
        <span v-for="n in DAY_NAMES" :key="n" role="columnheader">{{ n }}</span>
      </div>
      <div v-for="w in weeks" :key="w.key" class="mplan__row" role="row">
        <div v-for="d in w.days" :key="d.key" class="mplan__day" role="cell"
             :class="{ 'is-out': !d.inMonth, 'is-today': d.today }">
          <span class="mplan__num"><span class="ltr">{{ d.num }}</span>
            <span v-if="d.birthday" class="mplan__cake" title="Birthday" role="img" aria-label="Birthday"><Icon name="cake" :size="16" /></span></span>
          <button v-if="d.tasks.length && d.inMonth" class="shift-set shift-set--col"
                  :aria-expanded="edit?.key === d.key" @click="toggle($event, d)">
            <span v-for="k in d.tasks" :key="k" class="shift mplan__shift" :class="`shift--${k}`">{{ shiftTypes[k].short }}</span>
          </button>
          <span v-else-if="d.tasks.length" class="shift-set shift-set--col shift-set--static">
            <span v-for="k in d.tasks" :key="k" class="shift mplan__shift" :class="`shift--${k}`">{{ shiftTypes[k].short }}</span>
          </span>
          <button v-else-if="d.inMonth" class="shift shift--none mplan__shift" aria-label="Assign a task"
                  :aria-expanded="edit?.key === d.key" @click="toggle($event, d)"><Icon name="plus" :size="14" /></button>
          <ShiftMenu v-if="edit?.key === d.key" :cell="d.tasks" :up="edit.up" :end="edit.end"
                     @close="edit = null" />
        </div>
      </div>
    </div>
    <button v-if="shift !== 0" class="link-plain range-nav__today mplan__back" @click="shift = 0">Back to today</button>
    <p v-if="birthday?.offGrid" class="mplan__bday">
      <Icon name="cake" :size="16" />Birthday on {{ birthday.name }}, <span class="ltr">{{ birthday.date }}</span>
    </p>
    <ul v-if="myLoans.length" class="mplan__loans">
      <li v-for="l in myLoans" :key="l.id" class="mplan__loan">
        <Icon name="routing" :size="16" />
        <span class="mplan__loan-text">Cover at {{ l.campus }}
          <span class="mplan__loan-dates"><span class="ltr">{{ l.from }}</span> - <span class="ltr">{{ l.to }}</span></span></span>
        <span v-if="dropping === l.id" class="mplan__loan-ask">Cancel it?
          <button class="link-plain link-accent" @click="dropLoan(l.id)">Yes</button>
          <button class="link-plain" @click="dropping = null">No</button></span>
        <button v-else class="link-plain link-accent" @click="dropping = l.id">Cancel cover</button>
      </li>
    </ul>
  </section>
</template>

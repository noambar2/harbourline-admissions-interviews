<!-- Date input with a month/year picker. -->
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import Icon from './Icon.vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  required: Boolean,
  align: { type: String, default: 'start' },
});
const emit = defineEmits(['update:modelValue']);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const YEARS_BACK = 19;

// Secondary hint under the field and in the picker: school term and weekday.
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const termOf = (m) => `Term ${Math.floor(m / 3) + 1}`;
const hintOf = (date) => `${WEEKDAYS[date.getDay()]} · ${termOf(date.getMonth())}`;
const yearHint = (y) => `’${String(y).slice(2)}`;

const pad = (n) => String(n).padStart(2, '0');
const thisYear = new Date().getFullYear();
function parse(v) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(String(v || '').trim());
  if (!m) return null;
  let y = Number(m[3]);
  if (y < 100) y += 2000 + y > thisYear + 5 ? 1900 : 2000;
  const d = new Date(y, Number(m[2]) - 1, Number(m[1]));
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
}
const picked = computed(() => parse(props.modelValue));
const fieldHint = computed(() => (picked.value ? hintOf(picked.value) : ''));

const open = ref(false);
const stage = ref('year');
const year = ref(thisYear);
const month = ref(0);
const root = ref(null);

const years = computed(() => Array.from({ length: YEARS_BACK + 1 }, (_, i) => thisYear - i));
const cells = computed(() => {
  const first = (new Date(year.value, month.value, 1).getDay() + 6) % 7;
  const count = new Date(year.value, month.value + 1, 0).getDate();
  return [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
});
const monthHint = computed(() => termOf(month.value));

function toggle() {
  open.value = !open.value;
  if (!open.value) return;
  stage.value = 'year';
  year.value = picked.value?.getFullYear() ?? thisYear;
  month.value = picked.value?.getMonth() ?? 0;
}
function pickYear(y) { year.value = y; stage.value = 'month'; }
function pickMonth(m) { month.value = m; stage.value = 'day'; }
function pickDay(d) {
  emit('update:modelValue', `${pad(d)}/${pad(month.value + 1)}/${year.value}`);
  open.value = false;
}
const isPicked = (d) => picked.value && picked.value.getFullYear() === year.value
  && picked.value.getMonth() === month.value && picked.value.getDate() === d;

function onOutside(e) { if (open.value && !root.value?.contains(e.target)) open.value = false; }
onMounted(() => document.addEventListener('pointerdown', onOutside));
onUnmounted(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
  <div ref="root" class="field field--date datef" @keydown.esc="open = false">
    <label class="field__label" :for="`datef-${label}`">{{ label }} <span v-if="required" class="req">*</span></label>
    <div class="datef__box">
      <input :id="`datef-${label}`" :value="modelValue" class="input ltr" dir="ltr" inputmode="numeric"
             placeholder="dd/mm/yyyy" maxlength="10" :required="required"
             @input="emit('update:modelValue', $event.target.value)" />
      <button type="button" class="datef__btn" :aria-label="`Choose ${label} from calendar`" :aria-expanded="open" @click="toggle">
        <Icon name="calendar" :size="16" />
      </button>
    </div>
    <span class="datef__hint">{{ fieldHint || ' ' }}</span>

    <div v-if="open" class="datef__pop" :class="`datef__pop--${align}`" role="dialog" :aria-label="`Choose ${label}`">
      <div class="datef__crumbs">
        <button type="button" class="link-plain" :class="{ 'is-here': stage === 'year' }" @click="stage = 'year'">
          {{ stage === 'year' ? 'Choose a year' : year }}
          <span v-if="stage !== 'year'" class="datef__crumb-hint">{{ stage === 'day' ? monthHint : yearHint(year) }}</span>
        </button>
        <template v-if="stage === 'day'">
          <Icon name="chevron" :size="14" />
          <button type="button" class="link-plain" @click="stage = 'month'">{{ MONTHS[month] }}</button>
        </template>
        <span v-else-if="stage === 'month'" class="muted">· choose a month</span>
      </div>

      <div v-if="stage === 'year'" class="datef__grid datef__grid--years">
        <button v-for="y in years" :key="y" type="button" class="datef__cell datef__cell--year"
                :class="{ 'is-on': picked && picked.getFullYear() === y }" @click="pickYear(y)">
          <strong class="ltr">{{ y }}</strong>
          <span>{{ yearHint(y) }}</span>
        </button>
      </div>

      <div v-else-if="stage === 'month'" class="datef__grid datef__grid--months">
        <button v-for="(m, i) in MONTHS" :key="m" type="button" class="datef__cell"
                :class="{ 'is-on': picked && picked.getFullYear() === year && picked.getMonth() === i }"
                @click="pickMonth(i)">{{ m }}</button>
      </div>

      <div v-else class="datef__grid datef__grid--days">
        <span v-for="(d, i) in DAYS" :key="i" class="datef__dow">{{ d }}</span>
        <template v-for="(d, i) in cells" :key="i">
          <span v-if="d === null"></span>
          <button v-else type="button" class="datef__cell datef__cell--day ltr"
                  :class="{ 'is-on': isPicked(d) }" @click="pickDay(d)">{{ d }}</button>
        </template>
      </div>
    </div>
  </div>
</template>

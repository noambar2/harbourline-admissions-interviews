<!-- Add/edit form for a school in the data verification step. -->
<script setup>
import { ref, computed, watch } from 'vue';
import { institutionTypes } from '../../data/mock.js';
import { schoolDirectory, cities } from '../../data/schools.js';
import DateField from './DateField.vue';
import SearchSelect from './SearchSelect.vue';
import SelectField from './SelectField.vue';

const props = defineProps({
  draft: { type: Object, required: true },
  valid: Boolean,
  title: { type: String, default: '' },
  firstGradeYear: { type: Number, default: null },
});
const emit = defineEmits(['save', 'cancel', 'shift']);

const schoolOptions = computed(() => schoolDirectory
  .filter((s) => (!props.draft.city || s.city === props.draft.city) && (!props.draft.type || s.type === props.draft.type))
  .map((s) => s.name));
const inDirectory = (name) => schoolDirectory.some((s) => s.name === name);
const manual = ref(Boolean(props.draft.name) && !inDirectory(props.draft.name));
function pickSchool(name) {
  props.draft.name = name;
  const s = schoolDirectory.find((x) => x.name === name);
  if (s && !props.draft.city) props.draft.city = s.city;
  if (s && !props.draft.type) props.draft.type = s.type;
}
function toOther(typed) { manual.value = true; props.draft.name = typed; }
function toList() { manual.value = false; props.draft.name = ''; }
watch(() => [props.draft.city, props.draft.type], () => {
  if (!manual.value && !props.draft.abroad && props.draft.name && !schoolOptions.value.includes(props.draft.name)) props.draft.name = '';
});
watch(() => props.draft.abroad, (abroad) => {
  if (abroad) props.draft.city = '';
  else if (props.draft.name && !inDirectory(props.draft.name)) manual.value = true;
});
const schoolEmpty = computed(() => (props.draft.city || props.draft.type
  ? 'No school matches the selected city and type' : 'No school found with that name'));

const RANGES = [
  { label: 'Years 1–6', first: 1, last: 6, type: 'Primary school' },
  { label: 'Years 7–9', first: 7, last: 9, type: 'Junior secondary' },
  { label: 'Years 7–12', first: 7, last: 12, type: 'Secondary college' },
  { label: 'Years 10–12', first: 10, last: 12, type: 'Secondary college' },
];
const datesOf = (r, base = props.firstGradeYear) => ({
  from: `01/02/${base + r.first - 1}`,
  to: `15/12/${base + r.last - 1}`,
});
function shift(by) {
  const active = RANGES.find(isRange);
  emit('shift', by);
  if (active) Object.assign(props.draft, datesOf(active, props.firstGradeYear + by));
}
const isRange = (r) => props.draft.from === datesOf(r).from && props.draft.to === datesOf(r).to;
function applyRange(r) {
  Object.assign(props.draft, datesOf(r));
  props.draft.grades = r.label;
  if (!props.draft.type) props.draft.type = r.type;
}
</script>

<template>
  <form class="inst-form" @submit.prevent="valid && $emit('save')">
    <div class="inst-form__head">
      <strong v-if="title" class="inst-form__title">{{ title }}</strong>
      <label class="switch">
        <input v-model="draft.abroad" type="checkbox" />
        <span class="switch__track"><span class="switch__thumb"></span></span>
        <span>Overseas study</span>
      </label>
    </div>

    <div class="inst-form__fields">
      <SearchSelect v-if="!draft.abroad" v-model="draft.city" :options="cities" label="City" required
                    placeholder="Select a city" empty="No city found with that name" />
      <label class="field">
        <span class="field__label">School type <span class="req">*</span></span>
        <SelectField v-model="draft.type" :options="institutionTypes" />
      </label>
      <label v-if="draft.abroad || manual" class="field field--grow">
        <span class="field__label">
          School name <span class="req">*</span>
          <button v-if="!draft.abroad" type="button" class="link-plain inst-form__back" @click="toList">Back to the list</button>
        </span>
        <input v-model="draft.name" class="input" placeholder="Type the school name" required />
      </label>
      <SearchSelect v-else class="field--grow" :model-value="draft.name" :options="schoolOptions" label="School" required other
                    :empty="schoolEmpty" @update:model-value="pickSchool" @other="toOther" />
    </div>

    <div v-if="firstGradeYear" class="grade-ranges">
      <span class="field__label">Quick fill by year level · standard path, no gaps</span>
      <div class="grade-ranges__row">
        <div class="grade-ranges__opts">
          <button v-for="r in RANGES" :key="r.label" type="button" class="grade-ranges__opt"
                  :class="{ 'is-on': isRange(r) }" :aria-pressed="isRange(r)" @click="applyRange(r)">{{ r.label }}</button>
        </div>
        <div class="grade-ranges__base">
          <span>Year 1 by age: <strong class="ltr">{{ firstGradeYear }}</strong></span>
          <button type="button" class="link-plain" @click="shift(-1)">Year earlier</button>
          <button type="button" class="link-plain" @click="shift(1)">Year later</button>
        </div>
      </div>
    </div>

    <div class="inst-form__fields inst-form__fields--dates">
      <DateField v-model="draft.from" label="From" required />
      <DateField v-model="draft.to" label="To" required />
      <label class="field field--short">
        <span class="field__label">Year levels</span>
        <input v-model="draft.grades" class="input" placeholder="e.g. 8 - 12" />
      </label>
      <div class="form-actions">
        <button type="button" class="ui-btn ui-btn-secondary" @click="$emit('cancel')">Cancel</button>
        <button type="submit" class="ui-btn ui-btn-primary" :disabled="!valid">Save</button>
      </div>
    </div>
  </form>
</template>

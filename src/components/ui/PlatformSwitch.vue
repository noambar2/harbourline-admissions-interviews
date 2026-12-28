<!-- Mock switches: display, role and data set. -->
<script setup>
import { usePlatform, setForced } from '../../composables/usePlatform.js';
import { useRole, setRole } from '../../composables/useRole.js';
import { useMockData, setEmpty } from '../../composables/useMockData.js';

defineProps({ compact: Boolean });

const { detected, forced } = usePlatform();
const { role } = useRole();
const { empty } = useMockData();

const views = [
  { value: null, label: 'Auto', short: 'A' },
  { value: 'tablet', label: 'Tablet', short: 'T' },
  { value: 'desktop', label: 'Desktop', short: 'D' },
];
const roles = [
  { value: 'interviewer', label: 'Interviewer', short: 'Int' },
  { value: 'lead', label: 'Team lead', short: 'TL' },
];
const datasets = [
  { value: false, label: 'With data', short: 'Data' },
  { value: true, label: 'Empty states', short: 'Empty' },
];
</script>

<template>
  <div class="mockbar" :class="{ 'mockbar--compact': compact }">
    <div class="mockbar__set" role="group" aria-label="Display">
      <button v-for="o in views" :key="o.label" class="mockbar__opt" :class="{ 'is-on': forced === o.value }"
              :title="o.value === null ? `Auto (${detected === 'tablet' ? 'Tablet' : 'Desktop'})` : o.label"
              @click="setForced(o.value)">{{ compact ? o.short : o.label }}</button>
    </div>
    <div class="mockbar__set" role="group" aria-label="Role">
      <button v-for="r in roles" :key="r.value" class="mockbar__opt" :class="{ 'is-on': role === r.value }"
              :title="r.label" @click="setRole(r.value)">{{ compact ? r.short : r.label }}</button>
    </div>
    <div class="mockbar__set" role="group" aria-label="Data">
      <button v-for="d in datasets" :key="d.label" class="mockbar__opt" :class="{ 'is-on': empty === d.value }"
              :title="d.label" @click="setEmpty(d.value)">{{ compact ? d.short : d.label }}</button>
    </div>
  </div>
</template>

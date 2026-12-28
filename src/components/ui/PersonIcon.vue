<!-- Person icon. -->
<script setup>
import { computed } from 'vue';

const props = defineProps({
  gender: { type: String, default: 'f' },
  size: { type: Number, default: 18 },
  plain: Boolean,
});
const female = computed(() => props.gender === 'f');
const HEAD = 'M9.66667 9.50033C11.2775 9.50033 12.5833 8.19449 12.5833 6.58366C12.5833 4.97283 11.2775 3.66699 9.66667 3.66699C8.05584 3.66699 6.75 4.97283 6.75 6.58366C6.75 8.19449 8.05584 9.50033 9.66667 9.50033Z';
const BODY_F = 'M10.9167 12.0007H8.41667L3 20.334H16.3333L10.9167 12.0007Z';
const BODY_M = 'M10.9167 20.3333H8.41667L3 12H16.3333L10.9167 20.3333Z';
const paths = computed(() => [HEAD, female.value ? BODY_F : BODY_M]);
</script>

<template>
  <svg class="person-icon" :class="[female ? 'person-icon--f' : 'person-icon--m', { 'person-icon--plain': plain }]"
       :width="size" :height="size" viewBox="0 0 20 24"
       :fill="plain ? 'none' : 'currentColor'" stroke="currentColor" stroke-width="1.25"
       stroke-linecap="round" stroke-linejoin="round"
       role="img" :aria-label="plain ? (female ? 'Female' : 'Male') : (female ? 'Interviewer' : 'Interviewer')">
    <path v-for="d in paths" :key="d" :d="d" />
  </svg>
</template>

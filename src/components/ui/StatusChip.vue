<!-- Status chip. -->
<script setup>
import { computed } from 'vue';
import { statusMeta } from '../../data/mock.js';
import { useRole } from '../../composables/useRole.js';
const props = defineProps({ status: String, label: String, tone: String });
const { isLead } = useRole();
const meta = computed(() => statusMeta[props.status] ?? { label: props.label, chip: props.tone ?? 'neutral' });
const text = computed(() => {
  if (props.label) return props.label;
  if (!isLead.value && meta.value.byInterviewer) return meta.value.byInterviewer;
  return meta.value.label;
});
</script>

<template>
  <span class="ui-chip" :class="`ui-chip-${meta.chip}`">{{ text }}</span>
</template>

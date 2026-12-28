<!-- Name with its title shown lighter. -->
<script setup>
import { computed } from 'vue';
import { honorifics } from '../../data/mock.js';

const props = defineProps({ person: Object, value: String, plain: Boolean });
const parts = computed(() => {
  if (props.person) return { honorific: props.person.honorific, name: props.person.name };
  const v = (props.value || '').trim();
  const i = v.indexOf(' ');
  if (i === -1 || !honorifics.includes(v.slice(0, i))) return { honorific: '', name: v };
  return { honorific: v.slice(0, i), name: v.slice(i + 1) };
});
</script>

<template>
  <span class="titled-name">
    <span v-if="parts.honorific" class="titled-name__title">{{ parts.honorific }}</span>
    <strong v-if="!plain">{{ parts.name }}</strong>
    <template v-else>{{ parts.name }}</template>
  </span>
</template>

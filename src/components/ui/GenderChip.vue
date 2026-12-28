<!-- Gender chip. -->
<script setup>
import PersonIcon from './PersonIcon.vue';

defineProps({ gender: { type: String, required: true }, size: { type: Number, default: 14 } });
</script>

<template>
  <span class="ui-chip chip-icon" :class="gender === 'f' ? 'ui-chip-female' : 'ui-chip-male'">
    <PersonIcon :gender="gender" :size="size" />{{ gender === 'f' ? 'Female' : 'Male' }}
  </span>
</template>

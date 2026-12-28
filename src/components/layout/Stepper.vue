<!-- Interview task stepper. -->
<script setup>
import Icon from '../ui/Icon.vue';
defineProps({ steps: Array, current: Number });
</script>

<template>
  <ol class="stepper">
    <li v-for="(s, i) in steps" :key="s" class="stepper__step"
        :class="{ 'is-done': i < current, 'is-current': i === current }">
      <span class="stepper__dot"><Icon v-if="i < current" name="check" :size="14" /></span>
      <span class="stepper__label">{{ s }}</span>
    </li>
  </ol>
</template>

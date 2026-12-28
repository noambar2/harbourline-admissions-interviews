<!-- Search bar for applicant profiles. -->
<script setup>
import Icon from '../ui/Icon.vue';

defineProps({ modelValue: { type: String, default: '' } });
defineEmits(['update:modelValue']);
</script>

<template>
  <div class="ops">
    <label class="search ops__search">
      <Icon name="search" />
      <input :value="modelValue" type="search" placeholder="Search applicant profiles by name or ID"
             aria-label="Search applicant profiles by name or applicant ID"
             @input="$emit('update:modelValue', $event.target.value)" />
      <button v-if="modelValue" class="search__clear" aria-label="Clear"
              @click.prevent="$emit('update:modelValue', '')"><Icon name="close" :size="18" /></button>
    </label>
  </div>
</template>

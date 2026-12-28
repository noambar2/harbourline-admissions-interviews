<!-- Applicant profile (read-only briefing). -->
<script setup>
import BriefStep from './steps/BriefStep.vue';
import Icon from '../components/ui/Icon.vue';
import PersonBanner from '../components/layout/PersonBanner.vue';
import LoginSection from '../components/ui/LoginSection.vue';

defineProps({ person: { type: Object, required: true }, action: { type: String, default: '' } });
defineEmits(['back', 'interview']);
</script>

<template>
  <PersonBanner :person="person">
    <template #action>
      <button class="ui-btn ui-icon-btn banner__back" aria-label="Back" title="Back"
              @click="$emit('back')"><Icon name="chevron" :size="18" /></button>
    </template>
    <template v-if="action" #cta>
      <button class="ui-btn ui-btn-outline banner__cta" @click="$emit('interview')">{{ action }}</button>
    </template>
  </PersonBanner>
  <BriefStep :person="person" embedded>
    <template #top><LoginSection :person="person" /></template>
  </BriefStep>
</template>

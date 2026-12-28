<!-- Interview guidelines selected for an applicant. -->
<script setup>
import { computed } from 'vue';
import { useGuidelines, guidelineOptions, MAX_GUIDELINES } from '../../composables/useGuidelines.js';
import Icon from './Icon.vue';

const props = defineProps({ person: Object });
const { list, isFull, add, remove } = useGuidelines(() => props.person?.id);

const isOn = (g) => list.value.includes(g);
const toggle = (g) => (isOn(g) ? remove(g) : add(g));
const ordered = computed(() => [...list.value, ...guidelineOptions.filter((g) => !isOn(g))]);
</script>

<template>
  <section class="card guides">
    <div class="vsec__head">
      <div class="guides__title">
        <h3 class="section-title">Interview guidelines</h3>
        <small class="muted">{{ list.length ? `${list.length} of ${MAX_GUIDELINES}` : 'No guidelines' }}</small>
      </div>

      <TransitionGroup tag="div" name="guides-move" class="seg seg--wrap guides__pills" role="group"
                       aria-label="Interview guidelines">
        <button v-for="g in ordered" :key="g" type="button" class="seg__opt"
                :class="{ 'is-on': isOn(g) }" :aria-pressed="isOn(g)" :disabled="!isOn(g) && isFull"
                @click="toggle(g)"><Icon v-if="isOn(g)" name="check" :size="14" />{{ g }}</button>
      </TransitionGroup>
    </div>
  </section>
</template>

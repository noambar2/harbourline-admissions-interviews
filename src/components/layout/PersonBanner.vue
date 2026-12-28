<!-- Applicant banner shown at the top of an interview task. -->
<script setup>
import { computed } from 'vue';
import { personFacts } from '../../data/mock.js';
import { usePlatform } from '../../composables/usePlatform.js';
const props = defineProps({ person: Object });
const { isTablet } = usePlatform();
const facts = computed(() => (isTablet.value
  ? [{ id: true, label: 'Applicant ID', value: props.person.id, ltr: true }, ...personFacts]
  : personFacts));
</script>

<template>
  <section class="banner">
    <div class="banner__body">
      <div class="banner__lead">
        <slot name="action" />
        <div class="banner__who">
          <h1 class="banner__name">{{ person.name }}</h1>
          <div class="banner__id">ID: <span class="ltr">{{ person.id }}</span></div>
        </div>
        <slot name="cta" />
      </div>
      <dl class="banner__facts">
        <div v-for="f in facts" :key="f.label" class="banner__fact" :class="{ 'banner__fact--id': f.id }">
          <dt>{{ f.label }}</dt>
          <dd><strong :class="{ ltr: f.ltr }">{{ f.value }}</strong> <span v-if="f.code" class="ltr">{{ f.code }}</span><span v-if="f.note" class="banner__note">{{ f.note }}</span></dd>
        </div>
      </dl>
    </div>
  </section>
</template>

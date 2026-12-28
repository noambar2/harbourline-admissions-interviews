<!-- Mock browser chrome shown inside the tablet device frame. -->
<script setup>
import Icon from '../ui/Icon.vue';
defineProps({
  title: { type: String, default: 'Admissions interviews' },
  url: { type: String, default: 'admissions.harbourline.example/interviews' },
});
</script>

<template>
  <div class="browser" aria-hidden="true">
    <div class="browser__tabs">
      <div class="browser__tab">
        <span class="browser__favicon"><Icon name="brand" :size="11" /></span>
        <span class="browser__tab-name">{{ title }}</span>
        <span class="browser__x"><Icon name="close" :size="11" /></span>
      </div>
      <span class="browser__plus"><Icon name="plus" :size="14" /></span>
    </div>
    <div class="browser__bar">
      <span class="browser__nav">
        <span class="browser__btn browser__btn--back"><Icon name="chevron" :size="16" /></span>
        <span class="browser__btn browser__btn--fwd is-off"><Icon name="chevron" :size="16" /></span>
        <span class="browser__btn"><Icon name="rotate" :size="14" /></span>
      </span>
      <span class="browser__pill">
        <Icon name="lock" :size="11" />
        <span class="browser__url" dir="ltr">{{ url }}</span>
      </span>
    </div>
  </div>
</template>

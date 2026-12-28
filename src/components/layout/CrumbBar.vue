<!-- Desktop breadcrumb bar. -->
<script setup>
import Icon from '../ui/Icon.vue';
import OpsUser from './OpsUser.vue';
defineProps({ crumbs: { type: Array, default: () => [] }, closable: Boolean });
defineEmits(['home', 'close']);
</script>

<template>
  <div class="crumbbar">
    <ol>
      <li v-for="(c, i) in crumbs" :key="i">
        <button v-if="i === 0" class="link-plain" @click="$emit('home')">{{ c }}</button>
        <span v-else>{{ c }}</span>
        <Icon v-if="i < crumbs.length - 1" name="chevron" :size="14" />
      </li>
    </ol>
    <OpsUser />
    <button v-if="closable" class="crumbbar__close" aria-label="Close" @click="$emit('close')"><Icon name="close" /></button>
  </div>
</template>

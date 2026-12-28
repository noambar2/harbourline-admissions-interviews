<!-- Tablet top bar with the navigation drawer. -->
<script setup>
import { ref } from 'vue';
import { navItems } from '../../data/mock.js';
import Icon from '../ui/Icon.vue';
import OpsUser from './OpsUser.vue';
defineProps({ crumbs: { type: Array, default: () => [] }, closable: Boolean, active: { type: String, default: 'interview' } });
const emit = defineEmits(['home', 'close', 'nav']);
const open = ref(false);
function go(key) { open.value = false; emit('nav', key); }
</script>

<template>
  <header class="top-bar">
    <button class="top-bar__btn" aria-label="Menu" @click="open = true"><Icon name="menu" :size="24" /></button>
    <ol class="top-bar__crumbs">
      <li v-for="(c, i) in crumbs" :key="i">
        <button v-if="i === 0" class="link-plain" @click="$emit('home')">{{ c }}</button>
        <span v-else>{{ c }}</span>
        <Icon v-if="i < crumbs.length - 1" name="chevron" :size="14" />
      </li>
    </ol>
    <OpsUser />
    <button v-if="closable" class="top-bar__btn top-bar__close" aria-label="Close" @click="$emit('close')"><Icon name="close" :size="24" /></button>
  </header>

  <div v-if="open" class="drawer-scrim" @click="open = false">
    <aside class="drawer" @click.stop>
      <div class="drawer__head">
        <strong class="drawer__brand">Harbourline Admissions</strong>
        <button class="drawer__close" aria-label="Close menu" @click="open = false"><Icon name="close" /></button>
      </div>
      <button v-for="item in navItems" :key="item.key" class="drawer__item"
              :class="{ 'is-active': item.key === active }" @click="go(item.key)">
        <Icon :name="item.icon" />{{ item.label }}
      </button>
    </aside>
  </div>
</template>

<!-- Desktop navigation rail. -->
<script setup>
import { navItems } from '../../data/mock.js';
import Icon from '../ui/Icon.vue';
defineProps({ active: { type: String, default: 'interview' } });
defineEmits(['nav']);
</script>

<template>
  <nav class="nav-rail" aria-label="Main navigation">
    <div class="nav-rail__brand">
      <span class="nav-rail__logo"><Icon name="brand" :size="20" /></span>
      <span class="nav-rail__label nav-rail__brand-name">Harbourline Admissions</span>
    </div>
    <button v-for="item in navItems" :key="item.key" class="nav-rail__item"
            :class="{ 'is-active': item.key === active }" :aria-label="item.label"
            @click="$emit('nav', item.key)">
      <Icon :name="item.icon" />
      <span class="nav-rail__label">{{ item.label }}</span>
    </button>
  </nav>
</template>

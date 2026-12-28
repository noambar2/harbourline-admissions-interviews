<!-- On-screen keyboard shown inside the tablet device frame. -->
<script setup>
import { hideKeyboard, TYPING_FIELDS } from '../../composables/useKeyboard.js';
import Icon from '../ui/Icon.vue';

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const field = () => {
  const el = document.activeElement;
  return el && el.matches && el.matches(TYPING_FIELDS) ? el : null;
};
function edit(fn) {
  const el = field();
  if (!el) return;
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const next = fn(el.value, start, end);
  if (!next) return;
  el.value = next.value;
  try { el.setSelectionRange(next.caret, next.caret); } catch {}
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
const type = (ch) => edit((v, s, e) => ({ value: v.slice(0, s) + ch + v.slice(e), caret: s + ch.length }));
const back = () => edit((v, s, e) => (s === e
  ? (s === 0 ? null : { value: v.slice(0, s - 1) + v.slice(s), caret: s - 1 })
  : { value: v.slice(0, s) + v.slice(e), caret: s }));
</script>

<template>
  <div class="kbd" @mousedown.prevent>
    <div class="kbd__bar">
      <span class="kbd__hint">Suggestions</span>
    </div>
    <div v-for="(row, i) in ROWS" :key="i" class="kbd__row">
      <button v-for="k in row" :key="k" class="kbd__key" @click="type(k)">{{ k }}</button>
    </div>
    <div class="kbd__row">
      <button class="kbd__key kbd__key--wide" @click="back()">Delete</button>
      <button class="kbd__key kbd__key--space" @click="type(' ')"></button>
      <button class="kbd__key kbd__key--wide" aria-label="Hide keyboard" @click="hideKeyboard()">
        <Icon name="chevronDown" :size="18" />
      </button>
    </div>
  </div>
</template>

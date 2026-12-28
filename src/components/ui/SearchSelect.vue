<!-- Searchable select. -->
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import Icon from './Icon.vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Array, required: true },
  label: { type: String, required: true },
  placeholder: { type: String, default: 'Search and select' },
  required: Boolean,
  other: Boolean,
  free: Boolean,
  empty: { type: String, default: 'No results found' },
});
const emit = defineEmits(['update:modelValue', 'other']);

const root = ref(null);
const open = ref(false);
const query = ref('');
const active = ref(0);

const shown = computed(() => {
  const q = query.value.trim();
  return q ? props.options.filter((o) => o.includes(q)) : props.options;
});
const rows = computed(() => shown.value.length + (props.other ? 1 : 0));

function openList() { if (open.value) return; open.value = true; query.value = ''; active.value = props.free ? -1 : 0; }
function close() { open.value = false; }
function onInput(e) {
  query.value = e.target.value; open.value = true; active.value = props.free ? -1 : 0;
  if (props.free) emit('update:modelValue', e.target.value);
}
function pick(o) { emit('update:modelValue', o); close(); }
function pickOther() { emit('other', query.value.trim()); close(); }
function move(by) {
  if (!open.value) { openList(); return; }
  if (rows.value) active.value = (Math.max(active.value, by > 0 ? -1 : 0) + by + rows.value) % rows.value;
}
function enter() {
  if (!open.value) return;
  if (active.value < 0) close();
  else if (active.value < shown.value.length) pick(shown.value[active.value]);
  else if (props.other) pickOther();
}

function onOutside(e) { if (open.value && !root.value?.contains(e.target)) close(); }
onMounted(() => document.addEventListener('pointerdown', onOutside));
onUnmounted(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
  <div ref="root" class="field ssel" @keydown.esc.stop="close">
    <label class="field__label" :for="`ssel-${label}`">{{ label }} <span v-if="required" class="req">*</span></label>
    <div class="ssel__box">
      <input :id="`ssel-${label}`" class="input" role="combobox" autocomplete="off" :aria-expanded="open"
             :value="open && !free ? query : modelValue" :placeholder="open && modelValue && !free ? modelValue : placeholder"
             @focus="openList" @click="openList" @input="onInput"
             @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="enter" @keydown.tab="close" />
      <span class="ssel__icon"><Icon name="search" :size="16" /></span>
    </div>
    <ul v-if="open && (!free || shown.length)" class="ssel__pop" role="listbox">
      <li v-for="(o, i) in shown" :key="o" role="option" :aria-selected="o === modelValue"
          class="ssel__opt" :class="{ 'is-active': i === active, 'is-on': o === modelValue }"
          @pointerdown.prevent @click="pick(o)" @pointermove="active = i">{{ o }}</li>
      <li v-if="!shown.length" class="ssel__empty">{{ empty }}</li>
      <li v-if="other" role="option" class="ssel__opt ssel__opt--other" :class="{ 'is-active': active === shown.length }"
          @pointerdown.prevent @click="pickOther" @pointermove="active = shown.length">Other<span class="muted"> · a school not on the list</span></li>
    </ul>
  </div>
</template>

<!-- Select field with keyboard support. -->
<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted, useId } from 'vue';
import Icon from './Icon.vue';

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, required: true },
  placeholder: { type: String, default: 'Select' },
  ariaLabel: String,
  disabled: Boolean,
  bare: Boolean,
});
const emit = defineEmits(['update:modelValue']);

const uid = useId();
const root = ref(null);
const list = ref(null);
const open = ref(false);
const up = ref(false);
const maxH = ref(null);
const active = ref(0);

const items = computed(() => props.options.map((o) => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })));
const current = computed(() => items.value.find((o) => o.value === props.modelValue));

function place() {
  const box = root.value.getBoundingClientRect();
  let top = 0;
  let bottom = window.innerHeight;
  for (let el = root.value.parentElement; el; el = el.parentElement) {
    const s = getComputedStyle(el);
    if (/(auto|scroll|hidden|clip)/.test(s.overflowY + s.overflowX)) {
      const r = el.getBoundingClientRect();
      top = Math.max(top, r.top);
      bottom = Math.min(bottom, r.bottom);
    }
  }
  const want = Math.min(list.value.scrollHeight, 240) + 12;
  const below = bottom - box.bottom;
  const above = box.top - top;
  up.value = below < want && above > below;
  maxH.value = Math.max(96, Math.min(240, (up.value ? above : below) - 12));
}

async function openList() {
  if (props.disabled || open.value) return;
  open.value = true;
  up.value = false;
  maxH.value = null;
  active.value = Math.max(0, items.value.findIndex((o) => o.value === props.modelValue));
  await nextTick();
  place();
  scrollToActive();
}
function close() { open.value = false; }
function toggle() { if (open.value) close(); else openList(); }
function pick(o) { emit('update:modelValue', o.value); close(); }
function scrollToActive() {
  nextTick(() => list.value?.children[active.value]?.scrollIntoView({ block: 'nearest' }));
}
function move(by) {
  if (!open.value) { openList(); return; }
  const n = items.value.length;
  if (n) active.value = (active.value + by + n) % n;
  scrollToActive();
}
function edge(i) { if (open.value) { active.value = i; scrollToActive(); } }
function enter() {
  if (!open.value) { openList(); return; }
  if (items.value[active.value]) pick(items.value[active.value]);
}
let typed = '';
let typedAt = 0;
function onType(e) {
  if (e.key.length !== 1 || e.key === ' ' || e.ctrlKey || e.metaKey || e.altKey) return;
  const now = Date.now();
  typed = now - typedAt > 700 ? e.key : typed + e.key;
  typedAt = now;
  const i = items.value.findIndex((o) => o.label.startsWith(typed));
  if (i < 0) return;
  if (open.value) { active.value = i; scrollToActive(); } else emit('update:modelValue', items.value[i].value);
}

function onOutside(e) { if (open.value && !root.value?.contains(e.target)) close(); }
onMounted(() => document.addEventListener('pointerdown', onOutside));
onUnmounted(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
  <div ref="root" class="sel" :class="{ 'is-open': open, 'sel--bare': bare }" @keydown.esc="open && ($event.stopPropagation(), close())">
    <button type="button" class="sel__btn" :class="{ input: !bare }" role="combobox" aria-haspopup="listbox"
            :aria-expanded="open" :aria-controls="`${uid}-list`" :aria-label="ariaLabel" :disabled="disabled"
            :aria-activedescendant="open ? `${uid}-${active}` : undefined"
            @click="toggle" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)"
            @keydown.home.prevent="edge(0)" @keydown.end.prevent="edge(items.length - 1)"
            @keydown.enter.prevent="enter" @keydown.space.prevent="enter" @keydown.tab="close" @keydown="onType">
      <span class="sel__value" :class="{ 'is-placeholder': !current }">{{ current ? current.label : placeholder }}</span>
      <Icon class="sel__chev" name="chevronDown" :size="18" />
    </button>
    <ul v-if="open" :id="`${uid}-list`" ref="list" class="ssel__pop sel__pop" :class="{ 'sel__pop--up': up }"
        :style="maxH ? { maxHeight: `${maxH}px` } : null" role="listbox" :aria-label="ariaLabel">
      <li v-for="(o, i) in items" :id="`${uid}-${i}`" :key="o.value" role="option" :aria-selected="o.value === modelValue"
          class="ssel__opt sel__opt" :class="{ 'is-active': i === active, 'is-on': o.value === modelValue }"
          @pointerdown.prevent @click.prevent="pick(o)" @pointermove="active = i">
        <span>{{ o.label }}</span>
        <Icon v-if="o.value === modelValue" name="check" :size="16" />
      </li>
    </ul>
  </div>
</template>

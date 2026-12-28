<!-- Press-and-hold button that calls for assistance during an interview (simulated). -->
<script setup>
import { ref, computed, onUnmounted } from 'vue';
import Icon from './Icon.vue';

const HOLD = 1200;
const SHOW_DONE = 6000;
const COOLDOWN = 60000;

const state = ref('idle');   // idle | holding | sent | cooldown
const progress = ref(0);
const lastCall = ref(null);
let raf = null;
let startedAt = 0;
let doneTimer = null;
let coolTimer = null;
let tick1s = null;
const leftMs = ref(0);
const leftLabel = computed(() => {
  const sec = Math.ceil(leftMs.value / 1000);
  return sec > 60 ? 'a minute' : `${sec} seconds`;
});

function tick(now) {
  progress.value = Math.min(1, (now - startedAt) / HOLD);
  if (progress.value >= 1) { fire(); return; }
  raf = requestAnimationFrame(tick);
}
function start() {
  if (state.value !== 'idle') return;
  state.value = 'holding';
  startedAt = performance.now();
  raf = requestAnimationFrame(tick);
}
function cancel() {
  if (state.value !== 'holding') return;
  cancelAnimationFrame(raf);
  state.value = 'idle';
  progress.value = 0;
}
function fire() {
  cancelAnimationFrame(raf);
  progress.value = 0;
  state.value = 'sent';
  lastCall.value = new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', hour12: false });
  doneTimer = setTimeout(() => { state.value = 'cooldown'; }, SHOW_DONE);
  const until = Date.now() + COOLDOWN;
  leftMs.value = COOLDOWN;
  tick1s = setInterval(() => { leftMs.value = Math.max(0, until - Date.now()); }, 1000);
  coolTimer = setTimeout(() => { state.value = 'idle'; clearInterval(tick1s); }, COOLDOWN);
}
onUnmounted(() => {
  cancelAnimationFrame(raf); clearTimeout(doneTimer); clearTimeout(coolTimer); clearInterval(tick1s);
});
</script>

<template>
  <div class="assist" :class="`is-${state}`">
    <div v-if="state === 'sent'" class="assist__done" role="status">
      <Icon name="check" :size="16" />
      <strong>Call sent at <span class="ltr">{{ lastCall }}</span></strong>
    </div>
    <button v-else type="button" class="assist__btn" :disabled="state === 'cooldown'"
            @pointerdown="start" @pointerup="cancel" @pointerleave="cancel" @pointercancel="cancel">
      <span class="assist__fill" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true"></span>
      <span class="assist__label">
        <strong>Call for help</strong>
        <small>If you need help<br />press and hold</small>
      </span>
    </button>
    <p v-if="state === 'cooldown'" class="assist__last">
      Sent at <span class="ltr">{{ lastCall }}</span> · you can call again in {{ leftLabel }}
    </p>
    <p v-else-if="lastCall && state === 'idle'" class="assist__last">Last call <span class="ltr">{{ lastCall }}</span></p>
  </div>
</template>

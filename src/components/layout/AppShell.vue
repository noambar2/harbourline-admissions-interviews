<!-- App shell: navigation, top bar, and the tablet device frame used when the tablet display is forced on a desktop. -->
<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted, provide } from 'vue';
import { usePlatform } from '../../composables/usePlatform.js';
import { useKeyboard, showKeyboard, hideKeyboard, TYPING_FIELDS } from '../../composables/useKeyboard.js';
import { useRole } from '../../composables/useRole.js';
import CrumbBar from './CrumbBar.vue';
import DeviceChrome from './DeviceChrome.vue';
import Icon from '../ui/Icon.vue';
import InquiryToast from './InquiryToast.vue';
import NavRail from './NavRail.vue';
import MockKeyboard from './MockKeyboard.vue';
import TopBar from './TopBar.vue';
defineProps({ crumbs: { type: Array, default: () => [] }, closable: Boolean, active: { type: String, default: 'interview' } });
const emit = defineEmits(['home', 'close', 'inquiry', 'nav']);
const { isTablet, forced, touch } = usePlatform();
const { isLead } = useRole();
const framed = computed(() => forced.value === 'tablet' && !touch.value);
const portrait = ref(false);

const shell = ref(null);
const narrow = ref(false);
provide('narrow', narrow);
const SCREEN = { w: 800, h: 1310 };
const BEZEL = 28;
const stage = ref(null);
const scale = ref(1);
const dev = computed(() => (portrait.value
  ? { w: SCREEN.w, h: SCREEN.h }
  : { w: SCREEN.h, h: SCREEN.w }));
function fit() {
  if (!framed.value || !stage.value) { scale.value = 1; return; }
  const box = stage.value.getBoundingClientRect();
  const pad = 40;
  scale.value = Math.min(1,
    (box.width - pad) / (dev.value.w + BEZEL),
    (box.height - pad) / (dev.value.h + BEZEL));
}
const { open: kbOpen } = useKeyboard();
const isField = (el) => el && el.matches && el.matches(TYPING_FIELDS);
function onFocusIn(e) { if (framed.value && isField(e.target)) showKeyboard(); }
function onFocusOut() {
  setTimeout(() => { if (!isField(document.activeElement)) hideKeyboard(); }, 0);
}
watch(framed, (on) => { if (!on) hideKeyboard(); });

let ro, stageRo;
onMounted(() => {
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  ro = new ResizeObserver(([e]) => { narrow.value = e.contentRect.width < 900; });
  if (shell.value) ro.observe(shell.value);
  stageRo = new ResizeObserver(fit);
  if (stage.value) stageRo.observe(stage.value);
});
watch([framed, portrait], () => nextTick(fit));
onUnmounted(() => {
  if (ro) ro.disconnect();
  if (stageRo) stageRo.disconnect();
  document.removeEventListener('focusin', onFocusIn);
  document.removeEventListener('focusout', onFocusOut);
});
</script>

<template>
  <div ref="stage" class="stage" :class="{ 'stage--framed': framed, 'stage--portrait': portrait }"
       :style="framed ? { '--dev-scale': scale, '--dev-w': dev.w, '--dev-h': dev.h } : null">
    <button v-if="framed" class="stage__rotate" :aria-pressed="portrait"
            :title="portrait ? 'Rotate to landscape' : 'Rotate to portrait'" @click="portrait = !portrait">
      <Icon name="rotate" :size="18" />
    </button>
    <div class="stage__device">
      <DeviceChrome v-if="framed" />
      <InquiryToast v-if="isLead" @open="emit('inquiry', $event)" />
      <div ref="shell" class="shell"
           :class="[isTablet ? 'shell--tablet' : 'shell--desktop', { 'shell--narrow': narrow }]">
        <TopBar v-if="isTablet" :crumbs="crumbs" :closable="closable" :active="active"
                @nav="$emit('nav', $event)" @home="$emit('home')" @close="$emit('close')" />
        <NavRail v-else :active="active" @nav="$emit('nav', $event)" />
        <main class="shell__main">
          <CrumbBar v-if="!isTablet" :crumbs="crumbs" :closable="closable"
                    @home="$emit('home')" @close="$emit('close')" />
          <slot />
        </main>
      </div>
      <MockKeyboard v-if="framed && kbOpen" />
    </div>
  </div>
</template>

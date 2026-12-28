<!-- Side panel. -->
<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import Icon from './Icon.vue';

defineProps({ title: { type: String, required: true } });
const emit = defineEmits(['close']);

const scrim = ref(null);

function onEsc(e) { if (e.key === 'Escape') emit('close'); }

const vv = typeof window !== 'undefined' ? window.visualViewport : null;
function syncViewport() {
  if (!vv || !scrim.value) return;
  scrim.value.style.setProperty('--vv-h', `${vv.height}px`);
  scrim.value.style.setProperty('--vv-top', `${vv.offsetTop}px`);
}

onMounted(async () => {
  document.addEventListener('keydown', onEsc);
  if (vv) {
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    syncViewport();
  }
  await nextTick();
  const first = scrim.value?.querySelector('input:not([type=checkbox]), textarea, select');
  first?.focus({ preventScroll: true });
});

onUnmounted(() => {
  document.removeEventListener('keydown', onEsc);
  if (vv) {
    vv.removeEventListener('resize', syncViewport);
    vv.removeEventListener('scroll', syncViewport);
  }
});
</script>

<template>
  <div ref="scrim" class="panel-scrim panel-scrim--sheet" @click.self="emit('close')">
    <aside class="panel" role="dialog" aria-modal="true" :aria-label="title">
      <div class="vsec__head">
        <h3 class="section-title">{{ title }}</h3>
        <button class="modal__close" aria-label="Close" @click="emit('close')">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <slot />
    </aside>
  </div>
</template>

<!-- Toast shown to team leads when a new inquiry is waiting. -->
<script setup>
import { ref, watch, onUnmounted } from 'vue';
import { useInquiries, unnotified, markNotified, waitedLabel, typesLabel } from '../../composables/useInquiries.js';
import Icon from '../ui/Icon.vue';

const emit = defineEmits(['open']);
const { open } = useInquiries();

const SHOW_MS = 8000;
const toast = ref(null);
let timer = null;

function dismiss() { clearTimeout(timer); toast.value = null; }
function handle() {
  const id = toast.value?.id;
  dismiss();
  if (id) emit('open', id);
}

watch(open, () => {
  const fresh = unnotified()[0];
  if (!fresh) return;
  markNotified(fresh.id);
  toast.value = fresh;
  clearTimeout(timer);
  timer = setTimeout(() => { toast.value = null; }, SHOW_MS);
}, { immediate: true });

onUnmounted(() => clearTimeout(timer));
</script>

<template>
  <transition name="toast">
    <div v-if="toast" class="toast" role="alert">
      <button class="toast__body" @click="handle">
        <span class="toast__icon"><Icon name="danger" :size="18" /></span>
        <span class="toast__text">
          <strong>New inquiry awaiting a decision</strong>
          <span class="toast__meta">{{ toast.name }} <span class="page-head__sep"></span> {{ typesLabel(toast) }}</span>
        </span>
        <span class="toast__go">Handle ›</span>
      </button>
      <button class="toast__close" aria-label="Close" @click="dismiss"><Icon name="close" :size="16" /></button>
    </div>
  </transition>
</template>

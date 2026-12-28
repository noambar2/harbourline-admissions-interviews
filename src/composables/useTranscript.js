// Simulated transcription progress.
import { ref, computed } from 'vue';

const MOCK_DURATION_MS = 15000;

const state = ref('idle'); // idle | running | done
let timer = null;

export function startTranscript() {
  clearTimeout(timer);
  state.value = 'running';
  timer = setTimeout(() => { state.value = 'done'; }, MOCK_DURATION_MS);
}

export function resetTranscript() {
  clearTimeout(timer);
  state.value = 'idle';
}

export function useTranscript() {
  return { transcribing: computed(() => state.value === 'running') };
}

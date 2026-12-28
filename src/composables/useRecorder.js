// Simulated interview recording.
import { ref, computed, onUnmounted } from 'vue';

export function useRecorder() {
  const state = ref('idle'); // idle | recording | paused | saved
  const seconds = ref(0);
  let timer = null;

  const tick = () => { seconds.value += 1; };
  const run = () => { clearInterval(timer); timer = setInterval(tick, 1000); };

  function start() { seconds.value = 0; state.value = 'recording'; run(); }
  function pause() { state.value = 'paused'; clearInterval(timer); }
  function resume() { state.value = 'recording'; run(); }
  function stop() { state.value = 'saved'; clearInterval(timer); }

  onUnmounted(() => clearInterval(timer));

  const clock = computed(() => formatClock(seconds.value));
  return { state, seconds, clock, start, pause, resume, stop };
}

export function formatClock(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

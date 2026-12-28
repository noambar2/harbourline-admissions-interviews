// Current day, date and time labels.
import { ref, computed, onMounted, onUnmounted } from 'vue';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pad = (n) => String(n).padStart(2, '0');

export function useNow() {
  const now = ref(new Date());
  let clock;
  onMounted(() => { clock = setInterval(() => { now.value = new Date(); }, 60000); });
  onUnmounted(() => clearInterval(clock));
  const dayName = computed(() => DAY_NAMES[now.value.getDay()]);
  const dateLabel = computed(() => {
    const d = now.value;
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  });
  const timeLabel = computed(() => `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}`);
  return { now, dayName, dateLabel, timeLabel };
}

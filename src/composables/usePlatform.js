// Tablet or desktop: detected from the device, or forced by the mock switch.
import { ref, computed, readonly } from 'vue';

export const TOUCH_QUERY = '(pointer: coarse) and (hover: none)';
export const TABLET_QUERY = `(max-width: 1279px), ${TOUCH_QUERY}`;

const mq = window.matchMedia(TABLET_QUERY);
const detected = ref(mq.matches ? 'tablet' : 'desktop');

const touchMq = window.matchMedia(TOUCH_QUERY);
const touch = ref(touchMq.matches);
touchMq.addEventListener('change', () => { touch.value = touchMq.matches; });

const forced = ref(null); // null | 'tablet' | 'desktop'

const platform = computed(() => forced.value ?? detected.value);

function syncHtml() {
  const el = document.documentElement;
  el.dataset.platform = platform.value;
  if (forced.value) el.dataset.force = forced.value;
  else delete el.dataset.force;
}

mq.addEventListener('change', () => {
  detected.value = mq.matches ? 'tablet' : 'desktop';
  syncHtml();
});
syncHtml();

export function setForced(value) {
  forced.value = value;
  syncHtml();
}

export function usePlatform() {
  return {
    platform,
    isTablet: computed(() => platform.value === 'tablet'),
    detected: readonly(detected),
    forced: readonly(forced),
    touch: readonly(touch),
  };
}

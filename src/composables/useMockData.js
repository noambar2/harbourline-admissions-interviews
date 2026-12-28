// Mock data switch: with data or empty states.
import { ref, computed } from 'vue';

const empty = ref(false);

export function setEmpty(value) { empty.value = value; }

export const maybe = (list) => (empty.value ? [] : list);

export function useMockData() {
  return { empty: computed(() => empty.value) };
}

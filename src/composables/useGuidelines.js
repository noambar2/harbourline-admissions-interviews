// Interview guidelines per applicant.
import { reactive, computed } from 'vue';
import { maybe } from './useMockData.js';

export const guidelineOptions = ['Repeat interview', 'Access needs interview', 'Inquiry needed', 'Alternative interview'];
export const MAX_GUIDELINES = 5;

const byPerson = reactive({});
const seeds = [['Repeat interview', 'Inquiry needed'], [], ['Access needs interview'], []];
function seedFor(id) {
  const n = [...String(id)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return [...maybe(seeds[n % seeds.length])];
}

export function useGuidelines(personId) {
  const key = () => String((typeof personId === 'function' ? personId() : personId) ?? '');
  const list = computed(() => (byPerson[key()] ??= seedFor(key())));
  const isFull = computed(() => list.value.length >= MAX_GUIDELINES);
  function add(g) {
    if (isFull.value || !guidelineOptions.includes(g) || list.value.includes(g)) return;
    list.value.push(g);
  }
  function remove(g) {
    const i = list.value.indexOf(g);
    if (i !== -1) list.value.splice(i, 1);
  }
  return { list, isFull, add, remove };
}

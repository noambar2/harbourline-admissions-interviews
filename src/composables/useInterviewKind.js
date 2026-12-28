// Interview type chosen for the current task.
import { ref, computed } from 'vue';
import { chapters, interviewKinds } from '../data/mock.js';

const kind = ref(1);

export function resetKind() { kind.value = 1; }

export function useInterviewKind() {
  const kindName = computed(() => interviewKinds.find((k) => k.id === kind.value)?.name ?? '');
  const shown = computed(() => chapters.filter((c) => c.types.includes(kind.value)));
  return { kind, kindName, kindList: interviewKinds, shown };
}

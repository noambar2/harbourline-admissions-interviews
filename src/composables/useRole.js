// Mock role switch: interviewer or team lead.
import { ref, computed } from 'vue';

const role = ref('lead'); // interviewer | lead

export function setRole(next) {
  role.value = next;
}

export function useRole() {
  return {
    role,
    isLead: computed(() => role.value === 'lead'),
  };
}

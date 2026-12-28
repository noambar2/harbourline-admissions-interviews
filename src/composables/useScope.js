// My team / all teams filter.
import { ref } from 'vue';

const scope = ref('mine');

export const scopes = [
  { key: 'mine', label: 'My team', icon: 'users' },
  { key: 'all', label: 'All teams', icon: 'building' },
];

export function useScope() {
  return { scope, scopes, isAll: () => scope.value === 'all' };
}

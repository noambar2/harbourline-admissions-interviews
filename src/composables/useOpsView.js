// Which blocks the team lead home shows.
import { ref } from 'vue';

const view = ref('day');

export const opsViews = [
  { key: 'day', label: 'Applicants' },
  { key: 'team', label: 'Interviewers' },
];

const myLook = ref('clean');
export const myLooks = [
  { key: 'charts', label: 'Charts' },
  { key: 'clean', label: 'Clean' },
];

export function useOpsView() {
  return { view, opsViews, myLook, myLooks };
}

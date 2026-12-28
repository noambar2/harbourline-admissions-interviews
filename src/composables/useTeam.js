// Which team lead each interviewer belongs to.
import { reactive, computed } from 'vue';
import { interviewers, leads, lead, fullName } from '../data/mock.js';

const assignment = reactive(Object.fromEntries(interviewers.map((i) => [i.id, i.team])));

export function useTeam() {
  const myId = lead.id;
  const leadOf = (i) => leads.find((c) => c.id === assignment[i.id]) ?? null;
  const leadName = (i) => {
    const c = leadOf(i);
    return c ? fullName(c) : 'No team lead';
  };
  const leadTone = (i) => {
    const k = leads.findIndex((c) => c.id === assignment[i.id]);
    return k === -1 ? 'neutral' : `team${(k % 3) + 1}`;
  };
  const isMine = (i) => assignment[i.id] === myId;
  const mine = computed(() => interviewers.filter(isMine));
  const others = computed(() => interviewers.filter((i) => !isMine(i)));
  function toggleMine(i) { assignment[i.id] = isMine(i) ? null : myId; }
  function setTeam(id, leadId) { assignment[id] = leadId; }
  return { assignment, myId, leadOf, leadName, leadTone, isMine, mine, others, toggleMine, setTeam };
}

// The signed-in user for the current mock role.
import { ref, computed } from 'vue';
import { useRole } from './useRole.js';
import { interviewer, lead, fullName, workStatuses, notifications } from '../data/mock.js';
import { useInquiries, waitedLabel, typesLabel } from './useInquiries.js';
import { maybe } from './useMockData.js';

const byRole = ref({ interviewer: { status: 'free', read: [] }, lead: { status: 'free', read: [] } });

export function setWorkStatus(value) {
  const { role } = useRole();
  byRole.value[role.value].status = value;
  byRole.value = { ...byRole.value };
}

function leadInquiries() {
  const { open } = useInquiries();
  return maybe(open.value).map((i) => ({
    id: `inq-${i.id}`, inquiryId: i.id, pinned: true, unread: true,
    title: 'Inquiry awaiting a decision', body: `${i.name} · ${typesLabel(i)}`, at: waitedLabel(i),
  }));
}

function inboxFor(role) {
  const { read } = byRole.value[role];
  const live = role === 'lead' ? leadInquiries() : [];
  const fixed = notifications.filter((n) => n.who === 'both' || n.who === role);
  return [...live, ...fixed].map((n) => ({ ...n, unread: n.unread && (n.pinned || !read.includes(n.id)) }));
}

export function markAllRead() {
  const { role } = useRole();
  byRole.value[role.value].read = inboxFor(role.value).map((n) => n.id);
  byRole.value = { ...byRole.value };
}

export function useUser() {
  const { isLead, role } = useRole();
  const mine = computed(() => byRole.value[role.value]);
  const workStatus = computed(() => mine.value.status);
  const inbox = computed(() => inboxFor(role.value));
  const me = computed(() => (isLead.value ? lead : interviewer));
  const name = computed(() => me.value.name);

  return {
    name,
    honorific: computed(() => me.value.honorific),
    fullName: computed(() => fullName(me.value)),
    roleLabel: computed(() => (isLead.value ? 'Interview team lead' : 'Interviewer')),
    workStatus,
    status: computed(() => workStatuses.find((s) => s.value === workStatus.value)),
    inbox,
    unread: computed(() => inbox.value.filter((n) => n.unread).length),
  };
}

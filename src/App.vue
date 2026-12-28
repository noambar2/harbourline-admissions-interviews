<!-- App root: holds the page state (home, resources, inquiry, candidate search, interview task) and wires the views together. -->
<script setup>
import { ref, computed, watch, provide } from 'vue';
import { employees, recentSearchIds } from './data/mock.js';
import { useRole } from './composables/useRole.js';
import { findInquiry, hold, holdState, clearHold, interviewerNotice } from './composables/useInquiries.js';
import { STAGE_STATUS } from './composables/useDay.js';
import { useScrollShadow } from './composables/useScrollShadow.js';
import AppShell from './components/layout/AppShell.vue';
import HomeView from './views/HomeView.vue';
import InquiryView from './views/InquiryView.vue';
import ResourcesView from './views/ResourcesView.vue';
import InterviewView from './views/InterviewView.vue';
import InterviewerView from './views/InterviewerView.vue';
import ApplicantView from './views/ApplicantView.vue';
import CandidateSearchView from './views/CandidateSearchView.vue';

const { isLead } = useRole();
useScrollShadow();
const person = ref(null);
const interview = ref(null);
const CANDIDATES_HASH = '#candidates';
const page = ref(window.location.hash === CANDIDATES_HASH ? 'candidates' : 'home');
watch(page, (p) => {
  const want = p === 'candidates' ? CANDIDATES_HASH : '';
  if (window.location.hash !== want) {
    window.history.pushState(null, '', want || window.location.pathname + window.location.search);
  }
});
window.addEventListener('popstate', () => {
  const onHash = window.location.hash === CANDIDATES_HASH;
  if (onHash && page.value !== 'candidates') nav('profile');
  else if (!onHash && page.value === 'candidates') home();
});
const onResources = computed(() => page.value === 'resources' && isLead.value);
const inquiryId = ref(null);
const onInquiry = computed(() => page.value === 'inquiry' && isLead.value);
function openInquiryPage(id) {
  inquiryId.value = id;
  person.value = null;
  profile.value = null;
  staff.value = null;
  page.value = 'inquiry';
  window.scrollTo(0, 0);
}
provide('openInquiry', openInquiryPage);
watch(isLead, () => { if (page.value !== 'candidates') page.value = 'home'; });
const onCandidates = computed(() => page.value === 'candidates');
function nav(key) {
  if (key === 'main' || key === 'interview') { if (interview.value) interview.value.requestLeave(); else home(); return; }
  if (key !== 'profile' || person.value) return;
  profile.value = null; staff.value = null; reassign.value = null;
  page.value = 'candidates';
  window.scrollTo(0, 0);
}
function openCandidate(p) {
  recentIds.value = [p.id, ...recentIds.value.filter((id) => id !== p.id)].slice(0, 20);
  openProfile(p);
}
function syncHold() {
  const state = holdState();
  if (!state) return;
  const inq = findInquiry(hold.inquiryId);
  if (isLead.value) {
    if (person.value?.id === inq.personId) person.value = null;
    return;
  }
  if (state === 'out') {
    interviewerNotice.value = `${inq.name} is no longer on your list. You can carry on with your next tasks.`;
    clearHold();
    home();
    return;
  }
  if (state === 'resume') hold.resumed = true;
  if (hold.person && person.value?.id !== inq.personId) { person.value = hold.person; window.scrollTo(0, 0); }
}
watch([isLead, holdState], syncHold, { flush: 'post' });
const profile = ref(null);
function openProfile(p) { profile.value = p; staff.value = null; window.scrollTo(0, 0); }
function closeProfile() { profile.value = null; window.scrollTo(0, 0); }
const fileOf = (p) => employees.find((e) => e.id === p.id)
  ?? (p.stage ? { id: p.id, name: p.name, gender: p.gender, minor: p.minor, status: STAGE_STATUS[p.stage] ?? 'not-done' } : p);
const profileAction = computed(() => {
  if (!profile.value || isLead.value || onCandidates.value) return '';
  return {
    'not-done': 'Start interview', 'in-progress': 'Continue interview', returned: 'Fix interview',
  }[fileOf(profile.value).status] ?? 'View interview';
});
function openFromProfile() { const p = fileOf(profile.value); profile.value = null; open(p); }
const staff = ref(null);
const boardAsk = ref(false);
function openBoard() { staff.value = null; page.value = 'resources'; boardAsk.value = true; window.scrollTo(0, 0); }
function openStaff(i) { staff.value = i; profile.value = null; window.scrollTo(0, 0); }
const reassign = ref(null);
function openReassign(m) {
  reassign.value = m; staff.value = null; page.value = 'home'; window.scrollTo(0, 0);
}
function openTask(m) {
  const e = m.person ?? employees.find((x) => x.id === m.id);
  if (e) { staff.value = null; open(e); }
}

const stepName = ref('');
const recentIds = ref([...recentSearchIds]);

function open(p) {
  recentIds.value = [p.id, ...recentIds.value.filter((id) => id !== p.id)].slice(0, 20);
  person.value = p;
  window.scrollTo(0, 0);
}
function home() { person.value = null; profile.value = null; staff.value = null; reassign.value = null; page.value = 'home'; window.scrollTo(0, 0); }
function requestHome() {
  if (interview.value) interview.value.requestLeave();
  else if (onCandidates.value) { profile.value = null; staff.value = null; window.scrollTo(0, 0); }
  else home();
}

const crumbs = computed(() => {
  if (person.value) return ['Admissions interviews', `Interview task: ${person.value.name}`, stepName.value];
  if (onCandidates.value) return profile.value ? ['Applicant profile', profile.value.name] : ['Applicant profile'];
  if (profile.value) return ['Admissions interviews', `Profile: ${profile.value.name}`];
  if (staff.value) return ['Admissions interviews', `Profile: ${staff.value.name}`];
  if (onInquiry.value) return ['Admissions interviews', 'Team lead inquiry', findInquiry(inquiryId.value)?.name || ''];
  return ['Admissions interviews'];
});
</script>

<template>
  <AppShell :crumbs="crumbs" :closable="!!person || onInquiry || !!profile || !!staff"
            :active="onCandidates && !person ? 'profile' : 'interview'" @nav="nav"
            @home="requestHome" @close="requestHome" @inquiry="openInquiryPage">
    <InterviewView v-if="person" ref="interview" :key="person.id" :person="person"
                   @home="home" @step="stepName = $event" />
    <ApplicantView v-else-if="profile" :key="profile.id" :person="profile" :action="profileAction"
                 @back="closeProfile" @interview="openFromProfile" />
    <InterviewerView v-else-if="staff" :key="staff.id" :person="staff"
                     @back="staff = null" @applicant="openProfile"
                     @reassign="openReassign" @task="openTask" @board="openBoard" />
    <CandidateSearchView v-else-if="onCandidates" :recent-ids="recentIds" @open="openCandidate" />
    <InquiryView v-else-if="onInquiry" :id="inquiryId" @home="home" />
    <ResourcesView v-else-if="onResources" :open-calendar="boardAsk" @vue:mounted="boardAsk = false"
                   @back="page = 'home'" @interviewer="openStaff" />
    <HomeView v-else :recent-ids="recentIds" :reassign="reassign" @open="open"
              @resources="page = 'resources'" @inquiry="openInquiryPage"
              @profile="openProfile" @interviewer="openStaff" />
  </AppShell>
</template>

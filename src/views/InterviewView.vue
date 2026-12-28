<!-- Interview task: briefing, interview recording, data verification and summary. -->
<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';
import { steps, interviewer, fullName } from '../data/mock.js';
import { useRole } from '../composables/useRole.js';
import { openReview } from '../composables/useReview.js';
import { openInquiry, findInquiry, hold, holdFor, holdState, clearHold, waitedLabel } from '../composables/useInquiries.js';
import Icon from '../components/ui/Icon.vue';
import { resetKind } from '../composables/useInterviewKind.js';
import { resetTranscript } from '../composables/useTranscript.js';
import PersonBanner from '../components/layout/PersonBanner.vue';
import Stepper from '../components/layout/Stepper.vue';
import BriefStep from './steps/BriefStep.vue';
import RecordStep from './steps/RecordStep.vue';
import VerifyStep from './steps/VerifyStep.vue';
import SummaryStep from './steps/SummaryStep.vue';

const props = defineProps({ person: Object });
const emit = defineEmits(['home', 'step']);

const { isLead } = useRole();
openReview(props.person);
resetKind();
resetTranscript();
const done = props.person.status === 'done';
const fresh = props.person.status === 'not-done';
const resumeAt = props.person.stepIndex;
const heldInq = computed(() => {
  const inq = hold.inquiryId ? findInquiry(hold.inquiryId) : null;
  return inq && inq.personId === props.person.id ? inq : null;
});
const frozen = computed(() => !!heldInq.value && holdState() === 'frozen');
const resumed = computed(() => !!heldInq.value && holdState() === 'resume');
const current = ref(isLead.value ? 3 : heldInq.value ? 0 : resumeAt ?? (fresh ? 0 : 3));
const sent = ref(false);
const confirmLeave = ref(false);
watch(current, (i) => emit('step', steps[i]), { immediate: true });

const canLeave = computed(() => done || isLead.value || current.value === 0 || current.value === 3);
function requestLeave() {
  if (frozen.value) return;
  if (!canLeave.value) { confirmLeave.value = true; return; }
  leave();
}
function leave() {
  confirmLeave.value = false;
  if (!done && !isLead.value && !sent.value) parkDraft();
  emit('home');
}
function parkDraft() {
  if (props.person.status === 'returned') return;
  props.person.status = 'in-progress';
  props.person.stepIndex = current.value;
  props.person.savedAt = `Today ${clock()}`;
  props.person.by = fullName(interviewer);
}
defineExpose({ requestLeave });

function discardAndLeave() {
  confirmLeave.value = false;
  emit('home');
}

const clock = () => new Date().toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', hour12: false });
function toReview() {
  props.person.status = 'sent';
  props.person.by = fullName(interviewer);
  props.person.at = clock();
}
function onSend() {
  sent.value = true;
  if (isLead.value) { props.person.status = 'done'; return; }
  toReview();
}
function resend() { toReview(); emit('home'); }

function saveDraft() {
  parkDraft();
  emit('home');
}
function sendToInquiry({ types, note }) {
  holdFor(openInquiry({ person: props.person, types, note, by: fullName(interviewer) }), props.person);
}
watch(frozen, (on) => document.documentElement.classList.toggle('hold-lock', on), { immediate: true });
onUnmounted(() => document.documentElement.classList.remove('hold-lock'));
function toInterview() { clearHold(); current.value = 1; }

function returnForFix() {
  props.person.status = 'returned';
  emit('home');
}
</script>

<template>
  <PersonBanner :person="person" />
  <Stepper :steps="steps" :current="sent || done ? 4 : current" />
  <div v-if="current === 0" class="hold" :class="{ 'is-frozen': frozen }">
    <div v-if="frozen" class="hold__scrim" role="status" aria-live="polite">
      <section class="card hold__card">
        <span class="hold__icon"><Icon name="lock" :size="20" /></span>
        <h3 class="section-title">The interview is on hold until a team lead decides</h3>
        <p class="muted">{{ person.name }} was sent to inquiry. This screen reopens if the team lead decides the interview continues,
          otherwise you will return to the home screen.</p>
        <p class="hold__wait"><Icon name="clock" :size="16" />{{ waitedLabel(heldInq) }}</p>
      </section>
    </div>
    <p v-if="resumed" class="hold__ok" role="status">
      <Icon name="check" :size="16" />The team lead approved: the interview continues from here.
    </p>
    <div class="hold__body" :inert="frozen">
      <BriefStep :person="person" @next="toInterview" @inquiry="sendToInquiry" />
    </div>
  </div>
  <RecordStep v-else-if="current === 1" @next="current = 2" />
  <VerifyStep v-else-if="current === 2" @next="current = 3" />
  <SummaryStep v-else :person="person" :readonly="done" :sent="sent"
               @send="onSend" @draft="saveDraft" @return="returnForFix" @resend="resend"
               @home="emit('home')" />

  <div v-if="confirmLeave" class="modal-scrim" @click.self="confirmLeave = false">
    <div class="modal modal--sm" role="dialog" aria-modal="true" aria-labelledby="leave-title">
      <h3 id="leave-title" class="section-title">Leave the interview?</h3>
      <p class="muted">You can’t save and continue later at this stage. The recording and everything filled in will be lost, and the interview will start over.</p>
      <div class="form-actions">
        <button class="ui-btn ui-btn-secondary" @click="confirmLeave = false">Back to interview</button>
        <button class="ui-btn ui-btn-danger" @click="discardAndLeave">Leave and lose data</button>
      </div>
    </div>
  </div>
</template>

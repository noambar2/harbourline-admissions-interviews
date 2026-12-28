<!-- Team lead inquiry: the request, and the decision form. -->
<script setup>
import { ref, computed } from 'vue';
import { employees, inquiryTypes, inquiryDecisions, lead, fullName } from '../data/mock.js';
import { findInquiry, decideInquiry, releaseInterviewer, waitedLabel, asDate } from '../composables/useInquiries.js';
import PersonBanner from '../components/layout/PersonBanner.vue';
import BriefStep from './steps/BriefStep.vue';
import Icon from '../components/ui/Icon.vue';
import TitledName from '../components/ui/TitledName.vue';
import StatusChip from '../components/ui/StatusChip.vue';

const props = defineProps({ id: Number });
defineEmits(['home']);

const inq = computed(() => findInquiry(props.id));
const person = computed(() => employees.find((e) => e.id === inq.value?.personId) || inq.value?.person || null);
const decided = computed(() => inq.value?.status === 'decided');
const meta = (value) => inquiryDecisions.find((d) => d.value === value) || null;
const today = new Date().toISOString().slice(0, 10);

const decisions = computed(() => (inq.value?.released
  ? inquiryDecisions.filter((d) => d.value !== 'approved') : inquiryDecisions));
const releasing = ref(false);
function freeUp() { releaseInterviewer(props.id); releasing.value = false; }
const deciding = ref(false);
const draft = ref({ type: '', decision: '', notes: '', deferDate: '' });
const canSave = computed(() => !!draft.value.decision
  && (draft.value.decision !== 'defer' || !!draft.value.deferDate));

const toggleType = (t) => {
  const list = draft.value.types;
  const i = list.indexOf(t);
  if (i === -1) list.push(t); else list.splice(i, 1);
};
function startDecision() {
  draft.value = { types: [...(inq.value.types || [])], decision: '', notes: '', deferDate: '' };
  deciding.value = true;
}
function save() {
  if (!canSave.value) return;
  decideInquiry(props.id, { ...draft.value, by: fullName(lead) });
  deciding.value = false;
}
</script>

<template>
  <template v-if="inq && person">
    <PersonBanner :person="person" />

    <div class="page">
      <div class="page-head">
        <h2 class="page-title">Team lead inquiry</h2>
        <span v-if="!decided" class="inq-wait"><Icon name="danger" :size="16" />{{ waitedLabel(inq) }}</span>
      </div>

      <section class="card inq-sent">
        <div class="vsec__head">
          <h3 class="section-title">Inquiry as sent</h3>
          <StatusChip v-for="t in inq.types" :key="t" :label="t" tone="warning" />
          <TitledName :value="inq.by" />
        </div>
        <p class="inq-note">{{ inq.note }}</p>
      </section>

      <section v-if="decided" class="card inq-decided">
        <div class="vsec__head">
          <h3 class="section-title">The decision</h3>
          <StatusChip :label="meta(inq.decision)?.label" :tone="meta(inq.decision)?.tone" />
          <span v-if="inq.deferDate" class="muted">Deferred to <strong class="ltr">{{ asDate(inq.deferDate) }}</strong></span>
        </div>
        <p class="muted">
          {{ meta(inq.decision)?.note }} <span class="page-head__sep"></span>
          {{ inq.decidedBy }} <span class="page-head__sep"></span> <span class="ltr">{{ inq.decidedAt }}</span>
        </p>
        <p v-if="inq.decisionNote" class="inq-note">{{ inq.decisionNote }}</p>
        <button class="ui-btn ui-btn-secondary" @click="$emit('home')">Back to home</button>
      </section>
    </div>

    <BriefStep embedded :person="person" />

    <footer v-if="!decided" class="footer-bar">
      <span v-if="releasing" class="footer-bar__ask">
        Free up <TitledName :value="inq.by" />? They will return to the home screen, and the applicant will not return to the interview.
      </span>
      <span v-else-if="inq.released" class="muted">
        <TitledName :value="inq.by" /> was freed up at <span class="ltr">{{ inq.releasedAt }}</span>. Still to decide: waive or defer.
      </span>
      <span v-else class="muted">After speaking with the applicant, make a decision</span>
      <div class="footer-bar__actions">
        <template v-if="releasing">
          <button class="ui-btn ui-btn-secondary" @click="releasing = false">Cancel</button>
          <button class="ui-btn ui-btn-primary" @click="freeUp">Yes, free up</button>
        </template>
        <template v-else>
          <button v-if="!inq.released" class="ui-btn ui-btn-secondary" @click="releasing = true">Free up interviewer</button>
          <button class="ui-btn ui-btn-primary" @click="startDecision">Make a decision</button>
        </template>
      </div>
    </footer>

    <div v-if="deciding" class="modal-scrim" @click.self="deciding = false">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="dec-title">
        <h3 id="dec-title" class="section-title">Inquiry decision for {{ inq.name }}</h3>

        <label class="field">
          <span class="field__label">Inquiry type <span class="muted">You can select more than one</span></span>
          <div class="seg seg--wrap">
            <button v-for="t in inquiryTypes" :key="t" type="button" class="seg__opt"
                    :aria-pressed="draft.types.includes(t)"
                    :class="{ 'is-on': draft.types.includes(t) }" @click="toggleType(t)">{{ t }}</button>
          </div>
        </label>

        <label class="field">
          <span class="field__label">Decision <span class="req">*</span></span>
          <div class="seg">
            <button v-for="d in decisions" :key="d.value" type="button" class="seg__opt"
                    :class="{ 'is-on': draft.decision === d.value }" @click="draft.decision = d.value">{{ d.label }}</button>
          </div>
          <span v-if="draft.decision" class="muted">{{ meta(draft.decision)?.note }}</span>
        </label>

        <label v-if="draft.decision === 'defer'" class="field field--date-pick">
          <span class="field__label">Deferred to <span class="req">*</span></span>
          <input v-model="draft.deferDate" type="date" class="input ltr" :min="today" />
        </label>

        <label class="field">
          <span class="field__label">Notes</span>
          <textarea v-model="draft.notes" class="input" rows="3" placeholder="Optional"></textarea>
        </label>

        <div class="form-actions">
          <button class="ui-btn ui-btn-secondary" @click="deciding = false">Cancel</button>
          <button class="ui-btn ui-btn-primary" :disabled="!canSave" @click="save">Save decision</button>
        </div>
      </div>
    </div>
  </template>

  <div v-else class="page">
    <section class="card"><div class="empty">Inquiry not found.</div></section>
  </div>
</template>

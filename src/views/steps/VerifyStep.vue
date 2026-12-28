<!-- Step 3 - data verification: spoken score, schools and Year 12 results. -->
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { institutions as seedInst, gapReasons, year12Results as seedRes, unitOptions, applicantBirthYear } from '../../data/mock.js';
import InstitutionForm from '../../components/ui/InstitutionForm.vue';
import Icon from '../../components/ui/Icon.vue';
import SelectField from '../../components/ui/SelectField.vue';
import SearchSelect from '../../components/ui/SearchSelect.vue';
import StatusChip from '../../components/ui/StatusChip.vue';
import { useTranscript } from '../../composables/useTranscript.js';

defineEmits(['next']);

const { transcribing } = useTranscript();

const speech = ref(null);
const items = reactive(seedInst.map((x) => ({ ...x, reason: null, note: '' })));
const res = reactive(seedRes.map((b) => ({ ...b })));
const instOk = ref(false);
const resOk = ref(false);

const instOpen = ref(true);
const resOpen = ref(true);

const OTHER_REASON = 'Other';
const editingGap = ref(null);
const draft = reactive({ reason: '', note: '' });
function openGap(g) { editingInst.value = null; editingGap.value = g.id; draft.reason = g.reason ?? ''; draft.note = g.note ?? ''; }
const noteRequired = computed(() => draft.reason === OTHER_REASON);
const gapDraftValid = computed(() => Boolean(draft.reason) && (!noteRequired.value || Boolean(draft.note.trim())));
function saveGap(g) {
  if (!gapDraftValid.value) return;
  g.reason = draft.reason; g.note = draft.note.trim(); editingGap.value = null;
}

const editingInst = ref(null);
const instDraft = reactive({ name: '', from: '', to: '', city: '', type: '', grades: '', abroad: false });
const instFields = ['name', 'from', 'to', 'city', 'type', 'grades'];
const blankInst = { name: '', from: '', to: '', city: '', type: '', grades: '', abroad: false };
function openInst(x) {
  editingGap.value = null;
  editingInst.value = x ? x.id : 'new';
  for (const k of instFields) instDraft[k] = x ? (x[k] ?? '') : blankInst[k];
  instDraft.abroad = x ? Boolean(x.abroad) : false;
}
const firstGradeShift = ref(0);
const firstGradeYear = computed(() => applicantBirthYear + 6 + firstGradeShift.value);
function dateKey(d) {
  const [day, month, year] = String(d || '').split('/');
  return Number(year || 0) * 10000 + Number(month || 0) * 100 + Number(day || 0);
}
function saveInst(x) {
  const row = {};
  for (const k of instFields) row[k] = instDraft[k].trim();
  row.abroad = instDraft.abroad;
  if (row.abroad) row.city = '';
  if (editingInst.value === 'new') {
    const at = items.findIndex((it) => !it.gap && dateKey(it.from) > dateKey(row.from));
    const fresh = { id: `n${Date.now()}`, ...row };
    if (at === -1) items.push(fresh); else items.splice(at, 0, fresh);
  } else {
    Object.assign(x, row);
  }
  editingInst.value = null;
}
const instDraftValid = computed(() =>
  Boolean(instDraft.name.trim() && instDraft.from.trim() && instDraft.to.trim() && instDraft.type
    && (instDraft.abroad || instDraft.city)));
const editingRow = computed(() => editingGap.value !== null || editingInst.value !== null);

const toDelete = ref(null);                       // { kind: 'inst' | 'res', item }
function askDelete(kind, item) { toDelete.value = { kind, item }; }
function onDocKey(e) { if (e.key === 'Escape') toDelete.value = null; }
onMounted(() => document.addEventListener('keydown', onDocKey));
onUnmounted(() => document.removeEventListener('keydown', onDocKey));
function confirmDelete() {
  const d = toDelete.value;
  if (!d) return;
  const list = d.kind === 'inst' ? items : res;
  const i = list.indexOf(d.item);
  if (i > -1) list.splice(i, 1);
  toDelete.value = null;
}

const editResultId = ref(null);
const resultDraft = reactive({ subject: '', school: '', units: '' });
const schoolOptions = computed(() => items.filter((x) => !x.gap).map((x) => x.name));
const resSubjects = computed(() => [...new Set(res.map((b) => b.subject))].sort((a, b) => a.localeCompare(b, 'en')));
const resultDraftValid = computed(() => Boolean(resultDraft.subject.trim() && resultDraft.school));
function unitsLabel(b) {
  if (b.units) return b.units === 1 ? "1 unit" : `${b.units} units`;
  return b.abroad ? 'No units (overseas)' : 'No units';
}
function openRes(b) {
  editResultId.value = b ? b.id : 'new';
  Object.assign(resultDraft, b ? { subject: b.subject, school: b.school, units: b.units ?? '' }
                            : { subject: '', school: '', units: '' });
}
function saveRes() {
  const units = resultDraft.units === '' ? null : Number(resultDraft.units);
  const row = { subject: resultDraft.subject.trim(), school: resultDraft.school, units };
  if (editResultId.value === 'new') {
    res.push({ id: Math.max(0, ...res.map((b) => b.id)) + 1, ...row });
  } else {
    Object.assign(res.find((b) => b.id === editResultId.value), row);
  }
  editResultId.value = null;
}
const editsIn = (g) => g.rows.some((b) => b.id === editResultId.value);

const gaps = computed(() => items.filter((x) => x.gap));
const openGaps = computed(() => gaps.value.filter((g) => !g.reason).length);
const instUnlocked = computed(() => speech.value !== null);
const resUnlocked = instUnlocked;
const remaining = computed(() =>
  (speech.value === null ? 1 : 0) + openGaps.value + (instOk.value ? 0 : 1) + (resOk.value ? 0 : 1));
const resGroups = computed(() => {
  const order = [], bySubject = new Map();
  for (const b of [...res].sort((a, b) => a.subject.localeCompare(b.subject, 'en'))) {
    if (!bySubject.has(b.subject)) { bySubject.set(b.subject, []); order.push(b.subject); }
    bySubject.get(b.subject).push(b);
  }
  return order.map((subject) => {
    const rows = bySubject.get(subject);
    return { subject, rows, units: rows.reduce((n, r) => n + (r.units || 0), 0), multi: rows.length > 1 };
  });
});
</script>

<template>
  <div class="page step">
    <div class="step-head">
      <h2 class="page-title">Data verification</h2>
      <span class="tstatus" :class="{ 'is-done': !transcribing }" role="status" aria-live="polite">
        <template v-if="transcribing"><span class="spinner"></span>The AI is processing the interview</template>
        <template v-else><Icon name="check" :size="16" />Interview processing complete</template>
      </span>
    </div>

    <div class="note note--info">
      <Icon name="info" :size="20" />
      Fill in the spoken English score, then go through the schools and the Year 12 results, fix what’s needed and confirm each part.
    </div>

    <section class="card vsec" :class="{ 'vsec--current': speech === null }">
      <div class="vsec__head">
        <h3 class="section-title">Spoken English score <span class="req">*</span></h3>
        <StatusChip v-if="speech === null" label="Not filled in" tone="info" />
        <StatusChip v-else label="Completed" tone="success" />
        <span class="muted">You can’t continue until this field is filled in</span>
      </div>
      <div class="seg">
        <button v-for="v in [3, 5]" :key="v" class="seg__opt" :class="{ 'is-on': speech === v }" @click="speech = v">{{ v }}</button>
      </div>
    </section>

    <section class="card vsec" :class="{ 'vsec--current': instUnlocked && !instOk }">
      <div class="vsec__head">
        <h3 class="section-title">Schools</h3>
        <StatusChip v-if="!instUnlocked" label="Locked" tone="neutral" />
        <StatusChip v-else-if="instOk" label="Approved" tone="success" />
        <StatusChip v-else label="Awaiting approval" tone="info" />
        <span class="muted">Shown in chronological order. The summer break (December–January) doesn’t count as a gap.</span>
        <button v-if="instUnlocked" class="vsec__fold" :class="{ 'is-open': instOpen }" :aria-expanded="instOpen" @click="instOpen = !instOpen">
          {{ instOpen ? 'Collapse' : 'Expand' }}<Icon name="chevronDown" :size="18" />
        </button>
      </div>

      <div v-if="!instUnlocked" class="locked"><Icon name="lock" :size="18" />This part opens once the spoken English score is filled in</div>

      <template v-else-if="instOpen">
        <ul class="inst-list">
          <li v-for="x in items" :key="x.id" :class="{ 'is-gap': x.gap, 'is-gap-open': x.gap && !x.reason }">
            <div v-if="x.gap" class="gap" :class="x.reason ? 'gap--ok' : 'gap--open'">
              <div class="gap__head">
                <span class="gap__icon"><Icon :name="x.reason ? 'check' : 'danger'" :size="x.reason ? 12 : 20" /></span>
                <div class="gap__text">
                  <strong class="gap__title">{{ x.months }} months not in school</strong>
                  <span class="gap__meta">
                    between <span class="ltr">{{ x.from }} - {{ x.to }}</span>
                    <template v-if="!x.reason"> • <strong class="gap__must">Enter a reason to continue</strong></template>
                  </span>
                  <div v-if="x.reason && editingGap !== x.id" class="gap__reason">
                    <span class="muted">Gap reason:</span> <strong>{{ x.reason }}</strong>
                    <div v-if="x.note" class="muted">{{ x.note }}</div>
                  </div>
                </div>
                <button v-if="editingGap !== x.id && !instOk && !editingRow" class="ui-btn btn-sm"
                        :class="x.reason ? 'ui-btn-outline' : 'ui-btn-outline-danger'" @click="openGap(x)">
                  {{ x.reason ? 'Edit' : 'Add reason' }}<Icon :name="x.reason ? 'edit' : 'plus'" :size="14" />
                </button>
              </div>
              <form v-if="editingGap === x.id" class="gap__form" @submit.prevent="saveGap(x)">
                <label class="field">
                  <span class="field__label">Gap reason <span class="req">*</span></span>
                  <SelectField v-model="draft.reason" :options="gapReasons" placeholder="Select a reason" />
                </label>
                <label class="field field--grow">
                  <span class="field__label">Details
                    <span v-if="noteRequired" class="req">*</span>
                    <span v-else class="muted">(optional)</span>
                  </span>
                  <input v-model="draft.note" class="input" :required="noteRequired"
                         :placeholder="noteRequired ? 'Please say what the reason was' : 'What happened during this time?'" />
                </label>
                <div class="form-actions">
                  <button type="button" class="ui-btn ui-btn-cancel" @click="editingGap = null">Cancel</button>
                  <button type="submit" class="ui-btn ui-btn-primary" :disabled="!gapDraftValid">Save</button>
                </div>
              </form>
            </div>

            <template v-else>
              <InstitutionForm v-if="editingInst === x.id" :draft="instDraft" :valid="instDraftValid" title="Edit school"
                               :first-grade-year="firstGradeYear" @shift="firstGradeShift += $event"
                               @save="saveInst(x)" @cancel="editingInst = null" />
              <div v-else class="inst">
                <span class="inst__icon" :class="{ 'is-ok': instOk }"><Icon :name="instOk ? 'check' : 'building'" :size="instOk ? 16 : 20" /></span>
                <div class="inst__name">
                  <strong>{{ x.name }}</strong>
                  <StatusChip v-if="x.abroad" label="Overseas study" tone="abroad" />
                </div>
                <div class="inst__cell"><span v-if="!instOk" class="field__label">Dates</span><span class="ltr">{{ x.from }} - {{ x.to }}</span></div>
                <div class="inst__cell"><span v-if="!instOk" class="field__label">City</span>{{ x.abroad ? 'Overseas study' : x.city }}</div>
                <div class="inst__cell"><span v-if="!instOk" class="field__label">School type</span>{{ x.type }}</div>
                <div class="inst__cell"><span v-if="!instOk" class="field__label">Year levels</span>{{ x.grades }}</div>
                <div v-if="!instOk && !editingRow" class="inst__actions">
                  <button class="ui-btn ui-icon-btn ui-icon-btn-edit" aria-label="Edit" @click="openInst(x)"><Icon name="edit" :size="14" /></button>
                  <button class="ui-btn ui-icon-btn ui-icon-btn-delete" aria-label="Delete" @click="askDelete('inst', x)"><Icon name="trash" :size="17" /></button>
                </div>
              </div>

            </template>
          </li>
        </ul>

        <InstitutionForm v-if="editingInst === 'new'" :draft="instDraft" :valid="instDraftValid" title="New school"
                         :first-grade-year="firstGradeYear" @shift="firstGradeShift += $event"
                         @save="saveInst(null)" @cancel="editingInst = null" />

        <button v-if="!instOk && !editingRow" class="ui-btn ui-btn-add" @click="openInst(null)">
          Add a school<Icon name="plus" :size="16" />
        </button>

        <div v-if="!instOk" class="approve-bar">
          <span v-if="editingRow" class="muted">Finish the open edit to confirm this part</span>
          <span v-else-if="openGaps" class="muted">{{ openGaps }} {{ openGaps === 1 ? 'gap' : 'gaps' }} still without a reason</span>
          <span v-else class="muted">Go through the schools and confirm all details are correct</span>
          <button class="ui-btn ui-btn-primary" :disabled="openGaps > 0 || editingRow" @click="instOk = true"><Icon name="check" :size="18" />Confirm schools</button>
        </div>
        <div v-else class="approved-bar">
          <button class="link-plain" @click="instOk = false"><Icon name="edit" :size="14" />Undo confirmation and edit</button>
          <span class="approved-bar__ok"><Icon name="check" :size="16" />Schools confirmed</span>
        </div>
      </template>
    </section>

    <section class="card vsec" :class="{ 'vsec--current': resUnlocked && !resOk }">
      <div class="vsec__head">
        <h3 class="section-title">Year 12 results <span class="muted">({{ res.length }})</span></h3>
        <StatusChip v-if="!resUnlocked" label="Locked" tone="neutral" />
        <StatusChip v-else-if="resOk" label="Approved" tone="success" />
        <StatusChip v-else label="Awaiting approval" tone="info" />
        <span class="muted">All Year 12 results from all schools, in alphabetical order.</span>
        <button v-if="resUnlocked" class="vsec__fold" :class="{ 'is-open': resOpen }" :aria-expanded="resOpen" @click="resOpen = !resOpen">
          {{ resOpen ? 'Collapse' : 'Expand' }}<Icon name="chevronDown" :size="18" />
        </button>
      </div>

      <div v-if="!resUnlocked" class="locked"><Icon name="lock" :size="18" />This part opens once the spoken English score is filled in</div>

      <template v-else-if="resOpen">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Subject <span class="muted">(A–Z)</span></th>
                <th>Units</th>
                <th>School</th>
                <th class="res-total">Subject total</th>
                <th v-if="!resOk">Actions</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="g in resGroups" :key="g.subject">
                <tr v-for="(b, i) in g.rows" :key="b.id" :class="{ 'is-grouped': g.multi, 'is-group-start': g.multi && i === 0, 'is-editing': b.id === editResultId }">
                  <td v-if="i === 0" :rowspan="g.rows.length" class="res-subject"><span><strong>{{ g.subject }}</strong></span></td>
                  <td class="res-units" :class="{ 'is-none': !b.units }">{{ unitsLabel(b) }}</td>
                  <td>{{ b.school }}</td>
                  <td v-if="i === 0" :rowspan="g.rows.length" class="res-total">
                    <StatusChip v-if="g.multi" :label="`Total ${g.units} units • ${g.rows.length} schools`" tone="info" />
                    <span v-else class="muted">-</span>
                  </td>
                  <td v-if="!resOk" class="td-actions">
                    <button class="ui-btn ui-icon-btn ui-icon-btn-edit" aria-label="Edit" :disabled="!!editResultId" @click="openRes(b)"><Icon name="edit" :size="14" /></button>
                    <button class="ui-btn ui-icon-btn ui-icon-btn-delete" aria-label="Delete" :disabled="!!editResultId" @click="askDelete('res', b)"><Icon name="trash" :size="17" /></button>
                  </td>
                </tr>
                <tr v-if="!resOk && editsIn(g)" class="res-edit">
                  <td colspan="5">
                    <form class="inst-form" @submit.prevent="resultDraftValid && saveRes()">
                      <div class="inst-form__head"><strong class="inst-form__title">Edit result</strong></div>
                      <div class="inst-form__fields">
                        <SearchSelect v-model="resultDraft.subject" class="field--grow" :options="resSubjects" label="Subject"
                                      placeholder="Subject name" required free />
                        <label class="field field--grow">
                          <span class="field__label">School <span class="req">*</span></span>
                          <SelectField v-model="resultDraft.school" :options="schoolOptions" />
                        </label>
                        <label class="field field--short">
                          <span class="field__label">units</span>
                          <SelectField v-model="resultDraft.units" :options="[{ value: '', label: 'No units' }, ...unitOptions]" />
                        </label>
                        <div class="form-actions">
                          <button type="button" class="ui-btn ui-btn-secondary" @click="editResultId = null">Cancel</button>
                          <button type="submit" class="ui-btn ui-btn-primary" :disabled="!resultDraftValid">Save</button>
                        </div>
                      </div>
                    </form>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <form v-if="editResultId === 'new'" class="inst-form" @submit.prevent="resultDraftValid && saveRes()">
          <div class="inst-form__head"><strong class="inst-form__title">New result</strong></div>
          <div class="inst-form__fields">
            <SearchSelect v-model="resultDraft.subject" class="field--grow" :options="resSubjects" label="Subject"
                          placeholder="Subject name" required free />
            <label class="field field--grow">
              <span class="field__label">School <span class="req">*</span></span>
              <SelectField v-model="resultDraft.school" :options="schoolOptions" />
            </label>
            <label class="field field--short">
              <span class="field__label">units</span>
              <SelectField v-model="resultDraft.units" :options="[{ value: '', label: 'No units' }, ...unitOptions]" />
            </label>
            <div class="form-actions">
              <button type="button" class="ui-btn ui-btn-secondary" @click="editResultId = null">Cancel</button>
              <button type="submit" class="ui-btn ui-btn-primary" :disabled="!resultDraftValid">Save</button>
            </div>
          </div>
        </form>

        <button v-if="!resOk && !editResultId" class="ui-btn ui-btn-add" @click="openRes(null)">
          Add a result<Icon name="plus" :size="16" />
        </button>
        <div v-if="!resOk" class="approve-bar">
          <span v-if="editResultId" class="muted">Finish the open edit to confirm this part</span>
          <span v-else class="muted">Go through the results and confirm</span>
          <button class="ui-btn ui-btn-primary" :disabled="!!editResultId" @click="resOk = true"><Icon name="check" :size="18" />Confirm results</button>
        </div>
        <div v-else class="approved-bar">
          <button class="link-plain" @click="resOk = false"><Icon name="edit" :size="14" />Undo confirmation and edit</button>
          <span class="approved-bar__ok"><Icon name="check" :size="16" />Results confirmed</span>
        </div>
      </template>
    </section>

    <div v-if="toDelete" class="modal-scrim" @click.self="toDelete = null">
      <div class="modal modal--sm" role="alertdialog" aria-modal="true" aria-labelledby="del-title">
        <h3 id="del-title" class="section-title">{{ toDelete.kind === 'inst' ? 'Delete this school?' : 'Delete this result?' }}</h3>
        <p class="del-what">
          <strong>{{ toDelete.kind === 'inst' ? toDelete.item.name : toDelete.item.subject }}</strong>
          <span v-if="toDelete.kind === 'inst'" class="muted ltr">{{ toDelete.item.from }} - {{ toDelete.item.to }}</span>
          <span v-else class="muted">{{ unitsLabel(toDelete.item) }} · {{ toDelete.item.school }}</span>
        </p>
        <div class="form-actions">
          <button class="ui-btn ui-btn-secondary" @click="toDelete = null">Cancel</button>
          <button class="ui-btn ui-btn-danger" @click="confirmDelete">Delete</button>
        </div>
      </div>
    </div>

    <footer class="footer-bar">
      <span class="muted">{{ remaining ? `${remaining} ${remaining === 1 ? 'item' : 'items'} left to verify` : transcribing ? 'All verified · waiting for interview processing to finish' : 'All verified' }}</span>
      <button class="ui-btn ui-btn-primary" :disabled="remaining > 0 || transcribing" @click="$emit('next')">Continue</button>
    </footer>

  </div>
</template>

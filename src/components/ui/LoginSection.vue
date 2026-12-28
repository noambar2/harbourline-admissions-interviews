<!-- Applicant portal sign-in details and account actions (simulated). -->
<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue';
import { loginResultMeta } from '../../data/mock.js';
import { useLogin } from '../../composables/useLogin.js';
import { useMockData } from '../../composables/useMockData.js';
import Icon from './Icon.vue';
import StatusChip from './StatusChip.vue';
import LoginHistoryTable from './LoginHistoryTable.vue';

const props = defineProps({ person: { type: Object, required: true } });
const { login, resetPassword, block, unblock, exempt, unexempt, updateEmail, updatePhone } = useLogin(props.person);
const { empty } = useMockData();
const hasUser = computed(() => login.exists && !empty.value);
const firstName = computed(() => props.person.name.split(' ')[0]);

const fields = computed(() => [
  { label: 'Portal email', value: login.email, ltr: true, edit: 'email', pending: login.pendingEmail },
  { label: 'Personal email', value: login.email, ltr: true },
  { label: 'Portal mobile', value: login.phone, ltr: true, edit: 'phone', pending: login.pendingPhone },
  { label: 'Personal mobile', value: login.phone, ltr: true },
  { label: 'Currently overseas', value: login.abroad ? 'Yes' : 'No', flag: login.abroad },
  { label: 'Last sign-in', value: login.lastLogin || 'Never signed in', ltr: !!login.lastLogin },
  { label: 'First sign-in', value: login.firstLogin || 'Never signed in', ltr: !!login.firstLogin },
  { label: 'Kiosk code', value: login.kiosk, ltr: true },
  { label: 'Account status', chip: login.blocked ? { label: 'Blocked', tone: 'error' } : { label: 'Active', tone: 'success' } },
  { label: 'Overseas access', value: login.exempt ? 'Granted' : 'None' },
]);

const editMeta = {
  email: { title: 'Update portal email', label: 'Email', type: 'email', mode: 'email',
    valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), error: 'That email address is not valid', save: updateEmail },
  phone: { title: 'Update portal mobile', label: 'Mobile number', type: 'tel', mode: 'tel',
    valid: (v) => /^04\d{2} ?\d{3} ?\d{3}$/.test(v), error: 'That mobile number is not valid', save: updatePhone },
};
const editing = ref(null);
const draft = ref('');
const tried = ref(false);
const editInfo = computed(() => editMeta[editing.value]);
const current = computed(() => (editing.value === 'email' ? login.pendingEmail || login.email : login.pendingPhone || login.phone));
const draftValid = computed(() => editInfo.value.valid(draft.value.trim()));
const draftChanged = computed(() => draft.value.trim() !== current.value);
const editInput = ref(null);
function openEdit(key) {
  editing.value = key; tried.value = false; draft.value = current.value;
  nextTick(() => editInput.value?.select());
}
function saveEdit() {
  tried.value = true;
  if (!draftValid.value || !draftChanged.value) return;
  const { save } = editInfo.value;
  const value = draft.value.trim();
  editing.value = null;
  done(() => save(value), 'Update sent. It will show once the student system syncs, usually in one to two hours', 7000);
}

const toast = ref('');
let timer;
function done(action, text, ms = 4000) {
  action();
  toast.value = text;
  clearTimeout(timer);
  timer = setTimeout(() => { toast.value = ''; }, ms);
}
onUnmounted(() => clearTimeout(timer));

const fullOpen = ref(false);
const menuOpen = ref(false);
const newestFirst = ref(true);
const kinds = ref([]);
const stampOf = (r) => r.date.split('/').reverse().join('') + r.time;
const fullRows = computed(() => {
  const rows = login.history.filter((r) => !kinds.value.length || kinds.value.includes(r.kind));
  return rows.sort((a, b) => stampOf(a).localeCompare(stampOf(b)) * (newestFirst.value ? -1 : 1));
});
function closeFull() { fullOpen.value = false; menuOpen.value = false; }
</script>

<template>
  <section v-if="!hasUser" class="card login-none">
    <h3 class="section-title">Sign-in details</h3>
    <p class="muted">No data - there is no sign-in account for {{ firstName }} yet. Check the applicant’s
      status and act on it. Once enrolled, they move to the student portal.</p>
  </section>

  <div v-else class="brief-cols brief-cols--split login">
    <section class="card login-card">
      <div class="vsec__head">
        <h3 class="section-title">Sign-in details</h3>
        <span v-if="login.abroad" class="brief-alerts login-alerts">
          <Icon name="danger" :size="16" /><span>Currently overseas</span>
        </span>
        <div class="login-actions">
          <button v-if="login.blocked" class="ui-btn ui-btn-primary btn-sm"
                  @click="done(unblock, 'The account was unblocked')">Unblock</button>
          <template v-else>
            <button class="ui-btn ui-btn-outline btn-sm" @click="done(block, 'The account was blocked')">Block account</button>
            <button class="ui-btn ui-btn-outline btn-sm" :disabled="login.mustReset"
                    :title="login.mustReset ? 'A password reset is already required' : null"
                    @click="done(resetPassword, 'A password reset is now required')">Password reset</button>
          </template>
          <button v-if="!login.exempt" class="ui-btn ui-btn-outline btn-sm"
                  @click="done(exempt, 'Overseas access granted')">Overseas access</button>
          <button v-else class="ui-btn ui-btn-outline btn-sm"
                  @click="done(unexempt, 'Overseas access removed')">Remove access</button>
        </div>
      </div>

      <dl class="brief-fields brief-fields--grid login-fields">
        <div v-for="f in fields" :key="f.label" class="brief-field">
          <dt>{{ f.label }}</dt>
          <dd v-if="f.chip"><StatusChip :label="f.chip.label" :tone="f.chip.tone" /></dd>
          <dd v-else :class="{ 'login-warn': f.flag, 'login-editable': f.edit }">
            <Icon v-if="f.flag" name="danger" :size="16" /><span :class="{ ltr: f.ltr }">{{ f.value }}</span>
            <button v-if="f.edit" class="icon-btn-plain" :aria-label="`Edit ${f.label}`" :title="`Edit ${f.label}`"
                    @click="openEdit(f.edit)"><Icon name="edit" :size="14" /></button>
          </dd>
          <dd v-if="f.pending" class="login-pending">
            <span class="ui-chip ui-chip-orange login-pending__chip" tabindex="0" :aria-label="`Waiting for student system sync: ${f.pending}`">
              <Icon name="clock" :size="14" />
              <span class="ltr login-pending__value">{{ f.pending }}</span>
            </span>
            <span class="login-pending__tip" role="tooltip">
              <strong>Waiting for student system sync</strong>
              <span class="ltr">{{ f.pending }}</span>
              <span class="muted">Usually one to two hours</span>
            </span>
          </dd>
        </div>
      </dl>
    </section>

    <section class="card login-history">
      <div class="vsec__head">
        <h3 class="section-title">Account history</h3>
        <template v-if="login.history.length">
          <span class="login-history__hint">Open the expanded view for the full history and filters</span>
          <button class="icon-btn-plain" aria-label="Expanded view" title="Expanded view: full history and filters"
                  @click="fullOpen = true"><Icon name="expand" :size="14" /></button>
        </template>
      </div>
      <div class="login-history__body">
        <div class="table-wrap">
          <div v-if="!login.history.length" class="empty login-history__empty">
            <strong><Icon name="history" :size="18" />No activity yet</strong>
            <span>Account history will appear here once the applicant starts using the system</span>
          </div>
          <LoginHistoryTable v-else :rows="login.history" />
        </div>
      </div>
    </section>

    <div v-if="fullOpen" class="modal-scrim" @click.self="closeFull">
      <div class="modal login-modal" role="dialog" aria-modal="true" aria-labelledby="login-history-title">
        <div class="vsec__head">
          <h3 id="login-history-title" class="section-title">Account history</h3>
          <button v-for="k in kinds" :key="k" type="button" class="filter-clear"
                  :title="`Clear filter: ${loginResultMeta[k].plural}`"
                  @click="kinds = kinds.filter((x) => x !== k)">
            <span class="login-dot" :class="`login-dot--${k}`"></span>{{ loginResultMeta[k].plural }}
            <Icon name="close" :size="14" />
          </button>
          <div class="login-modal__tools">
            <button class="icon-btn-plain" :class="{ 'is-on': menuOpen }" aria-label="Sort and filter" title="Sort and filter"
                    :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"><Icon name="filter" :size="18" /></button>
            <button class="icon-btn-plain" aria-label="Close expanded view" title="Close"
                    @click="closeFull"><Icon name="collapse" :size="16" /></button>
            <div v-if="menuOpen" class="login-menu">
              <span class="login-menu__head">Sort</span>
              <label><input v-model="newestFirst" type="radio" :value="true" />Newest first</label>
              <label><input v-model="newestFirst" type="radio" :value="false" />Oldest first</label>
              <span class="login-menu__head">Filter</span>
              <label v-for="(m, k) in loginResultMeta" :key="k">
                <input v-model="kinds" type="checkbox" :value="k" />
                <span class="login-dot" :class="`login-dot--${k}`"></span>{{ m.plural }}
              </label>
            </div>
          </div>
        </div>
        <div class="table-wrap login-modal__body" @click="menuOpen = false">
          <LoginHistoryTable v-if="fullRows.length" :rows="fullRows" full />
          <div v-else class="empty">No activity matches the filter.</div>
        </div>
      </div>
    </div>

    <div v-if="editing" class="modal-scrim" @click.self="editing = null">
      <form class="modal modal--sm" role="dialog" aria-modal="true" aria-labelledby="login-edit-title"
            novalidate @submit.prevent="saveEdit" @keydown.esc="editing = null">
        <h3 id="login-edit-title" class="section-title">{{ editInfo.title }}</h3>
        <label class="login-edit__field">
          <span class="field__label">{{ editInfo.label }}</span>
          <input v-model="draft" class="input ltr" :class="{ 'is-invalid': tried && !draftValid }" :type="editInfo.type"
                 :inputmode="editInfo.mode" dir="ltr" ref="editInput" />
        </label>
        <p v-if="tried && !draftValid" class="login-edit__error" role="alert">{{ editInfo.error }}</p>
        <p class="muted login-edit__note">The value updates once the student system syncs, usually in one to two hours.</p>
        <div class="form-actions">
          <button type="button" class="ui-btn ui-btn-secondary" @click="editing = null">Cancel</button>
          <button type="submit" class="ui-btn ui-btn-primary" :disabled="!draftChanged">Update</button>
        </div>
      </form>
    </div>

    <transition name="toast">
      <div v-if="toast" class="login-toast" role="status">
        <span class="login-toast__icon"><Icon name="check" :size="16" /></span>
        <strong>{{ toast }}</strong>
        <button class="toast__close" aria-label="Close" @click="toast = ''"><Icon name="close" :size="16" /></button>
      </div>
    </transition>
  </div>
</template>

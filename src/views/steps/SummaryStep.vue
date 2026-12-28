<!-- Step 4 - summary: answers by chapter, team lead comments and approval. -->
<script setup>
import { ref, reactive, computed, nextTick, onMounted, onUnmounted } from 'vue';
import { chapters, transcript, interviewer, lead, fullName, interviewDate, aiSummary,
  gradeName, seedBefore } from '../../data/mock.js';
import { useRole } from '../../composables/useRole.js';
import { useInterviewKind } from '../../composables/useInterviewKind.js';
import { usePlatform } from '../../composables/usePlatform.js';
import { useReview, addComment, setVerdict, setDone, returnForFix, sendBack, markChanged, chapterFlag, snapshotAnswers } from '../../composables/useReview.js';
import Icon from '../../components/ui/Icon.vue';
import SelectField from '../../components/ui/SelectField.vue';
import StatusChip from '../../components/ui/StatusChip.vue';

const props = defineProps({ person: Object, readonly: Boolean, sent: Boolean });
const emit = defineEmits(['send', 'draft', 'return', 'resend', 'home']);

const { isLead } = useRole();
const { state, commentCount, leadCount, newCount } = useReview();
const { isTablet } = usePlatform();

const isFixing = computed(() => !isLead.value && state.returned);
const hasSide = computed(() => !isTablet.value && !props.readonly);

const { kindName, shown } = useInterviewKind();

const tab = ref('summary');
const confirmSend = ref(false);
const sideOpen = ref(false);
const openId = ref(props.readonly ? null
  : (shown.value.find((c) => state.verdict[c.id] !== 'approved' && (isLead.value || !state.done[c.id]))
     ?? shown.value[0])?.id ?? null);
const unfolded = reactive(new Set());

const answers = state.answers;
const notes = state.notes;
const seeded = Object.keys(answers).length > 0;
const key = (c, i) => `${c.id}.${i}`;
const aiOpen = props.person.status === 'not-done' || props.person.status === 'in-progress';
if (!seeded) for (const c of chapters) c.questions.forEach((q, i) => {
  const seed = aiSummary[key(c, i)] || {};
  answers[key(c, i)] = (aiOpen ? seed.a : seed.filled ?? seed.a) ?? '';
  notes[key(c, i)] = seed.n ?? '';
});

if (state.returned && !state.before) snapshotAnswers();
if (state.seedBefore && !state.before) {
  snapshotAnswers();
  for (const [k, v] of Object.entries(seedBefore)) if (k in answers) state.before.answers[k] = v;
}
const show = (v) => (String(v ?? '').trim() ? String(v) : 'Empty');
function previous(c, q, i) {
  const k = key(c, i);
  if (!state.before) return null;
  const out = [];
  if (String(state.before.answers[k] ?? '') !== String(answers[k] ?? '')) {
    const v = state.before.answers[k];
    out.push(q.type === 'scale' && v ? `${v} · ${gradeName(v)}` : show(v));
  }
  if (q.note && String(state.before.notes[k] ?? '') !== String(notes[k] ?? '')) out.push(show(state.before.notes[k]));
  return out.length ? out.join(' · ') : null;
}

const aiFlag = (c, i) => (aiOpen ? aiSummary[key(c, i)]?.flag || null : null);
const ai = computed(() => {
  let total = 0, check = 0, missing = 0;
  for (const c of shown.value) c.questions.forEach((q, i) => {
    total += 1;
    const flag = aiFlag(c, i);
    if (flag === 'check') check += 1;
    if (flag === 'missing') missing += 1;
  });
  return { total, filled: total - missing, check, missing };
});

const isOpenField = (q) => q.type === 'text' || Boolean(q.long) || Boolean(q.note);
const canNote = (k, q) => isOpenField(q) && (isLead.value
  || (state.comments[k] || []).some((m) => m.role === 'lead'));
const replyOpen = ref(null);
const replyText = ref('');
const me = computed(() => fullName(isLead.value ? lead : interviewer));
function openReply(k) {
  replyOpen.value = k; replyText.value = '';
  nextTick(() => document.querySelector('.composer__input')?.focus());
}
function sendReply(k) {
  const text = replyText.value.trim();
  if (!text) return;
  addComment(k, {
    who: fullName(isLead.value ? lead : interviewer),
    role: isLead.value ? 'lead' : 'interviewer',
    at: new Date().toLocaleString('en-AU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }),
    text,
  });
  replyOpen.value = null;
  replyText.value = '';
}

function onOutside(e) {
  if (replyOpen.value === null || replyText.value.trim()) return;
  if (!e.target.closest?.('.composer')) replyOpen.value = null;
}
onMounted(() => document.addEventListener('pointerdown', onOutside));
onUnmounted(() => document.removeEventListener('pointerdown', onOutside));

const choices = (q) => (q.type === 'yesno' ? ['Yes', 'No'] : q.options);
const isMissing = (c, q, i) => q.required && !String(answers[key(c, i)]).trim();
const noteMissing = (c, q, i) => q.required && q.note && !String(notes[key(c, i)]).trim();
const missing = (c) => c.questions.filter((q, i) => isMissing(c, q, i) || noteMissing(c, q, i)).length;

const byLead = (c) => state.verdict[c.id] === 'approved';
const byInterviewer = (c) => Boolean(state.done[c.id]);
const settled = (c) => (isLead.value ? byLead(c) : byLead(c) || byInterviewer(c));
const canApprove = (c) => isLead.value || missing(c) === 0;
const locked = (c) => props.readonly || isLead.value || byLead(c) || byInterviewer(c);

function toggleChapter(c, on) {
  if (isLead.value) { setVerdict(c.id, on); return; }
  if (on && !canApprove(c)) return;
  setDone(c.id, on);
  if (on) {
    const next = shown.value.find((x) => !settled(x));
    openId.value = next ? next.id : null;
  }
}

const showFlags = computed(() => isLead.value && state.round > 0);
const FLAGS = {
  fixed: { label: 'Fixed · to review', tone: 'fixed' },
  untouched: { label: 'Comment not handled', tone: 'untouched' },
  unchanged: { label: 'No change', tone: 'unchanged' },
};
const flagOf = (c) => FLAGS[chapterFlag(c.id)] || null;
const touch = (c) => markChanged(c.id);

const settledCount = computed(() => shown.value.filter(settled).length);

const missingTitle = (c) => (missing(c) === 1 ? '1 required field missing' : `${missing(c)} required fields missing`);
const repliesTitle = (n) => (n === 1 ? '1 new reply from the interviewer' : `${n} new replies from the interviewer`);
const changedTitle = (n) => (n === 1 ? '1 answer changed' : `${n} answers changed`);
const isNew = (m) => m.role !== (isLead.value ? 'lead' : 'interviewer') && m.turn === state.turn - 1;
const newReplies = (c) => (isLead.value ? newCount(c.id, 'interviewer') : 0);
const changedCount = (c) => (isLead.value && state.round > 0
  ? c.questions.filter((q, i) => previous(c, q, i)).length : 0);
const inReview = computed(() => isFixing.value || (isLead.value && state.round > 0));
const live = (c, q, i) => Boolean(state.comments[key(c, i)]?.length || previous(c, q, i)
  || replyOpen.value === key(c, i));
const dim = (c, q, i) => inReview.value && !props.readonly && !live(c, q, i)
  && c.questions.some((x, j) => live(c, x, j));
const staleCount = (c) => c.questions.reduce((n, q, i) => {
  const list = state.comments[key(c, i)] || [];
  if (previous(c, q, i)) return n;
  const lastReply = list.map((m) => m.role).lastIndexOf('interviewer');
  return n + list.filter((m, j) => m.role === 'lead' && j > lastReply && m.turn < state.turn - 1).length;
}, 0);
const redCount = (c) => {
  const n = leadCount(c.id);
  if (!n) return 0;
  if (!isLead.value) return newCount(c.id, 'lead') + staleCount(c);
  if (state.round === 0) return n;
  return chapterFlag(c.id) === 'untouched' ? n : 0;
};
const newNotesTitle = (n) => (n === 1 ? '1 team lead comment to handle' : `${n} team lead comments to handle`);
const commentsTitle = (n) => (n === 1 ? '1 team lead comment' : `${n} team lead comments`);
const missingChapters = computed(() =>
  (isLead.value ? 0 : shown.value.filter((c) => !settled(c) && missing(c)).length));
const commentedChapters = computed(() => shown.value.filter((c) => commentCount(c.id) > 0).length);
const attention = computed(() => {
  const parts = [];
  if (missingChapters.value) {
    parts.push(missingChapters.value === 1
      ? 'Required fields missing in 1 chapter'
      : `Required fields missing in ${missingChapters.value} chapters`);
  }
  if (commentedChapters.value) {
    parts.push(commentedChapters.value === 1
      ? 'Team lead comments in 1 chapter'
      : `Team lead comments in ${commentedChapters.value} chapters`);
  }
  return parts.join(' · ');
});
const sheetOpen = computed(() => isTablet.value && !props.readonly && sideOpen.value);
function goChapter(c) {
  openId.value = c.id;
  unfolded.add(c.id);
  sideOpen.value = false;
}
function onEsc(e) { if (e.key === 'Escape' && sideOpen.value) sideOpen.value = false; }
onMounted(() => window.addEventListener('keydown', onEsc));
onUnmounted(() => window.removeEventListener('keydown', onEsc));
const allSettled = computed(() => settledCount.value === shown.value.length);

const rows = computed(() => {
  if (!isFixing.value) return shown.value.map((c) => ({ type: 'chapter', c }));
  const out = [];
  let fold = [];
  const flush = () => { if (fold.length) { out.push({ type: 'folded', items: fold.slice() }); fold = []; } };
  for (const c of shown.value) {
    const quiet = byLead(c) && commentCount(c.id) === 0 && !unfolded.has(c.id);
    if (quiet) fold.push(c);
    else { flush(); out.push({ type: 'chapter', c }); }
  }
  flush();
  return out;
});
function expand(items) { for (const c of items) unfolded.add(c.id); }

function onPrimary() {
  if (isFixing.value) { sendBack(); emit('resend'); return; }
  confirmSend.value = true;
}
function onReturn() { returnForFix(); emit('return'); }
</script>

<template>
  <div class="page step">
    <template v-if="sent">
      <section class="card done">
        <div class="rec__icon rec__icon--ok"><Icon name="check" :size="32" /></div>
        <h2 class="page-title">{{ isLead ? 'Interview approved' : 'Interview approved and sent' }}</h2>
        <p class="muted">The interview of {{ person.name }} was marked as completed.</p>
        <button class="ui-btn ui-btn-primary" @click="$emit('home')">Back to home</button>
      </section>
    </template>

    <template v-else>
      <div class="page-head page-head--split">
        <div class="tabs" role="tablist">
          <button class="tabs__opt" :class="{ 'is-on': tab === 'summary' }" role="tab"
                  :aria-selected="tab === 'summary'" @click="tab = 'summary'">
            <Transition name="tab-icon">
              <Icon v-if="tab === 'summary'" name="sparkle" :size="16" />
            </Transition>Interview summary
          </button>
          <button class="tabs__opt" :class="{ 'is-on': tab === 'transcript' }" role="tab"
                  :aria-selected="tab === 'transcript'" @click="tab = 'transcript'">
            <Transition name="tab-icon">
              <Icon v-if="tab === 'transcript'" name="doc" :size="16" />
            </Transition>Full interview transcript
          </button>
        </div>
        <span class="muted page-head__meta">{{ kindName }}
          <span class="page-head__sep"></span> Interviewer {{ interviewer.name }}
          <span class="page-head__sep"></span> <span class="ltr">{{ interviewDate }}</span></span>
      </div>

      <div v-if="tab === 'summary' && !isFixing && aiOpen" class="note note--info ai-note">
        <Icon name="doc" :size="18" />
        <span>
          The summary was filled in automatically from the transcript
          <span class="page-head__sep"></span> <strong class="ltr">{{ ai.filled }}/{{ ai.total }}</strong> answers
          <template v-if="ai.check"><span class="page-head__sep"></span> to review <strong class="ltr">{{ ai.check }}</strong></template>
          <template v-if="ai.missing"><span class="page-head__sep"></span> not found in the recording <strong class="ltr">{{ ai.missing }}</strong></template>
        </span>
      </div>

      <div v-if="tab === 'summary'" class="summary-body" :class="{ 'has-side': hasSide }">
        <ul class="chapters">
          <template v-for="(row, ri) in rows" :key="ri">
            <li v-if="row.type === 'folded'" class="chapter-fold">
              <button class="link-plain" @click="expand(row.items)">
                {{ row.items.map((x) => x.name).join(', ') }}
                <span class="muted">· {{ row.items.length > 1 ? 'Chapters approved' : 'Chapter approved' }} with no comments · click to view</span>
              </button>
            </li>

            <li v-else class="chapter" :class="{ 'is-open': openId === row.c.id }">
              <button class="chapter__head" :aria-expanded="openId === row.c.id"
                      @click="openId = openId === row.c.id ? null : row.c.id">
                <span class="chapter__num">{{ row.c.id }}</span>
                <strong class="chapter__name">{{ row.c.name }}</strong>
                <span v-if="isFixing && redCount(row.c)" class="chapter__notes">
                  <span class="chapter__badge">{{ redCount(row.c) }}</span>{{ redCount(row.c) === 1 ? 'team lead comment' : 'team lead comments' }}
                </span>
                <span v-if="!settled(row.c) && !isLead && missing(row.c)" class="chapter__warn">
                  <Icon name="danger" :size="16" />Fill in all required fields
                </span>
                <StatusChip :label="settled(row.c) ? 'Approved' : 'Not approved'" :tone="settled(row.c) ? 'success' : 'neutral'" />
                <Icon name="chevronDown" class="chapter__chev" />
              </button>

              <div v-if="openId === row.c.id" class="chapter__body">
                <div v-for="(q, i) in row.c.questions" :key="i" class="qa"
                     :class="{ 'qa--check': aiFlag(row.c, i) === 'check', 'qa--missing': aiFlag(row.c, i) === 'missing',
                               'qa--dim': dim(row.c, q, i) }">
                  <div class="qa__q">
                    <template v-if="q.no">{{ q.no }}. </template>{{ q.q }}
                    <span v-if="q.required" class="req">*</span>
                    <StatusChip v-if="aiFlag(row.c, i) === 'check'" label="Flagged for review" tone="warning" />
                    <StatusChip v-else-if="aiFlag(row.c, i) === 'missing'" label="not found in the recording" tone="neutral" />
                  </div>
                  <div class="qa__row">
                    <SelectField v-if="q.type === 'scale' && q.options.length > 5" class="qa__scale"
                                 :model-value="answers[key(row.c, i)]" :disabled="locked(row.c)" placeholder="Select a score"
                                 :aria-label="q.text" :options="q.options.map((o) => ({ value: o, label: `${o} · ${gradeName(o)}` }))"
                                 @update:model-value="answers[key(row.c, i)] = $event; touch(row.c)" />
                    <div v-else-if="q.type !== 'text'" class="seg seg--wrap">
                      <button v-for="o in choices(q)" :key="o" type="button" class="seg__opt"
                              :class="{ 'is-on': answers[key(row.c, i)] === o }" :disabled="locked(row.c)"
                              @click="answers[key(row.c, i)] = o; touch(row.c)">{{ o }}</button>
                    </div>
                    <textarea v-if="q.long" v-model="answers[key(row.c, i)]" class="input qa__a" rows="2"
                              :disabled="locked(row.c)" :class="{ 'is-invalid': isMissing(row.c, q, i) }" @input="touch(row.c)"
                              :placeholder="q.placeholder || 'Type free text...'"></textarea>
                    <input v-else-if="q.type === 'text'" v-model="answers[key(row.c, i)]" class="input qa__a"
                           :disabled="locked(row.c)" :class="{ 'is-invalid': isMissing(row.c, q, i) }" @input="touch(row.c)"
                           :placeholder="q.placeholder || 'Type free text...'" />
                    <input v-else-if="q.note" v-model="notes[key(row.c, i)]" class="input qa__a"
                           :disabled="locked(row.c)" :class="{ 'is-invalid': noteMissing(row.c, q, i) }" @input="touch(row.c)"
                           placeholder="Type free text..." />
                  </div>

                  <p v-if="previous(row.c, q, i)" class="qa__prev">
                    <Icon name="rotate" :size="14" />Previous answer: <span>{{ previous(row.c, q, i) }}</span>
                  </p>

                  <div class="thread">
                    <span v-if="state.comments[key(row.c, i)]?.length" class="thread__label">Notes</span>
                    <div v-for="(m, j) in state.comments[key(row.c, i)] || []" :key="j" class="bubble" :class="`bubble--${m.role}`">
                      <div class="bubble__head"><strong>{{ m.who }}<span v-if="!readonly && isNew(m)" class="bubble__new">New</span></strong><span class="muted ltr">{{ m.at }}</span></div>
                      <p>{{ m.text }}</p>
                    </div>
                    <form v-if="replyOpen === key(row.c, i)" class="composer" @submit.prevent="sendReply(key(row.c, i))">
                      <textarea v-model="replyText" class="composer__input" rows="2"
                                :placeholder="isLead ? 'Write a comment to the interviewer...' : 'Write a reply to the team lead...'"
                                :aria-label="isLead ? 'Comment' : 'Reply'"
                                @keydown.enter.exact.prevent="sendReply(key(row.c, i))"
                                @keydown.esc="replyOpen = null"></textarea>
                      <div class="composer__foot">
                        <span class="composer__who muted">{{ me }}</span>
                        <button type="button" class="ui-btn ui-btn-secondary btn-sm" @click="replyOpen = null">Cancel</button>
                        <button type="submit" class="ui-btn ui-btn-primary btn-sm" :disabled="!replyText.trim()">Send</button>
                      </div>
                    </form>
                    <button v-else-if="!readonly && canNote(key(row.c, i), q)" class="link-plain thread__add" @click="openReply(key(row.c, i))">
                      <Icon name="plus" :size="14" />{{ isLead ? 'Add comment' : 'Add reply' }}
                    </button>
                  </div>
                </div>

                <div v-if="!readonly && !byLead(row.c) && (!isLead || isTablet)" class="chapter__foot">
                  <label class="switch">
                    <input type="checkbox" :checked="settled(row.c)"
                           :disabled="!canApprove(row.c) && !settled(row.c)"
                           @change="toggleChapter(row.c, $event.target.checked)" />
                    <span class="switch__track"><span class="switch__thumb"></span></span>
                    <span>Approve chapter</span>
                  </label>
                  <span v-if="!canApprove(row.c)" class="chapter__warn">Fill in all required fields to approve</span>
                </div>
              </div>
            </li>
          </template>
        </ul>

        <div v-if="sheetOpen" class="modal-scrim" @click="sideOpen = false"></div>
        <aside v-if="hasSide || sheetOpen" class="review-side" :class="{ 'review-side--sheet': sheetOpen }">
          <div class="review-side__head">
            <strong>Chapter approval</strong>
            <span class="ltr">{{ settledCount }}/{{ shown.length }}</span>
            <button v-if="sheetOpen" class="modal__close" aria-label="Close" @click="sideOpen = false">
              <Icon name="close" :size="18" />
            </button>
          </div>
          <p v-if="attention" class="review-side__attention">{{ attention }}</p>
          <ul>
            <li v-for="c in shown" :key="c.id" :class="{ 'is-current': openId === c.id }">
              <span class="review-side__num">{{ c.id }}</span>
              <button class="link-plain review-side__name" @click="goChapter(c)">{{ c.name }}</button>
              <span v-if="showFlags && flagOf(c)" class="flag" :class="`flag--${flagOf(c).tone}`" :title="flagOf(c).label"></span>
              <span v-if="!isLead && !settled(c) && missing(c)" class="review-side__warn" :title="missingTitle(c)">
                <Icon name="danger" :size="14" />{{ missing(c) }}
              </span>
              <span v-if="redCount(c)" class="chapter__badge" :title="isLead ? commentsTitle(redCount(c)) : newNotesTitle(redCount(c))">{{ redCount(c) }}</span>
              <span v-if="changedCount(c)" class="review-side__replies"
                    :title="changedTitle(changedCount(c))" :aria-label="changedTitle(changedCount(c))">
                <Icon name="edit" :size="14" />{{ changedCount(c) }}
              </span>
              <span v-if="newReplies(c)" class="review-side__replies"
                    :title="repliesTitle(newReplies(c))" :aria-label="repliesTitle(newReplies(c))">
                <Icon name="chat" :size="16" />{{ newReplies(c) }}
              </span>
              <Icon v-if="isFixing && byLead(c)" name="check" :size="16" class="review-side__ok" />
              <label v-else class="switch">
                <input type="checkbox" :checked="settled(c)" :disabled="!canApprove(c) && !settled(c)"
                       @change="toggleChapter(c, $event.target.checked)" />
                <span class="switch__track"><span class="switch__thumb"></span></span>
              </label>
            </li>
          </ul>
          <div v-if="showFlags" class="review-side__key">
            <span><span class="flag flag--fixed"></span>Fixed · to review</span>
            <span><span class="flag flag--untouched"></span>Comment not handled</span>
            <span><span class="flag flag--unchanged"></span>No change since approval</span>
            <span><Icon name="edit" :size="14" class="review-side__key-icon" />Changed answers</span>
            <span><Icon name="chat" :size="14" class="review-side__key-icon" />New reply from the interviewer</span>
          </div>
        </aside>
      </div>

      <section v-else class="card transcript">
        <div v-for="(l, i) in transcript" :key="i" class="transcript__line">
          <span class="transcript__who">{{ l.speaker }}:</span>
          <p>{{ l.text }}</p>
        </div>
      </section>

      <footer v-if="!readonly" class="footer-bar">
        <button v-if="isTablet && tab === 'summary'" class="ui-btn ui-btn-secondary btn-sm"
                @click="sideOpen = true">
          <Icon name="check" :size="16" />Chapter approval
          <span class="ltr">{{ settledCount }}/{{ shown.length }}</span>
        </button>
        <span v-else-if="!allSettled" class="muted">{{ settledCount }} of {{ shown.length }} chapters approved</span>
        <span v-else></span>
        <span class="footer-bar__actions">
          <button v-if="isLead" class="ui-btn ui-btn-secondary" @click="onReturn">Return for fixes</button>
          <button class="ui-btn ui-btn-primary" :disabled="!allSettled" @click="onPrimary">
            {{ isLead ? 'Approve interview' : isFixing ? 'Send for team lead approval' : 'Confirm and send' }}
          </button>
        </span>
      </footer>

      <div v-if="confirmSend" class="modal-scrim" @click.self="confirmSend = false">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="send-title">
          <template v-if="isLead">
            <h3 id="send-title" class="section-title">Approve the interview?</h3>
            <p class="muted">Once approved, the interview is closed and can’t be returned for fixes.</p>
            <div class="form-actions">
              <button class="ui-btn ui-btn-secondary" @click="confirmSend = false">Back to review</button>
              <button class="ui-btn ui-btn-primary" @click="confirmSend = false; emit('send')">Approve interview</button>
            </div>
          </template>
          <template v-else>
            <h3 id="send-title" class="section-title">Send the interview to the team lead?</h3>
            <p class="muted">Once sent, the interview is closed for editing. If you’re not done yet, save it as a draft and come back later.</p>
            <div class="form-actions">
              <button class="ui-btn ui-btn-secondary" @click="confirmSend = false">Back to editing</button>
              <button class="ui-btn ui-btn-outline" @click="confirmSend = false; emit('draft')">Save as draft</button>
              <button class="ui-btn ui-btn-primary" @click="confirmSend = false; emit('send')">Send to team lead</button>
            </div>
          </template>
        </div>
      </div>
    </template>
  </div>
</template>

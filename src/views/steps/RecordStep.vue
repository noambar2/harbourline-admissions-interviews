<!-- Step 2 - interview: simulated recording, with the interview type. -->
<script setup>
import { ref, computed, watch } from 'vue';
import { useTranscript, startTranscript } from '../../composables/useTranscript.js';
import { aiSummary } from '../../data/mock.js';
import { useRecorder, formatClock } from '../../composables/useRecorder.js';
import { useInterviewKind } from '../../composables/useInterviewKind.js';
import Icon from '../../components/ui/Icon.vue';
import AssistButton from '../../components/ui/AssistButton.vue';

defineEmits(['next']);
const { state, seconds, clock, start, pause, resume, stop } = useRecorder();
const { transcribing: processing } = useTranscript();

const { kind, kindList, shown } = useInterviewKind();
const pending = ref(null);
const pendingName = computed(() => kindList.find((k) => k.id === pending.value)?.name ?? '');
function pickKind(id) {
  if (id === kind.value) return;
  if (live.value) { pending.value = id; return; }
  kind.value = id;
}
function confirmKind() { kind.value = pending.value; pending.value = null; }

watch(state, (s) => {
  if (s === 'saved') startTranscript();
});
const live = computed(() => state.value === 'recording' || state.value === 'paused');

const ai = computed(() => {
  let total = 0, check = 0, missing = 0;
  for (const c of shown.value) c.questions.forEach((q, i) => {
    total += 1;
    const flag = aiSummary[`${c.id}.${i}`]?.flag;
    if (flag === 'check') check += 1;
    if (flag === 'missing') missing += 1;
  });
  return { total, filled: total - missing, check, missing };
});
</script>

<template>
  <div class="page step">
    <div class="step-head">
      <h2 class="page-title">Interview recording</h2>
    </div>

    <section class="card kind">
      <div class="kind__head">
        <strong>Interview type</strong>
        <span class="muted">Can be changed during the interview</span>
      </div>
      <div class="seg seg--wrap">
        <button v-for="k in kindList" :key="k.id" type="button" class="seg__opt"
                :aria-pressed="kind === k.id" :class="{ 'is-on': kind === k.id }"
                @click="pickKind(k.id)">{{ k.short }}</button>
      </div>
      <p class="muted kind__meta">
        <span class="ltr">{{ shown.length }}</span> chapters · <span class="ltr">{{ ai.total }}</span> questions
      </p>
    </section>

    <section class="card rec" :class="{ 'rec--live': state === 'recording' }">
      <template v-if="state === 'idle'">
        <div class="rec__icon"><Icon name="mic" :size="32" /></div>
        <h3 class="section-title">Record the whole interview</h3>
        <p class="muted center">The recording runs continuously and you don’t need to touch the screen. When it ends, the AI transcribes the conversation, works out the chapters and fills in the answers to every question.</p>
        <button class="ui-btn ui-btn-primary" @click="start"><Icon name="mic" :size="18" />Start recording</button>
      </template>

      <template v-else-if="live">
        <div class="rec__status">
          <span class="rec__dot" :class="{ 'is-paused': state === 'paused' }"></span>
          {{ state === 'recording' ? 'Recording' : 'Paused' }}
        </div>
        <div class="rec__clock ltr" aria-live="off">{{ clock }}</div>
        <div class="rec__wave" :class="{ 'is-paused': state === 'paused' }" aria-hidden="true">
          <span v-for="n in 28" :key="n" :style="{ animationDelay: `${(n * 137) % 900}ms` }"></span>
        </div>
        <div class="rec__actions">
          <button v-if="state === 'recording'" class="ui-btn ui-btn-outline" @click="pause"><Icon name="pause" :size="18" />Pause</button>
          <button v-else class="ui-btn ui-btn-outline" @click="resume"><Icon name="play" :size="18" />Resume recording</button>
          <button class="ui-btn ui-btn-cancel" @click="stop"><Icon name="stop" :size="18" />End recording</button>
        </div>
      </template>

      <template v-else>
        <div class="rec__icon rec__icon--ok"><Icon name="check" :size="32" /></div>
        <h3 class="section-title">Recording saved</h3>
        <p class="muted">Recording length <strong class="ltr">{{ formatClock(seconds) }}</strong></p>
        <div v-if="processing" class="note note--info"><span class="spinner"></span>The AI is processing the interview. It usually takes a minute or two, and you can go on to data verification in the meantime.</div>
        <div v-else class="note note--ok">
          <Icon name="check" :size="18" />
          <span><strong><span class="ltr">{{ ai.filled }}</span> of <span class="ltr">{{ ai.total }}</span> answers filled in.</strong>
            To review <span class="ltr">{{ ai.check }}</span> <span class="page-head__sep"></span> not found in the recording <span class="ltr">{{ ai.missing }}</span></span>
        </div>
      </template>
    </section>

    <div v-if="pending" class="modal-scrim" @click.self="pending = null">
      <div class="modal modal--sm" role="dialog" aria-modal="true" aria-labelledby="kind-title">
        <h3 id="kind-title" class="section-title">Switch to {{ pendingName }}?</h3>
        <p class="muted">The recording keeps running. From here on the questions are those of the new type, and the transcript will be split accordingly.</p>
        <div class="form-actions">
          <button class="ui-btn ui-btn-secondary" @click="pending = null">Cancel</button>
          <button class="ui-btn ui-btn-primary" @click="confirmKind">Switch type</button>
        </div>
      </div>
    </div>

    <AssistButton />

    <footer class="footer-bar">
      <span class="muted">
        <template v-if="state === 'idle'">Ready to record</template>
        <template v-else-if="live">Recording in progress · <span class="ltr">{{ clock }}</span></template>
        <template v-else>You can go on to data verification</template>
      </span>
      <button class="ui-btn ui-btn-primary" :disabled="state !== 'saved'" @click="$emit('next')">Continue</button>
    </footer>
  </div>
</template>

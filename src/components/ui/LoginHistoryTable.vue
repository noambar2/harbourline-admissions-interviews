<!-- Account history table. -->
<script setup>
import { loginResultMeta } from '../../data/mock.js';
import StatusChip from './StatusChip.vue';
defineProps({ rows: { type: Array, required: true }, full: Boolean });
</script>

<template>
  <table class="table login-table">
    <thead><tr><th>Description</th><th class="login-col-source">Source</th><th v-if="full">By</th><th>Date and time</th><th>Result</th></tr></thead>
    <tbody>
      <tr v-for="(r, k) in rows" :key="k">
        <td><strong>{{ r.text }}</strong></td>
        <td class="muted login-col-source">{{ r.source }}</td>
        <td v-if="full" class="muted">{{ r.by || (r.kind === 'system' ? 'System update' : 'Applicant') }}</td>
        <td class="muted"><span class="ltr">{{ r.date }}</span> <span class="ltr">{{ r.time }}</span></td>
        <td><StatusChip :label="loginResultMeta[r.kind].label" :tone="loginResultMeta[r.kind].chip" /></td>
      </tr>
    </tbody>
  </table>
</template>

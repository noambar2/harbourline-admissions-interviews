<!-- Table of flags on an applicant file. -->
<script setup>
import { ref, computed } from 'vue';
import { flagStatusMeta } from '../../data/mock.js';
import Icon from './Icon.vue';
import StatusChip from './StatusChip.vue';

const props = defineProps({
  rows: { type: Array, required: true },
  more: { type: Number, default: 0 },
  sortable: Boolean,
});
defineEmits(['more']);

const cols = [
  { key: 'name', label: 'Flag' },
  { key: 'date', label: 'Date' },
  { key: 'status', label: 'Status' },
];
const statusOrder = ['doing', 'approved', 'rejected'];
const sortKey = ref('date');
const sortDir = ref('desc');

const asNumber = (d) => d.split('/').reverse().join('');

function compare(a, b) {
  const dir = sortDir.value === 'asc' ? 1 : -1;
  if (sortKey.value === 'name') return a.name.localeCompare(b.name, 'en') * dir;
  if (sortKey.value === 'status') {
    const ai = statusOrder.indexOf(a.status);
    const bi = statusOrder.indexOf(b.status);
    return (ai - bi) * dir;
  }
  return asNumber(a.date).localeCompare(asNumber(b.date)) * dir;
}

const view = computed(() => (props.sortable ? [...props.rows].sort(compare) : props.rows));

function sortBy(key) {
  if (sortKey.value === key) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
  else { sortKey.value = key; sortDir.value = 'asc'; }
}
</script>

<template>
  <div class="table-wrap">
    <div v-if="!view.length" class="empty">No flags recorded for this applicant.</div>
    <table v-else class="table">
      <thead>
        <tr>
          <th v-for="c in cols" :key="c.key" :aria-sort="sortable && sortKey === c.key
                ? (sortDir === 'asc' ? 'ascending' : 'descending') : null">
            <button v-if="sortable" class="th-sort" :class="{ 'is-on': sortKey === c.key }" @click="sortBy(c.key)">
              {{ c.label }}
              <Icon name="chevronDown" :size="12"
                    :class="['th-sort__arrow', { 'is-up': sortKey === c.key && sortDir === 'asc' }]" />
            </button>
            <template v-else>{{ c.label }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(i, k) in view" :key="k">
          <td>
            <strong class="ind-name">{{ i.name }}<span v-if="i.flag" class="warn-mark" role="img"
                    aria-label="Notable flag" title="Notable flag"><Icon name="danger" :size="14" /></span></strong>
          </td>
          <td><span class="ltr">{{ i.date }}</span></td>
          <td><StatusChip :label="flagStatusMeta[i.status].label" :tone="flagStatusMeta[i.status].chip" /></td>
        </tr>
      </tbody>
    </table>
    <button v-if="more > 0" class="table__more" @click="$emit('more')">
      +{{ more }} more flags<Icon name="chevron" :size="14" />
    </button>
  </div>
</template>

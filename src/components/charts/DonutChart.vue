<!-- Donut chart (ECharts) for the interviewer status breakdown. -->
<script setup>
import { ref, computed } from 'vue';
import { VChart } from './echarts.js';
import { useChartTheme } from './useChartTheme.js';

const props = defineProps({
  // [{ key, n, chip }]
  items: { type: Array, required: true },
  label: { type: String, default: '' },
});
const emit = defineEmits(['pick']);

const root = ref(null);
const theme = useChartTheme(root);

const option = computed(() => {
  if (!theme.version.value) return null;
  const parts = props.items.filter((i) => i.n > 0);
  const data = parts.length
    ? parts.map((i) => ({ value: i.n, key: i.key, itemStyle: { color: theme.tone(i.chip) } }))
    : [{ value: 1, itemStyle: { color: theme.color('--bg-page') }, cursor: 'default' }];
  return {
    animationDuration: 240,
    series: [{
      type: 'pie', radius: ['64%', '94%'], startAngle: 90,
      padAngle: parts.length > 1 ? 3 : 0, itemStyle: { borderRadius: 2 },
      label: { show: false }, labelLine: { show: false }, emphasis: { scale: false },
      data,
    }],
  };
});
const onClick = (p) => { if (p.data?.key) emit('pick', p.data.key); };
</script>

<template>
  <div ref="root" class="chart-donut" role="img" :aria-label="label">
    <VChart v-if="option" class="chart-donut__chart" :option="option" autoresize @click="onClick" />
    <span class="chart-donut__center"><slot /></span>
  </div>
</template>

<!-- Gauge chart (ECharts) for daily quota use. -->
<script setup>
import { ref, computed } from 'vue';
import { VChart } from './echarts.js';
import { useChartTheme } from './useChartTheme.js';

const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 0 },
  full: Boolean,
  label: { type: String, default: '' },
});

const root = ref(null);
const theme = useChartTheme(root);

const option = computed(() => {
  if (!theme.version.value) return null;
  const stroke = Math.max(5, Math.round(theme.width() * 0.1));
  return {
    animationDuration: 240,
    series: [{
      type: 'gauge', silent: true,
      startAngle: 180, endAngle: 0, clockwise: true,
      min: 0, max: props.max || 1,
      center: ['50%', '89%'], radius: '170%',
      progress: {
        show: true, width: stroke, roundCap: true,
        itemStyle: { color: theme.color(props.full ? '--status-error-icon' : '--accent') },
      },
      axisLine: { roundCap: true, lineStyle: { width: stroke, color: [[1, theme.color('--bg-sunken')]] } },
      pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false },
      axisLabel: { show: false }, anchor: { show: false }, title: { show: false }, detail: { show: false },
      data: [{ value: Math.min(props.value, props.max || 1) }],
    }],
  };
});
</script>

<template>
  <div ref="root" class="gauge" role="img" :aria-label="label">
    <VChart v-if="option" class="gauge__chart" :option="option" autoresize />
    <span class="gauge__value ltr">{{ value }}<span class="gauge__of">/{{ max }}</span></span>
  </div>
</template>

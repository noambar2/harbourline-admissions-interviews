<!-- Bar chart (ECharts) used by the team lead KPI cards. -->
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { VChart } from './echarts.js';
import { useChartTheme } from './useChartTheme.js';

const props = defineProps({
  items: { type: Array, required: true },
  selected: { type: String, default: '' },
  horizontal: Boolean,
  label: { type: String, default: '' },
});
const emit = defineEmits(['pick']);

const MIN_SHARE = 0.07;
const DIM = 0.4;

const root = ref(null);
const chart = ref(null);
const theme = useChartTheme(root);
const boxW = ref(0);
let ro = null;
onMounted(() => {
  boxW.value = root.value.clientWidth;
  ro = new ResizeObserver(() => { boxW.value = root.value?.clientWidth ?? 0; });
  ro.observe(root.value);
});
onUnmounted(() => ro?.disconnect());

const option = computed(() => {
  if (!theme.version.value) return null;
  const max = Math.max(1, ...props.items.map((i) => i.n));
  const numPx = theme.px('--fs-body');
  const namePx = theme.px('--fs-field-label');
  const text = theme.color('--text-default');
  const subtle = theme.color('--text-subtle');
  const fontFamily = theme.font();
  const dimmed = (i) => props.selected && props.selected !== i.key;
  const faded = (i) => (dimmed(i) || (i.quiet && props.selected !== i.key) ? DIM : 1);

  const category = {
    type: 'category', inverse: true, data: props.items.map((i) => i.label),
    axisTick: { show: false },
    axisLine: { show: false },
    axisLabel: {
      interval: 0, fontFamily, fontSize: namePx, margin: 6,
      color: (v, idx) => (props.items[idx]?.key === props.selected ? text : subtle),
    },
  };
  const value = { type: 'value', show: false, min: 0, max };
  const series = {
    type: 'bar', cursor: 'pointer', emphasis: { disabled: true },
    barWidth: '34%', barMaxWidth: 36,
    label: {
      show: true, position: 'top', distance: 4,
      fontFamily, fontSize: numPx, fontWeight: 700, color: text,
      formatter: (p) => p.data.n,
    },
    data: props.items.map((i) => ({
      value: i.n ? Math.max(i.n, max * MIN_SHARE) : 0, n: i.n,
      itemStyle: { color: theme.tone(i.chip), borderRadius: [8, 8, 0, 0], opacity: faded(i) },
      label: { opacity: faded(i) },
    })),
  };

  if (props.horizontal) {
    const widest = (list, px) => Math.max(0, ...list.map((t) => String(t).length)) * px * 0.6;
    const nameW = widest(props.items.map((i) => i.label), namePx) + 10;
    const numW = widest(props.items.map((i) => i.n), numPx) + 10;
    const names = {
      ...category, position: 'left', axisLine: { show: false },
      axisLabel: { ...category.axisLabel, align: 'left', margin: nameW },
    };
    const numbers = {
      ...names, position: 'right', data: props.items.map((i) => i.n),
      axisLabel: {
        interval: 0, fontFamily, fontSize: numPx, fontWeight: 700, margin: 10,
        color: (v, idx) => (dimmed(props.items[idx] || {}) ? subtle : text),
      },
    };
    return {
      animationDuration: 240,
      grid: { top: 0, bottom: 0, left: nameW, right: numW },
      yAxis: [names, numbers],
      xAxis: value,
      series: [{
        ...series, barWidth: 10, label: { show: false },
        barMaxWidth: null, showBackground: true, backgroundStyle: { color: theme.color('--bg-sunken'), borderRadius: 5 },
        data: series.data.map((d) => ({ ...d, itemStyle: { ...d.itemStyle, borderRadius: 5 } })),
      }],
    };
  }
  const line = theme.color('--border-default');
  const width = 30;
  const radius = [8, 8, 0, 0];
  const band = width + namePx * 5;
  const side = Math.max(2, (boxW.value - band * props.items.length) / 2);
  return {
    animationDuration: 240,
    grid: { left: side, right: side, top: numPx * 1.9, bottom: namePx * 1.9 },
    xAxis: { ...category, axisLine: { show: true, lineStyle: { color: line } } },
    yAxis: value,
    series: [{
      ...series, barWidth: width, barMaxWidth: null,
      data: series.data.map((d) => ({
        ...d, itemStyle: { ...d.itemStyle, borderRadius: radius },
      })),
    }],
  };
});

function onZrClick(e) {
  const at = chart.value?.convertFromPixel({ gridIndex: 0 }, [e.offsetX, e.offsetY]);
  if (!at) return;
  const idx = Math.round(props.horizontal ? at[1] : at[0]);
  const item = props.items[Math.min(props.items.length - 1, Math.max(0, idx))];
  if (item) emit('pick', item.key);
}
</script>

<template>
  <div ref="root" class="chart-bars" :class="{ 'chart-bars--rows': horizontal }"
       :style="{ '--rows': items.length }" role="img" :aria-label="label">
    <VChart v-if="option" ref="chart" class="chart-bars__chart" :option="option" autoresize @zr:click="onZrClick" />
  </div>
</template>

// Lazy loader for the ECharts chunk.
import { defineAsyncComponent } from 'vue';

export const VChart = defineAsyncComponent(() => import('./echarts-lib.js'));

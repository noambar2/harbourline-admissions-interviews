// Registers only the ECharts parts in use; loaded as its own chunk.
import { use } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { PieChart, BarChart, GaugeChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import VueECharts from 'vue-echarts';

use([SVGRenderer, PieChart, BarChart, GaugeChart, GridComponent].filter(Boolean));

export default VueECharts;

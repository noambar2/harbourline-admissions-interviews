import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(() => ({
  // Served from GitHub Pages under the repository name.
  base: '/harbourline-admissions-interviews/',
  plugins: [vue()],
  // ECharts is loaded as a separate, dynamically imported chunk of about 520KB
  // even with only the chart types in use registered. The limit sits just above
  // it, so the warning only shows if the main or the charts chunk grows.
  build: { chunkSizeWarningLimit: 600 },
  server: { host: true }, // reachable from a tablet on the same network
}));

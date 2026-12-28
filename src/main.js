// Entry point: design tokens, demo display override, app styles.
import { createApp } from 'vue';
import './styles/tokens.css';
import './styles/demo-override.css';
import './styles/app.css';
import App from './App.vue';

createApp(App).mount('#app');

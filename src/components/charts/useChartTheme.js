// Reads chart colours from the design tokens.
import { ref, onMounted, watch } from 'vue';
import { usePlatform } from '../../composables/usePlatform.js';

export function useChartTheme(root) {
  const { platform } = usePlatform();
  const version = ref(0);
  onMounted(() => { version.value = 1; });
  watch(platform, () => { requestAnimationFrame(() => { version.value += 1; }); });

  const el = () => root.value || document.documentElement;
  const probe = (apply, read) => {
    const s = document.createElement('span');
    apply(s);
    el().appendChild(s);
    const out = read(getComputedStyle(s));
    s.remove();
    return out;
  };

  return {
    version,
    color: (name) => getComputedStyle(el()).getPropertyValue(name).trim(),
    tone: (chip) => probe(
      (s) => { s.className = `stage-tone kpi--${chip}`; },
      (cs) => cs.getPropertyValue('--tone-mark').trim(),
    ),
    px: (name) => probe(
      (s) => { s.style.fontSize = `var(${name})`; },
      (cs) => parseFloat(cs.fontSize),
    ),
    font: () => getComputedStyle(el()).fontFamily,
    width: () => el().clientWidth,
  };
}

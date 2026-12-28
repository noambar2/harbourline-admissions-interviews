// Adds a shadow to sticky bars while the page is scrolled.
import { onMounted, onUnmounted } from 'vue';

const WRAP = '.table-wrap';

export function useScrollShadow() {
  let frame = 0;
  let ro;
  let mo;

  function mark() {
    document.querySelectorAll(WRAP).forEach((el) => {
      el.classList.toggle('is-scroll-x', el.scrollWidth > el.clientWidth + 1);
    });
  }
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; mark(); });
  }

  onMounted(() => {
    schedule();
    window.addEventListener('resize', schedule);
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(schedule);
      ro.observe(document.body);
    }
    if (typeof MutationObserver !== 'undefined') {
      mo = new MutationObserver(schedule);
      mo.observe(document.body, { childList: true, subtree: true });
    }
  });

  onUnmounted(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', schedule);
    ro?.disconnect();
    mo?.disconnect();
  });
}

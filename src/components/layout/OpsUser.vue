<!-- User area: mock switches, work status menu and notifications. -->
<script setup>
import { ref, computed, inject, onMounted, onUnmounted } from 'vue';
import { workStatuses } from '../../data/mock.js';
import { useUser, setWorkStatus, markAllRead } from '../../composables/useUser.js';
import Icon from '../ui/Icon.vue';
import PlatformSwitch from '../ui/PlatformSwitch.vue';
import { usePlatform } from '../../composables/usePlatform.js';
import { useRole } from '../../composables/useRole.js';

const { fullName, roleLabel, status, inbox, unread } = useUser();
const { detected, forced } = usePlatform();
const { isLead } = useRole();
const viewLabel = computed(() => {
  if (forced.value === 'tablet') return 'Tablet';
  if (forced.value === 'desktop') return 'Desktop';
  return `Auto (${detected.value === 'tablet' ? 'Tablet' : 'Desktop'})`;
});
const settingsHint = computed(() => `${viewLabel.value} · ${isLead.value ? 'Team lead' : 'Interviewer'}`);
const openMenu = ref(null);   // 'bell' | 'status' | 'settings' | null
const openInquiry = inject('openInquiry', null);
function goInquiry(id) {
  openMenu.value = null;
  openInquiry?.(id);
}

function toggle(which) {
  openMenu.value = openMenu.value === which ? null : which;
  if (which === 'bell' && openMenu.value === 'bell') markAllRead();
}
function pick(value) {
  setWorkStatus(value);
  openMenu.value = null;
}
function onDocClick(e) {
  if (!e.target.closest('.navuser__host')) openMenu.value = null;
}
onMounted(() => document.addEventListener('click', onDocClick));
onUnmounted(() => document.removeEventListener('click', onDocClick));
</script>

<template>
  <div class="navuser">
    <span class="navuser__hint">{{ settingsHint }}</span>
    <div class="navuser__host navuser__host--settings">
      <button class="navuser__btn" :aria-expanded="openMenu === 'settings'" aria-label="Settings" @click="toggle('settings')">
        <Icon name="settings" :size="20" />
      </button>
      <div v-if="openMenu === 'settings'" class="navuser__menu" role="menu">
        <PlatformSwitch />
      </div>
    </div>
    <div class="navuser__host">
      <button class="navuser__status" :aria-expanded="openMenu === 'status'" @click="toggle('status')">
        <span class="flag" :class="`flag--tone-${status.tone}`"></span>
        {{ status.label }}
        <Icon name="chevronDown" :size="14" />
      </button>
      <div v-if="openMenu === 'status'" class="navuser__menu" role="menu">
        <button v-for="s in workStatuses" :key="s.value" class="ops__menu-item"
                :class="{ 'is-on': s.value === status.value }" role="menuitem" @click="pick(s.value)">
          <span class="flag" :class="`flag--tone-${s.tone}`"></span>{{ s.label }}
        </button>
        <p class="ops__menu-note">Statuses such as "In interview" or "In summary" follow the task stage and are not chosen here.</p>
      </div>
    </div>
    <div class="navuser__host">
      <button class="navuser__btn" :aria-expanded="openMenu === 'bell'" aria-label="Updates" @click="toggle('bell')">
        <Icon name="bell" :size="20" />
        <span v-if="unread" class="navuser__dot">{{ unread }}</span>
      </button>
      <div v-if="openMenu === 'bell'" class="navuser__menu navuser__menu--wide" role="menu">
        <div class="navuser__menu-head"><strong>Updates</strong></div>
        <template v-for="n in inbox" :key="n.id">
          <button v-if="n.inquiryId" class="ops__note ops__note--inquiry" role="menuitem" @click="goInquiry(n.inquiryId)">
            <span class="ops__note-head">
              <Icon name="danger" :size="16" />
              <strong>{{ n.title }}</strong>
              <span class="ops__note-go">Handle ›</span>
            </span>
            <span class="ops__note-body">{{ n.body }}</span>
            <small>{{ n.at }}</small>
          </button>
          <div v-else class="ops__note" :class="{ 'is-unread': n.unread }">
            <strong>{{ n.title }}</strong>
            <span class="muted">{{ n.body }}</span>
            <small class="muted">{{ n.at }}</small>
          </div>
        </template>
        <div v-if="!inbox.length" class="empty">No new updates.</div>
      </div>
    </div>
    <div class="navuser__me">
      <span class="navuser__who">
        <strong>{{ fullName }}</strong>
        <small>{{ roleLabel }}</small>
      </span>
    </div>
  </div>
</template>

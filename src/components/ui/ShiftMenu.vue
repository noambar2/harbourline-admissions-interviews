<!-- Shift picker for a cell of the team board. -->
<script setup>
import { shiftTypes } from '../../data/mock.js';
import { MAX_TASKS, workTypes, dayTypes, canPick, toggleTask } from '../../composables/usePlan.js';
import Icon from './Icon.vue';

const props = defineProps({
  cell: { type: Array, required: true },
  up: { type: Boolean, default: false },
  end: { type: Boolean, default: false },
});
const emit = defineEmits(['close']);

function pick(type) {
  const adding = !props.cell.includes(type);
  toggleTask(props.cell, type);
  if (adding && shiftTypes[type].fullDay) emit('close');
}
function clear() { props.cell.splice(0, props.cell.length); emit('close'); }
</script>

<template>
  <div class="shift-menu" :class="{ 'shift-menu--up': up, 'shift-menu--end': end }" role="menu">
    <button v-if="cell.length" class="ops__menu-item shift-menu__clear" role="menuitem" @click="clear">
      <Icon name="close" :size="14" />Clear assignment
    </button>
    <template v-for="(group, g) in [workTypes, dayTypes]" :key="g">
      <span v-if="g" class="shift-menu__sep" role="separator"></span>
      <button v-for="k in group" :key="k" class="ops__menu-item" :class="{ 'is-on': cell.includes(k) }"
              role="menuitemcheckbox" :aria-checked="cell.includes(k)" :disabled="!canPick(cell, k)"
              @click="pick(k)">
        <span class="shift-dot" :class="`shift--${k}`"></span>{{ shiftTypes[k].label }}
        <Icon v-if="cell.includes(k)" class="shift-menu__check" name="check" :size="16" />
      </button>
    </template>
    <p class="shift-menu__note">Up to {{ MAX_TASKS }} tasks a day</p>
  </div>
</template>

// State of the on-screen keyboard.
import { ref } from 'vue';

const open = ref(false);

export function showKeyboard() { open.value = true; }
export function hideKeyboard() { open.value = false; }
export function useKeyboard() { return { open }; }

export const TYPING_FIELDS = 'input:not([type=checkbox]):not([type=radio]), textarea';

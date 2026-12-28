// Favourite applicant profiles.
import { ref } from 'vue';

const ids = ref(['221604973', '052743186', '329450871']);

export function useFavorites() {
  const isFavorite = (id) => ids.value.includes(id);
  function toggle(id) {
    ids.value = isFavorite(id) ? ids.value.filter((x) => x !== id) : [id, ...ids.value];
  }
  return { favoriteIds: ids, isFavorite, toggle };
}

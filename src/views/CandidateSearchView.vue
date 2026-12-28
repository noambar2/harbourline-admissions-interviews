<!-- Applicant search: results, recently viewed and favourites. -->
<script setup>
import { ref, computed } from 'vue';
import { employees, personFacts } from '../data/mock.js';
import { maybe } from '../composables/useMockData.js';
import { useFavorites } from '../composables/useFavorites.js';
import Icon from '../components/ui/Icon.vue';
import PersonIcon from '../components/ui/PersonIcon.vue';
import StatusChip from '../components/ui/StatusChip.vue';

const props = defineProps({ recentIds: { type: Array, default: () => [] } });
defineEmits(['open']);

const query = ref('');
const { favoriteIds, isFavorite, toggle } = useFavorites();
const byId = (id) => employees.find((e) => e.id === id);

const FACTS = ['Status', 'Status reason', 'Entry pathway'].map((l) => personFacts.find((f) => f.label === l));

const results = computed(() => {
  const q = query.value.trim();
  if (!q) return [];
  return employees.filter((e) => e.name.includes(q) || e.id.includes(q));
});
const recent = computed(() => maybe(props.recentIds.map(byId).filter(Boolean)).slice(0, 6));
const favorites = computed(() => maybe(favoriteIds.value.map(byId).filter(Boolean)));
const groups = computed(() => [
  { key: 'recent', title: 'Recently viewed', icon: 'clock', list: recent.value,
    empty: 'No profiles viewed yet. Profiles you open will appear here.' },
  { key: 'fav', title: 'Favourites', icon: 'star', list: favorites.value,
    empty: 'No favourites yet. Star an applicant to find them here.' },
]);
const starLabel = (e) => (isFavorite(e.id) ? `Remove ${e.name} from favourites` : `Add ${e.name} to favourites`);
</script>

<template>
  <section class="banner cand-hero">
    <div class="cand-hero__body">
      <div class="cand-hero__title">
        <span class="cand-hero__mark"><Icon name="candidate-search" :size="28" /></span>
        <div>
          <h1 class="banner__name">Applicant profile</h1>
          <p class="cand-hero__sub">Find and view an applicant profile</p>
        </div>
      </div>
      <label class="search cand-search">
        <Icon name="search" />
        <input v-model="query" type="search" placeholder="Search by name or applicant ID"
               aria-label="Search applicants by name or applicant ID" />
        <button v-if="query" class="search__clear" aria-label="Clear"
                @click.prevent="query = ''"><Icon name="close" :size="18" /></button>
      </label>
    </div>
  </section>

  <div class="page cand">
    <section v-if="query.trim()" class="card">
      <h2 class="card__title">Search results <span class="muted">({{ results.length }})</span></h2>
      <div v-if="!results.length" class="empty">No applicants found. Check the name or the applicant ID.</div>
      <ul v-else class="list">
        <li v-for="e in results" :key="e.id" class="cand-row">
          <button class="cand-row__open" :aria-label="`Open profile of ${e.name}`" @click="$emit('open', e)">
            <span class="cand-who">
              <PersonIcon :gender="e.gender" :size="22" plain />
              <span class="cand-who__text"><strong>{{ e.name }}</strong>
                <span class="muted">ID <span class="ltr">{{ e.id }}</span></span></span>
            </span>
            <span v-for="f in FACTS" :key="f.label" class="cand-fact">
              <span class="cand-fact__label">{{ f.label }}</span>
              <span><strong>{{ f.value }}</strong> <span v-if="f.code" class="ltr muted">{{ f.code }}</span></span>
            </span>
            <span class="cand-fact cand-fact--chip">
              <span class="cand-fact__label">Admission interview</span>
              <StatusChip :status="e.status" />
            </span>
          </button>
          <button class="ui-btn ui-icon-btn cand-star" :class="{ 'is-on': isFavorite(e.id) }"
                  :aria-pressed="isFavorite(e.id)" :aria-label="starLabel(e)" :title="starLabel(e)"
                  @click="toggle(e.id)"><Icon :name="isFavorite(e.id) ? 'star' : 'starOff'" :size="18" /></button>
          <Icon class="cand-row__go" name="chevron" :size="18" />
        </li>
      </ul>
    </section>

    <template v-else>
      <section v-for="g in groups" :key="g.key" class="cand-group">
        <h2 class="section-title"><Icon :name="g.icon" :size="18" />{{ g.title }}
          <span v-if="g.list.length" class="muted">({{ g.list.length }})</span></h2>
        <div v-if="!g.list.length" class="empty">{{ g.empty }}</div>
        <ul v-else class="cand-cards">
          <li v-for="e in g.list" :key="e.id" class="card cand-card">
            <div class="cand-card__head">
              <button class="cand-card__open cand-who" :aria-label="`Open profile of ${e.name}`" @click="$emit('open', e)">
                <PersonIcon :gender="e.gender" :size="22" plain />
                <span class="cand-who__text"><strong>{{ e.name }}</strong>
                  <span class="muted">ID <span class="ltr">{{ e.id }}</span></span></span>
              </button>
              <button class="ui-btn ui-icon-btn cand-star" :class="{ 'is-on': isFavorite(e.id) }"
                      :aria-pressed="isFavorite(e.id)" :aria-label="starLabel(e)" :title="starLabel(e)"
                      @click="toggle(e.id)"><Icon :name="isFavorite(e.id) ? 'star' : 'starOff'" :size="18" /></button>
            </div>
            <dl class="cand-card__facts">
              <div v-for="f in FACTS" :key="f.label" class="cand-fact">
                <dt class="cand-fact__label">{{ f.label }}</dt>
                <dd><strong>{{ f.value }}</strong> <span v-if="f.code" class="ltr muted">{{ f.code }}</span></dd>
              </div>
              <Icon class="cand-row__go" name="chevron" :size="18" />
            </dl>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

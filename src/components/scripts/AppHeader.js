import { ref, computed } from 'vue';
import { useDiaryStore } from '../../store/diary';

export function useHeader(emit) {
  const diaryStore = useDiaryStore();
  const viewMode = computed(() => diaryStore.viewMode);
  const isSearchExpanded = ref(false);

  const toggleViewMode = () => {
    diaryStore.toggleViewMode();
  };

  const handleScrollToToday = () => {
    emit('scroll-to-today');
  };

  const openSettings = () => {
    emit('open-settings');
  };

  const expandSearch = () => {
    isSearchExpanded.value = true;
  };

  const collapseSearch = () => {
    setTimeout(() => {
      isSearchExpanded.value = false;
    }, 200);
  };

  return {
    viewMode,
    isSearchExpanded,
    toggleViewMode,
    handleScrollToToday,
    openSettings,
    expandSearch,
    collapseSearch
  };
}

<template>
  <header class="app-header">
    <!-- 左侧：应用名 -->
    <div class="header-left">
      <span class="app-name">Lyric(逝流)</span>
    </div>

    <!-- 中间：搜索框 -->
    <div class="header-center">
      <form class="search-form" :class="{ 'focused': isExpanded, 'clearing': isClearing }" @submit.prevent
        @click="handleFormClick" ref="searchFormRef">
        <select class="search-mode-select" :class="{ 'show': isExpanded }" v-model="searchMode"
          @change="handleModeChange" ref="searchModeSelectRef">
          <option value="diary">日记</option>
          <option value="theme">主题</option>
          <option value="emotion">情绪</option>
          <option value="person">人物</option>
          <option value="location">地点</option>
          <option value="event">事件</option>
        </select>
        <input type="text" class="search-input" v-model="searchKeyword" @input="handleSearchInput"
          @focus="handleInputFocus" ref="searchInputRef" />
        <span class="search-label" :class="{ 'hiding': isExpanded || isClearing }">搜索</span>
        <button type="button" class="search-icon-btn" :class="{ 'show': isExpanded }">
          <font-awesome-icon :icon="['fas', 'search']" />
        </button>
      </form>
    </div>

    <!-- 右侧：按钮组 -->
    <div class="header-right">
      <button class="header-btn" @click="handleScrollToToday">
        <font-awesome-icon :icon="['fas', 'sun']" />
        <span>今天</span>
      </button>
      <button class="header-btn" @click="toggleViewMode">
        <font-awesome-icon :icon="['fas', viewMode === 'timeline' ? 'list' : 'calendar-alt']" />
      </button>
      <button class="header-btn" @click="openSettings">
        <font-awesome-icon :icon="['fas', 'cog']" />
      </button>
    </div>

    <!-- 搜索结果 - 顶层覆盖 -->
    <div v-if="showResults" class="search-overlay" @click.self="closeResults">
      <div class="search-panel">
        <div class="panel-header">
          <span class="panel-title">{{ getSearchModeTitle() }}</span>
          <span class="panel-count">{{ searchKeyword ? `"${searchKeyword}"` : '' }} {{ searchResults.length > 0 ? `找到
            ${searchResults.length} 条结果` : '' }}</span>
          <button class="panel-close-btn" @click="closeResults">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
        <div class="panel-body">
          <div v-if="isSearching" class="search-loading">
            <span class="loading-spinner"></span>
            <span>正在搜索...</span>
          </div>
          <div v-else-if="searchResults.length > 0" class="results-list">
            <div v-for="(item, index) in searchResults" :key="item.id || index" class="result-card"
              @click="handleResultClick(item)">
              <div class="card-left">
                <i :class="getWeatherIconClass(item)"></i>
              </div>
              <div class="card-main">
                <div class="card-title">{{ item.title || '无标题' }}</div>
                <div class="card-preview">{{ getPreview(item) }}</div>
              </div>
              <div class="card-right">
                <span class="card-date">{{ formatDate(item.diaryDate) }}</span>
                <span class="card-words">{{ item.wordCount || 0 }}字</span>
              </div>
            </div>
          </div>
          <div v-else-if="searchKeyword.trim()" class="empty-results">
            <font-awesome-icon :icon="['fas', 'search']" class="empty-icon" />
            <div class="empty-text">未找到{{ getEmptyText() }}</div>
            <div class="empty-hint">{{ getEmptyHintText() }}</div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import { useDiaryStore } from '../store/diary';
import { diaryApi } from '../api/diary';

const emit = defineEmits(['open-settings', 'scroll-to-today', 'view-diary']);

const diaryStore = useDiaryStore();
const viewMode = computed(() => diaryStore.viewMode);

const searchKeyword = ref('');
const searchMode = ref('diary');
const searchResults = ref([]);
const isSearching = ref(false);
const showResults = ref(false);
const isExpanded = ref(false);
const isClearing = ref(false);
const searchInputRef = ref(null);
const searchModeSelectRef = ref(null);
const searchFormRef = ref(null);
let debounceTimer = null;

const toggleViewMode = () => {
  diaryStore.toggleViewMode();
};

const handleScrollToToday = () => {
  emit('scroll-to-today');
};

const openSettings = () => {
  emit('open-settings');
};

const handleClear = () => {
  showResults.value = false;
  searchResults.value = [];
};

const handleInputFocus = () => {
  isExpanded.value = true;
};

const handleFormClick = () => {
  if (!isExpanded.value) {
    isExpanded.value = true;
    setTimeout(() => {
      searchInputRef.value?.focus();
    }, 0);
  }
};

const closeResults = () => {
  showResults.value = false;
};

const handleModeChange = () => {
  setTimeout(() => {
    searchInputRef.value?.focus();
    if (searchKeyword.value.trim()) {
      handleSearchInput();
    }
  }, 50);
};

const handleSearchInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  const keyword = searchKeyword.value.trim();
  if (!keyword) {
    showResults.value = false;
    searchResults.value = [];
    return;
  }
  showResults.value = true;
  debounceTimer = setTimeout(async () => {
    try {
      isSearching.value = true;
      let response;
      switch (searchMode.value) {
        case 'diary':
          response = await diaryApi.search(keyword);
          break;
        case 'theme':
        case 'emotion':
          response = await diaryApi.searchByBaseTag(keyword);
          break;
        case 'person':
          response = await diaryApi.searchByPerson(keyword);
          break;
        case 'location':
          response = await diaryApi.searchByLocation(keyword);
          break;
        case 'event':
          response = await diaryApi.searchByEvent(keyword);
          break;
        default:
          response = await diaryApi.search(keyword);
      }
      searchResults.value = response.data?.data || [];
      for (const diary of searchResults.value) {
        try {
          const weatherRes = await axios.get(`/weather/queryByDiaryId?diaryId=${diary.id}`);
          if (weatherRes.data?.data?.length > 0) {
            diary.weatherIcon = weatherRes.data.data[0].weatherIcon;
          }
        } catch (e) {
          console.error('获取天气失败:', e);
        }
      }
    } catch (err) {
      console.error('搜索失败:', err);
      searchResults.value = [];
    } finally {
      isSearching.value = false;
    }
  }, 300);
};

const handleResultClick = (item) => {
  emit('view-diary', item);
  searchKeyword.value = '';
  closeResults();
};

const getPreview = (item) => {
  if (!item) return '';
  if (item.summary) return item.summary.length > 100 ? item.summary.slice(0, 100) + '...' : item.summary;
  if (!item.content) return '';
  let text = item.content.replace(/[#*_`\[\]!]/g, '');
  text = text.replace(/!\[.*?\]\(.*?\)/g, '[图片]');
  text = text.replace(/\[.*?\]\(.*?\)/g, '');
  text = text.replace(/https?:\/\/[^\s]+/g, '');
  text = text.replace(/\s+/g, ' ').trim();
  return text.length > 80 ? text.slice(0, 80) + '...' : text;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

const getWeatherIconClass = (diary) => {
  if (!diary.weatherIcon) return 'qi-100';
  return `qi-${diary.weatherIcon}`;
};

const getSearchModeTitle = () => {
  const modeMap = { diary: '日记搜索', theme: '主题搜索', emotion: '情绪搜索', person: '人物搜索', location: '地点搜索', event: '事件搜索' };
  return modeMap[searchMode.value] || '搜索结果';
};

const getTagIcon = (mode) => {
  const iconMap = { theme: ['fas', 'tag'], emotion: ['fas', 'heart'], person: ['fas', 'user'], location: ['fas', 'map-marker-alt'], event: ['fas', 'calendar-check'] };
  return iconMap[mode] || ['fas', 'tag'];
};

const getEmptyText = () => {
  const textMap = { diary: '相关日记', theme: '相关主题', emotion: '相关情绪', person: '相关人物', location: '相关地点', event: '相关事件' };
  return textMap[searchMode.value] || '结果';
};

const getEmptyHintText = () => {
  const hintMap = { diary: '试试其他关键词', theme: '试试其他主题词', emotion: '试试其他情绪词', person: '试试其他人名', location: '试试其他地点', event: '试试其他事件' };
  return hintMap[searchMode.value] || '试试其他关键词';
};

const handleClickOutside = (event) => {
  if (searchFormRef.value && !searchFormRef.value.contains(event.target) && !showResults.value) {
    if (searchKeyword.value.trim()) {
      isClearing.value = true;
      setTimeout(() => {
        searchKeyword.value = '';
        isClearing.value = false;
        isExpanded.value = false;
        searchResults.value = [];
      }, 200);
    } else {
      isExpanded.value = false;
    }
  } else if (showResults.value && !event.target.closest('.search-overlay')) {
    showResults.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.app-header {
  height: 64px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  width: 100%;
  z-index: 100;
  position: relative;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-name {
  font-size: 18px;
  font-weight: 700;
  color: #2A9D8F;
}

.header-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.search-form {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 42px;
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.search-form.focused {
  width: 500px;
  justify-content: flex-start;
}

.search-input {
  width: 100%;
  height: 100%;
  padding: 0 14px;
  border: none;
  border-radius: 22px;
  background: rgba(0, 0, 0, 0.06);
  font-size: 14px;
  outline: none;
  text-align: center;
  transition: all 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  position: absolute;
  z-index: 1;
}

.search-form.clearing .search-input {
  animation: textFadeOut 0.2s ease-out forwards;
}

@keyframes textFadeOut {
  0% {
    opacity: 1;
    transform: translateX(0);
  }

  50% {
    opacity: 0.5;
    transform: translateX(10px);
  }

  100% {
    opacity: 0;
    transform: translateX(20px);
  }
}

.search-input::placeholder {
  opacity: 0;
}

.search-form.focused .search-input {
  padding: 10px 40px 10px 16px;
  background: rgba(0, 0, 0, 0.09);
  box-shadow: 0 0 0 2px rgba(42, 157, 143, 0.25);
  text-align: left;
  position: relative;
}

.search-mode-select {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%) scale(0.8);
  border: none;
  border-radius: 8px;
  background: rgba(42, 157, 143, 0.1);
  color: #2A9D8F;
  font-size: 13px;
  font-weight: 600;
  padding: 4px 8px;
  outline: none;
  cursor: pointer;
  z-index: 3;
  transition: all 0.3s ease;
  opacity: 0;
  pointer-events: none;
}

.search-mode-select.show {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(-50%) scale(1);
}

.search-mode-select:hover {
  background: rgba(42, 157, 143, 0.15);
}

.search-form.focused .search-input {
  padding-left: 80px;
}

.search-form.focused .search-input::placeholder {
  opacity: 1;
}

.search-label {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%) scale(1);
  font-size: 14px;
  color: #999;
  pointer-events: none;
  z-index: 2;
  transition: all 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  white-space: nowrap;
}

.search-label.hiding {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.6) translateY(-10px);
}

.search-icon-btn {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%) scale(0) rotate(-90deg);
  border: none;
  background: transparent;
  color: #999;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  opacity: 0;
}

.search-icon-btn.show {
  opacity: 1;
  transform: translateY(-50%) scale(1) rotate(0deg);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.header-btn:hover {
  background: rgba(42, 157, 143, 0.1);
  color: #2A9D8F;
}

/* ====== 搜索结果顶层覆盖 ====== */
.search-overlay {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(4px);
  z-index: 999;
  animation: fadeIn 0.15s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.search-panel {
  max-width: 800px;
  margin: 20px auto;
  background: white;
  border-radius: 16px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.18);
  overflow: hidden;
  animation: panelSlideIn 0.25s ease-out;
}

@keyframes panelSlideIn {
  from {
    opacity: 0;
    transform: translateY(-16px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.panel-count {
  font-size: 13px;
  color: #999;
  flex: 1;
}

.panel-close-btn {
  border: none;
  background: rgba(0, 0, 0, 0.06);
  color: #666;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.panel-close-btn:hover {
  background: rgba(0, 0, 0, 0.12);
  color: #333;
}

.panel-body {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  padding: 8px 0;
}

/* 加载状态 */
.search-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 60px 24px;
  color: #999;
  font-size: 14px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e0e0e0;
  border-top-color: #2A9D8F;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 结果列表 */
.results-list {
  padding: 4px 16px;
}

.result-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  cursor: pointer;
  border-radius: 12px;
  transition: all 0.15s ease;
  border: 1px solid transparent;
}

.result-card:hover {
  background: rgba(42, 157, 143, 0.05);
  border-color: rgba(42, 157, 143, 0.12);
}

.card-left {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 24px;
}

.card-left i {
  font-style: normal;
}

.card-main {
  flex: 1;
  min-width: 0;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #222;
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-preview {
  font-size: 13px;
  color: #888;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
}

.card-date {
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.card-words {
  font-size: 11px;
  color: #aaa;
}

.card-count {
  font-size: 12px;
  color: #2A9D8F;
  font-weight: 500;
}

/* 空状态 */
.empty-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 70px 24px;
}

.empty-icon {
  font-size: 40px;
  color: #ddd;
}

.empty-text {
  font-size: 16px;
  color: #888;
  font-weight: 500;
}

.empty-hint {
  font-size: 13px;
  color: #bbb;
}

@media (max-width: 768px) {
  .app-header {
    padding: 0 16px;
  }

  .header-center {
    left: 50%;
    transform: translateX(-50%);
  }

  .search-form.focused {
    width: calc(100vw - 140px);
  }

  .header-right {
    gap: 10px;
  }

  .header-btn span {
    display: none;
  }

  .search-panel {
    margin: 10px;
    border-radius: 12px;
  }

  .panel-header {
    padding: 12px 16px;
  }

  .result-card {
    padding: 12px;
    gap: 12px;
  }

  .card-right {
    display: none;
  }
}
</style>
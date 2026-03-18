<template>
  <header class="app-header">
    <!-- 左侧：年份和应用名 -->
    <div class="header-left">
      <span class="year">{{ currentYear }}</span>
      <span class="app-name">Lyric(逝流)</span>
    </div>
    
    <!-- 中间：搜索框 -->
    <div class="header-center">
      <form class="search-form" @click="expandSearch">
        <input 
          type="text" 
          placeholder="搜索日记..." 
          class="search-input"
          :class="{ 'expanded': isSearchExpanded }"
          @blur="collapseSearch"
        />
        <button type="button" class="search-icon-btn">
          <font-awesome-icon :icon="['fas', 'search']" />
        </button>
      </form>
    </div>
    
    <!-- 右侧：按钮组 -->
    <div class="header-right">
      <button class="header-btn" @click="scrollToToday">
        <font-awesome-icon :icon="['fas', 'sun']" />
        <span>今天</span>
      </button>
      <button class="header-btn" @click="toggleViewMode">
        <font-awesome-icon :icon="['fas', viewMode === 'timeline' ? 'list' : 'calendar-alt']" />
      </button>
      <button class="header-btn" @click="openSettings">
        <font-awesome-icon :icon="['fas', 'cog']" />
      </button>
      <button class="header-btn" @click="openTrash">
        <font-awesome-icon :icon="['fas', 'trash-alt']" />
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDiaryStore } from '../store/diary';

// 获取日记状态
const diaryStore = useDiaryStore();
const viewMode = computed(() => diaryStore.viewMode);
const currentYear = computed(() => diaryStore.currentYear);

// 搜索框展开状态
const isSearchExpanded = ref(false);

/**
 * 切换视图模式
 */
const toggleViewMode = () => {
  diaryStore.toggleViewMode();
};

/**
 * 滚动到今天
 */
const scrollToToday = () => {
  console.log('Scroll to today');
};

/**
 * 打开设置
 */
const openSettings = () => {
  console.log('Open settings');
};

/**
 * 打开回收站
 */
const openTrash = () => {
  console.log('Open trash');
};

/**
 * 展开搜索框
 */
const expandSearch = () => {
  isSearchExpanded.value = true;
};

/**
 * 收起搜索框
 */
const collapseSearch = () => {
  // 延迟收起，确保点击按钮时不会立即收起
  setTimeout(() => {
    isSearchExpanded.value = false;
  }, 200);
};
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
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.year {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.app-name {
  font-size: 18px;
  font-weight: 700;
  color: #2A9D8F;
}

.header-center {
  flex: 1;
  max-width: 400px;
  margin: 0 40px;
  display: flex;
  justify-content: center;
}

.search-form {
  position: relative;
  width: 120px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
}

.search-form:focus-within {
  width: 100%;
}

.search-input {
  width: 100%;
  padding: 8px 16px 8px 40px;
  border: none;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.05);
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.search-input:focus {
  background: rgba(0, 0, 0, 0.08);
  box-shadow: 0 0 0 2px rgba(42, 157, 143, 0.2);
}

.search-input.expanded {
  width: 100%;
}

.search-icon-btn {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: #999;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.search-icon-btn font-awesome-icon {
  font-size: 14px;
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

.header-btn font-awesome-icon {
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-header {
    padding: 0 16px;
  }
  
  .header-left {
    gap: 8px;
  }
  
  .year {
    font-size: 14px;
  }
  
  .app-name {
    font-size: 16px;
  }
  
  .header-center {
    margin: 0 20px;
    max-width: 200px;
  }
  
  .search-form {
    width: 100px;
  }
  
  .header-right {
    gap: 12px;
  }
  
  .header-btn {
    padding: 4px 8px;
    font-size: 12px;
  }
  
  .header-btn font-awesome-icon {
    font-size: 14px;
  }
}
</style>

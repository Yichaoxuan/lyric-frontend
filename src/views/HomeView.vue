<template>
  <div class="home-view">
    <!-- 顶部导航栏 -->
    <AppHeader @open-settings="openSettings" />
    
    <!-- 条件渲染：根据视图模式显示不同内容 -->
    <template v-if="viewMode === 'timeline'">
      <!-- 生命线盒子 -->
      <div class="timeline-box">
        <span>🌊 生命线即将呈现...</span>
      </div>
    </template>
    <template v-else-if="viewMode === 'calendar'">
      <!-- 日历视图 -->
      <CalendarView />
    </template>
    
    <!-- 底部诗词栏 -->
    <AppFooter />
    
    <!-- 悬浮球按钮 -->
    <FloatingActionButton />
    
    <!-- 设置卡片 -->
    <SettingsCard 
      :visible="isSettingsVisible" 
      @close="closeSettings"
      @show-toast="showToast"
    />
    
    <!-- 提示消息 -->
    <ToastMessage 
      :visible="toastVisible"
      :message="toastMessage"
      :type="toastType"
      @close="hideToast"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDiaryStore } from '../store/diary';
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
import CalendarView from './CalendarView.vue';
import SettingsCard from '../components/SettingsCard.vue';
import ToastMessage from '../components/ToastMessage.vue';

// 获取日记状态
const diaryStore = useDiaryStore();
const viewMode = computed(() => diaryStore.viewMode);

// 设置卡片显示状态
const isSettingsVisible = ref(false);

// Toast 消息状态
const toastVisible = ref(false);
const toastMessage = ref('');
const toastType = ref('success');

/**
 * 打开设置卡片
 */
const openSettings = () => {
  isSettingsVisible.value = true;
};

/**
 * 关闭设置卡片
 */
const closeSettings = () => {
  isSettingsVisible.value = false;
};

/**
 * 显示提示消息
 */
const showToast = (message, type = 'success') => {
  toastMessage.value = message;
  toastType.value = type;
  toastVisible.value = true;
};

/**
 * 隐藏提示消息
 */
const hideToast = () => {
  toastVisible.value = false;
};
</script>

<style scoped>
.home-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  padding: 20px;
  gap: 20px;
  box-sizing: border-box;
  overflow: hidden;
}

.timeline-box {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #E8F5E9;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.timeline-box span {
  color: #999;
  font-size: 18px;
  font-weight: 400;
}
</style>

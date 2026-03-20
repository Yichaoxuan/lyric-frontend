<template>
  <div class="home-view">
    <!-- 顶部导航栏 -->
    <AppHeader @open-settings="openSettings" />
    
    <!-- 条件渲染：根据视图模式显示不同内容 -->
    <template v-if="viewMode === 'timeline'">
      <!-- 生命线盒子 -->
      <div class="timeline-box">
        <div class="diary-cards-container">
          <DiarySummaryCard 
            v-for="diary in diaries" 
            :key="diary.id" 
            :diary="diary"
          />
        </div>
      </div>
    </template>
    <template v-else-if="viewMode === 'calendar'">
      <!-- 日历视图 -->
      <CalendarView />
    </template>
    
    <!-- 底部诗词栏 -->
    <AppFooter />
    
    <!-- 悬浮球按钮 -->
    <FloatingActionButton @open-markdown="openCreateDiary" />
    
    <!-- 创建日记卡片 -->
    <CreateDiaryCard 
      :visible="isCreateDiaryVisible" 
      @close="closeCreateDiary"
      @save="saveDiary"
    />
    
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
    
    <!-- 侧边栏 -->
    <Sidebar />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useDiaryStore } from '../store/diary';
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
import CalendarView from './CalendarView.vue';
import SettingsCard from '../components/SettingsCard.vue';
import ToastMessage from '../components/ToastMessage.vue';
import DiarySummaryCard from '../components/DiarySummaryCard.vue';
import Sidebar from '../components/Sidebar.vue';
import CreateDiaryCard from '../components/CreateDiaryCard.vue';

// 获取日记状态
const diaryStore = useDiaryStore();
const viewMode = computed(() => diaryStore.viewMode);

// 设置卡片显示状态
const isSettingsVisible = ref(false);

// Toast 消息状态
const toastVisible = ref(false);
const toastMessage = ref('');
const toastType = ref('success');

// 创建日记卡片显示状态
const isCreateDiaryVisible = ref(false);

// 日记列表
const diaries = ref([]);

/**
 * 获取天气信息
 */
const fetchWeatherInfo = async (diaryId) => {
  try {
    console.log(`正在获取日记${diaryId}的天气信息...`);
    const response = await axios.get(`/weather/queryByDiaryId?diaryId=${diaryId}`);
    console.log(`日记${diaryId}天气信息:`, response.data.data);
    
    if (response.data && response.data.data) {
      return response.data.data;
    } else {
      return null;
    }
  } catch (error) {
    console.error(`获取日记${diaryId}天气失败:`, error);
    return null;
  }
};

/**
 * 获取所有日记
 */
const fetchDiaries = async () => {
  try {
    console.log('正在获取日记列表...');
    const response = await axios.get('/diary/queryAllDiary');
    console.log('日记列表:', response.data.data);
    
    if (response.data && response.data.data) {
      diaries.value = response.data.data;
      
      // 为每个日记获取天气信息、标签和地点
      for (const diary of diaries.value) {
        const weatherInfo = await fetchWeatherInfo(diary.id);
        if (weatherInfo) {
          diary.weatherIcon = weatherInfo.weatherIcon;
          diary.weatherCondition = weatherInfo.weatherCondition;
          diary.tempMax = weatherInfo.temp_max;
          diary.tempMin = weatherInfo.temp_min;
        }
        
        const tags = await fetchDiaryTags(diary.id);
        diary.tags = tags;
        
        const locations = await fetchDiaryLocations(diary.id);
        diary.locations = locations;
      }
    }
  } catch (error) {
    console.error('获取日记失败:', error);
    showToast('获取日记失败', 'error');
  }
};

/**
 * 获取日记对应的标签
 */
const fetchDiaryTags = async (diaryId) => {
  try {
    console.log(`正在获取日记${diaryId}的标签...`);
    const response = await axios.get(`/tag/base/queryByDiaryId?diaryId=${diaryId}`);
    console.log(`日记${diaryId}标签:`, response.data.data);
    
    if (response.data && response.data.data) {
      return response.data.data;
    } else {
      return [];
    }
  } catch (error) {
    console.error(`获取日记${diaryId}标签失败:`, error);
    return [];
  }
};

/**
 * 获取日记对应的地点
 */
const fetchDiaryLocations = async (diaryId) => {
  try {
    console.log(`正在获取日记${diaryId}的地点...`);
    const response = await axios.get(`/tag/location/queryByDiaryId?diaryId=${diaryId}`);
    console.log(`日记${diaryId}地点:`, response.data.data);
    
    if (response.data && response.data.data) {
      return response.data.data;
    } else {
      return [];
    }
  } catch (error) {
    console.error(`获取日记${diaryId}地点失败:`, error);
    return [];
  }
};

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
 * 打开创建日记卡片
 */
const openCreateDiary = () => {
  isCreateDiaryVisible.value = true;
};

/**
 * 关闭创建日记卡片
 */
const closeCreateDiary = () => {
  isCreateDiaryVisible.value = false;
};

/**
 * 保存日记
 */
const saveDiary = (diaryData) => {
  console.log('保存日记:', diaryData);
  closeCreateDiary();
  showToast('日记保存成功', 'success');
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

// 页面加载时获取日记列表
onMounted(() => {
  fetchDiaries();
});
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
  padding: 20px;
  background-color: #E8F5E9;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
  overflow: hidden;
}

.diary-cards-container {
  display: flex;
  gap: 16px;
  padding-bottom: 10px;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-behavior: smooth;
}

/* 自定义滚动条 */
.diary-cards-container::-webkit-scrollbar {
  height: 6px;
}

.diary-cards-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.diary-cards-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.diary-cards-container::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>

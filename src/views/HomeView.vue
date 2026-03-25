<template>
  <div class="home-view">
    <!-- 顶部导航栏 -->
    <header class="top-navbar">
      <AppHeader @open-settings="openSettings" @scroll-to-today="scrollToToday" />
    </header>
    
    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 条件渲染：根据视图模式显示不同内容 -->
      <template v-if="viewMode === 'timeline'">
        <!-- 生命线盒子 -->
        <TimelineCanvas 
          ref="timelineCanvasRef"
          :diaries="diaries"
          @delete="handleDeleteDiary"
          @open-create-diary="openCreateDiary"
          @view-diary="viewDiary"
        />
      </template>
      <template v-else-if="viewMode === 'calendar'">
        <!-- 日历视图 -->
        <CalendarView />
      </template>
    </main>
    
    <!-- 底部诗词栏 -->
    <AppFooter />
    
    <!-- 悬浮球按钮 -->
    <FloatingActionButton @open-markdown="() => openCreateDiary('MARKDOWN')" @open-rich-text="() => openCreateDiary('RICH_TEXT')" @open-draftbox="openDraftBox" @open-trashbox="openTrashBox" />
    
    <!-- 创建日记卡片 -->
    <CreateDiaryCard 
      :visible="isCreateDiaryVisible" 
      :draft="currentDraft"
      :content-format="createDiaryContentFormat"
      :is-view-mode="isViewMode"
      @close="closeCreateDiary"
      @save="saveDiary"
      @delete="handleDeleteDiaryFromView"
      @edit="enableEditMode"
    />
    
    <!-- 草稿箱卡片 -->
    <DraftBox 
      :visible="isDraftBoxVisible" 
      @close="closeDraftBox"
      @edit-draft="editDraft"
      @show-toast="showToast"
    />
    
    <!-- 回收站卡片 -->
    <TrashBox 
      :visible="isTrashBoxVisible" 
      @close="closeTrashBox"
      @show-toast="showToast"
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
import TimelineCanvas from '../components/TimelineCanvas.vue';
import Sidebar from '../components/Sidebar.vue';
import CreateDiaryCard from '../components/CreateDiaryCard.vue';
import DraftBox from '../components/DraftBox.vue';
import TrashBox from '../components/TrashBox.vue';

// 获取日记状态
const diaryStore = useDiaryStore();
const viewMode = computed(() => diaryStore.viewMode);

// TimelineCanvas 引用
const timelineCanvasRef = ref(null);

// 设置卡片显示状态
const isSettingsVisible = ref(false);

// Toast 消息状态
const toastVisible = ref(false);
const toastMessage = ref('');
const toastType = ref('success');

// 创建日记卡片显示状态
const isCreateDiaryVisible = ref(false);

// 草稿箱卡片显示状态
const isDraftBoxVisible = ref(false);

// 回收站卡片显示状态
const isTrashBoxVisible = ref(false);

// 当前编辑的草稿
const currentDraft = ref(null);

// 日记内容格式（MARKDOWN 或 RICH_TEXT）
const createDiaryContentFormat = ref('MARKDOWN');

// 是否为查看模式（只读）
const isViewMode = ref(false);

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
 * 获取所有非草稿日记
 */
const fetchDiaries = async () => {
  try {
    console.log('正在获取非草稿日记列表...');
    const response = await axios.get('/diary/queryNonDraftDiaries');
    console.log('非草稿日记列表:', response.data.data);
    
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
 * 滚动到今天
 */
const scrollToToday = () => {
  if (viewMode.value === 'timeline' && timelineCanvasRef.value) {
    timelineCanvasRef.value.scrollToLatest();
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
const openCreateDiary = (contentFormat = 'MARKDOWN') => {
  isCreateDiaryVisible.value = true;
  // 传递 contentFormat 给 CreateDiaryCard
  createDiaryContentFormat.value = contentFormat;
};

/**
 * 查看日记
 */
const viewDiary = (diary) => {
  currentDraft.value = diary;
  isCreateDiaryVisible.value = true;
  isViewMode.value = true;
  // 设置为查看模式（只读）
  createDiaryContentFormat.value = diary.contentFormat || 'MARKDOWN';
};

/**
 * 启用编辑模式
 */
const enableEditMode = () => {
  isViewMode.value = false;
};

/**
 * 从查看模式删除日记
 */
const handleDeleteDiaryFromView = (diaryId) => {
  // 调用删除日记的方法
  handleDeleteDiary(diaryId);
  closeCreateDiary();
};

/**
 * 关闭创建日记卡片
 */
const closeCreateDiary = () => {
  isCreateDiaryVisible.value = false;
  currentDraft.value = null;
  isViewMode.value = false;
};

/**
 * 保存日记
 */
const saveDiary = (diaryData) => {
  console.log('保存日记:', diaryData);
  closeCreateDiary();
  showToast('日记保存成功', 'success');
  // 重新获取日记列表
  fetchDiaries();
};

/**
 * 打开草稿箱
 */
const openDraftBox = () => {
  isDraftBoxVisible.value = true;
};

/**
 * 关闭草稿箱
 */
const closeDraftBox = () => {
  isDraftBoxVisible.value = false;
};

/**
 * 打开回收站
 */
const openTrashBox = () => {
  isTrashBoxVisible.value = true;
};

/**
 * 关闭回收站
 */
const closeTrashBox = () => {
  isTrashBoxVisible.value = false;
};

/**
 * 处理日记删除
 */
const handleDeleteDiary = async (diaryId) => {
  if (confirm('确定要将这篇日记移到回收站吗？')) {
    try {
      console.log('正在删除日记:', diaryId);
      const response = await axios.post('/diary/moveToTrash', null, {
        params: { diaryId: diaryId }
      });
      
      console.log('删除日记响应:', response.data);
      
      if (response.data && response.data.code === '200') {
        // 从列表中移除删除的日记
        diaries.value = diaries.value.filter(diary => diary.id !== diaryId);
        console.log('日记已移至回收站');
        showToast('日记已移至回收站', 'success');
      } else {
        showToast('删除失败', 'error');
      }
    } catch (error) {
      console.error('删除日记失败:', error);
      showToast('删除失败', 'error');
    }
  }
};

/**
 * 编辑草稿
 */
const editDraft = (draft) => {
  console.log('编辑草稿:', draft);
  currentDraft.value = draft;
  isCreateDiaryVisible.value = true;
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
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-navbar {
  flex: 0 0 auto;
  width: 100%;
}

.main-content {
  flex: 1;
  overflow: hidden;
  position: relative;
}
</style>

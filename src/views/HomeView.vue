<template>
  <div class="home-view">
    <!-- 顶部导航栏 -->
    <header class="top-navbar">
      <AppHeader @open-settings="openSettings" @scroll-to-today="scrollToToday" @view-diary="viewDiary" />
    </header>

    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 条件渲染：根据视图模式显示不同内容 -->
      <template v-if="viewMode === 'timeline'">
        <!-- 生命线盒子 -->
        <TimelineCanvas ref="timelineCanvasRef" :diaries="diaries" @delete="handleDeleteDiary"
          @open-create-diary="openCreateDiary" @view-diary="viewDiary" />
      </template>
      <template v-else-if="viewMode === 'calendar'">
        <!-- 日历视图 -->
        <CalendarView ref="calendarViewRef" @edit-diary="handleEditDiaryFromCalendar"
          @delete-diary="handleDeleteDiaryFromCalendar" />
      </template>
    </main>

    <!-- 底部诗词栏 -->
    <AppFooter />

    <!-- 悬浮球按钮 -->
    <FloatingActionButton @open-markdown="() => openCreateDiary('MARKDOWN')"
      @open-rich-text="() => openCreateDiary('RICH_TEXT')" @open-draftbox="openDraftBox" @open-trashbox="openTrashBox"
      @open-batch-import="openBatchImport" />

    <!-- 日记详情查看 -->
    <DiaryFullView :visible="isDiaryFullViewVisible" :diary="currentViewDiary" @close="closeDiaryFullView"
      @delete="handleDeleteDiary" />

    <!-- 创建日记卡片（用于编辑和新建） -->
    <CreateDiaryCard :visible="isCreateDiaryVisible" :draft="currentDraft" :content-format="createDiaryContentFormat"
      :is-view-mode="isViewMode" @close="closeCreateDiary" @save="saveDiary" @delete="handleDeleteDiaryFromView"
      @edit="enableEditMode" @show-toast="showToast" />

    <!-- 草稿箱卡片 -->
    <DraftBox :visible="isDraftBoxVisible" @close="closeDraftBox" @edit-draft="editDraft" @show-toast="showToast" />

    <!-- 回收站卡片 -->
    <TrashBox :visible="isTrashBoxVisible" @close="closeTrashBox" @show-toast="showToast" />

    <!-- 设置卡片 -->
    <SettingsCard :visible="isSettingsVisible" @close="closeSettings" @show-toast="showToast" />

    <!-- 提示消息 -->
    <ToastMessage :visible="toastVisible" :message="toastMessage" :type="toastType" @close="hideToast" />

    <!-- 确认对话框 -->
    <ConfirmDialog :visible="isConfirmVisible" :title="confirmTitle" :message="confirmMessage" @confirm="confirmAction"
      @cancel="cancelConfirm" @update:visible="isConfirmVisible = $event" />

    <!-- 批量导入对话框 -->
    <BatchImportDialog :visible="isBatchImportVisible" @close="closeBatchImport" @import-success="handleImportSuccess"
      @show-toast="showToast" />

    <!-- 侧边栏 -->
    <Sidebar @view-diary="viewDiary" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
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
import DiaryFullView from '../components/DiaryFullView.vue';
import DraftBox from '../components/DraftBox.vue';
import TrashBox from '../components/TrashBox.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import BatchImportDialog from '../components/BatchImportDialog.vue';
import { diaryApi } from '../api/diary';

// 获取日记状态
const diaryStore = useDiaryStore();
const viewMode = computed(() => diaryStore.viewMode);

// TimelineCanvas 引用
const timelineCanvasRef = ref(null);

// CalendarView 引用
const calendarViewRef = ref(null);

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

// 批量导入对话框显示状态
const isBatchImportVisible = ref(false);

// 确认对话框显示状态
const isConfirmVisible = ref(false);
const confirmTitle = ref('');
const confirmMessage = ref('');
const pendingDiaryId = ref(null);

// 当前编辑的草稿
const currentDraft = ref(null);

// 日记内容格式（MARKDOWN 或 RICH_TEXT）
const createDiaryContentFormat = ref('MARKDOWN');

// 是否为查看模式（只读）
const isViewMode = ref(false);

// 日记详情查看
const isDiaryFullViewVisible = ref(false);
const currentViewDiary = ref(null);

// 日记列表
const diaries = ref([]);

// AI分析轮询相关
let analysisPollingTimer = null;
let previousUnanalyzedCount = 0;

/**
 * 获取天气信息（通过日记ID）
 */
const fetchWeatherInfo = async (diaryId) => {
  try {
    console.log(`正在获取日记${diaryId}的天气信息...`);
    const response = await axios.get(`/weather/queryByDiaryId?diaryId=${diaryId}`);
    console.log(`日记${diaryId}天气信息:`, response.data.data);

    if (response.data && response.data.data && response.data.data.length > 0) {
      return response.data.data[0];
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
          diary.tempMax = weatherInfo.tempMax;
          diary.tempMin = weatherInfo.tempMin;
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
 * 查看日记（使用 DiaryFullView 组件）
 */
const viewDiary = (diary) => {
  currentViewDiary.value = diary;
  isDiaryFullViewVisible.value = true;
};

/**
 * 关闭日记详情查看
 */
const closeDiaryFullView = () => {
  isDiaryFullViewVisible.value = false;
  currentViewDiary.value = null;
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
const saveDiary = async (saveData) => {
  const diaryData = saveData.diaryData || saveData;
  const backendMessage = saveData.message;
  console.log('保存日记:', diaryData);
  closeCreateDiary();
  showToast(backendMessage || '日记保存成功，正在进行AI分析...', 'success');
  await fetchDiaries();
  if (viewMode.value === 'calendar' && calendarViewRef.value) {
    await calendarViewRef.value.refreshCalendarRight();
  }
  console.log('日记已保存，启动AI分析状态轮询...');
  startAnalysisPolling();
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
 * 打开批量导入对话框
 */
const openBatchImport = () => {
  isBatchImportVisible.value = true;
};

/**
 * 关闭批量导入对话框
 */
const closeBatchImport = () => {
  isBatchImportVisible.value = false;
};

/**
 * 处理导入成功
 */
const handleImportSuccess = async () => {
  await fetchDiaries();
  if (viewMode.value === 'calendar' && calendarViewRef.value) {
    await calendarViewRef.value.refreshCalendarRight();
  }
  startAnalysisPolling();
};

const startAnalysisPolling = async () => {
  console.log('=== 开始AI分析状态轮询 ===');
  try {
    const res = await diaryApi.getUnanalyzedCount();
    console.log('查询未分析日记数量响应:', res.data);
    const count = res.data?.data || 0;
    previousUnanalyzedCount = count;
    if (count > 0) {
      console.log(`✅ 检测到${count}篇日记待分析，启动轮询（间隔10秒）...`);
      analysisPollingTimer = setInterval(async () => {
        await checkAnalysisStatus();
      }, 10000);
      console.log('⏰ 轮询定时器已设置:', analysisPollingTimer);
    } else {
      console.log('ℹ️ 没有待分析的日记');
    }
  } catch (e) {
    console.error('❌ 查询分析状态失败:', e);
  }
};

const checkAnalysisStatus = async () => {
  try {
    const res = await diaryApi.getUnanalyzedCount();
    const currentCount = res.data?.data || 0;
    console.log(`📊 当前未分析日记数: ${currentCount} (之前: ${previousUnanalyzedCount})`);

    if (currentCount === 0 && previousUnanalyzedCount > 0) {
      console.log('🎉 全部AI分析完成！未分析数从', previousUnanalyzedCount, '变为 0');
      stopAnalysisPolling();
      showToast('AI分析已完成！', 'success');
      await fetchDiaries();
      if (viewMode.value === 'calendar' && calendarViewRef.value) {
        await calendarViewRef.value.refreshCalendarRight();
      }
    } else if (currentCount < previousUnanalyzedCount && currentCount > 0) {
      const completed = previousUnanalyzedCount - currentCount;
      console.log(`✅ ${completed}篇日记AI分析完成，剩余${currentCount}篇，刷新页面...`);
      showToast(`${completed}篇日记分析完成，继续分析剩余${currentCount}篇...`, 'success');
      await fetchDiaries();
      if (viewMode.value === 'calendar' && calendarViewRef.value) {
        await calendarViewRef.value.refreshCalendarRight();
      }
      previousUnanalyzedCount = currentCount;
    } else {
      previousUnanalyzedCount = currentCount;
      console.log(`⏳ 继续等待... 剩余${currentCount}篇待分析`);
    }
  } catch (e) {
    console.error('❌ 检查分析状态失败:', e);
  }
};

const stopAnalysisPolling = () => {
  if (analysisPollingTimer) {
    clearInterval(analysisPollingTimer);
    analysisPollingTimer = null;
    previousUnanalyzedCount = 0;
    console.log('停止AI分析状态轮询');
  }
};

/**
 * 显示删除确认对话框
 */
const showDeleteConfirm = (diaryId) => {
  pendingDiaryId.value = diaryId;
  confirmTitle.value = '确认删除';
  confirmMessage.value = '确定要将这篇日记移到回收站吗？';
  isConfirmVisible.value = true;
};

/**
 * 确认删除操作
 */
const confirmAction = async () => {
  if (pendingDiaryId.value) {
    try {
      console.log('正在删除日记:', pendingDiaryId.value);
      const response = await axios.post('/diary/moveToTrash', null, {
        params: { diaryId: pendingDiaryId.value }
      });

      console.log('删除日记响应:', response.data);

      if (response.data && response.data.code === '200') {
        // 从列表中移除删除的日记
        diaries.value = diaries.value.filter(diary => diary.id !== pendingDiaryId.value);
        console.log('日记已移至回收站');
        const message = response.data.message || '日记已移至回收站';
        showToast(message, 'success');

        // 刷新 calendar-right 盒子
        if (calendarViewRef.value && viewMode.value === 'calendar') {
          await calendarViewRef.value.refreshCalendarRight();
        }
      } else {
        const message = response.data?.message || '删除失败';
        showToast(message, 'error');
      }
    } catch (error) {
      console.error('删除日记失败:', error);
      showToast('删除失败', 'error');
    } finally {
      pendingDiaryId.value = null;
    }
  }
};

/**
 * 取消确认操作
 */
const cancelConfirm = () => {
  pendingDiaryId.value = null;
};

/**
 * 处理日记删除
 */
const handleDeleteDiary = async (diaryId) => {
  showDeleteConfirm(diaryId);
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

/**
 * 从日历视图编辑日记
 */
const handleEditDiaryFromCalendar = (diary) => {
  currentDraft.value = diary;
  isCreateDiaryVisible.value = true;
  isViewMode.value = false;
  createDiaryContentFormat.value = diary.contentFormat || 'MARKDOWN';
};

/**
 * 从日历视图删除日记
 */
const handleDeleteDiaryFromCalendar = async (diaryId) => {
  showDeleteConfirm(diaryId);
};

// 页面加载时获取日记列表
onMounted(() => {
  fetchDiaries();
});

onUnmounted(() => {
  stopAnalysisPolling();
});
</script>

<style scoped>
.home-view {
  width: 100%;
  height: 100%;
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
.top-navbar {
  flex: 0 0 auto;
  width: 100%;
}

.main-content {
  flex: 1;
  overflow: hidden;
  position: relative;
}
.main-content {
  flex: 1;
  overflow: hidden;
  position: relative;
}
</style>

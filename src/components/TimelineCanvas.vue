<template>
  <div class="timeline-page-container">
    <div class="timeline-card">
      <!-- 头部标题栏 -->
      <div class="timeline-header">
        <div class="gregorian-year">{{ displayYear }}年</div>
        <div class="era-year" v-if="displayEraName">{{ displayEraName }}</div>
      </div>
      
      <!-- 时间轴内容区 -->
      <div 
        class="timeline-content" 
        ref="timelineBox" 
        @mousedown="handleMouseDown" 
        @mousemove="handleMouseMove" 
        @mouseup="handleMouseUp" 
        @mouseleave="handleMouseUp" 
        @click="handleBackgroundClick"
      >
        <!-- 坐标轴 -->
        <div class="coordinate-system" :style="axisStyle">
          <div class="x-axis"></div>
          <div class="y-axis"></div>
        </div>
        
        <!-- 日记胶囊容器 -->
        <div class="diary-capsules-container" :style="containerStyle">
          <DiarySummaryCard 
            v-for="diary in diariesWithPosition" 
            :key="diary.id" 
            :diary="diary"
            :position="diary.position"
            @delete="$emit('delete', diary.id)"
            @view="$emit('view-diary', diary)"
          />
        </div>
        
        <!-- 无日记时的创建入口胶囊 -->
        <div 
          v-if="!hasDiaries" 
          class="create-entry-capsule"
          @click.stop="handleEntryClick"
        >
          <div class="capsule-content">
            <span class="capsule-text">创建第一篇日记</span>
          </div>
          
          <!-- 选择器弹窗 -->
          <div class="editor-selector" v-if="isSelectorVisible" @click.stop>
            <button class="selector-btn" @click.stop="openCreateDiary('MARKDOWN')">
              <font-awesome-icon :icon="['fas', 'file-alt']" />
              <span>Markdown</span>
            </button>
            <button class="selector-btn" @click.stop="openCreateDiary('RICH_TEXT')">
              <font-awesome-icon :icon="['fas', 'pen-fancy']" />
              <span>富文本</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import DiarySummaryCard from './DiarySummaryCard.vue';
import { Solar } from 'lunar-javascript';

const props = defineProps({
  diaries: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['delete', 'open-create-diary', 'view-diary']);

// DOM 引用
const timelineBox = ref(null);

// 滚动状态
const scrollOffset = ref(0);
const isDragging = ref(false);
const startX = ref(0);
const startScrollOffset = ref(0);

// 选择器显示状态
const isSelectorVisible = ref(false);

// 常量定义
const W_DIARY = 160; // 有日记的日期宽度 (px)
const W_EMPTY = 12; // 无日记的日期宽度 (px)
const PX_PER_EMOTION_LEVEL = 50; // 1 个情绪等级 = 50px
const MIN_MONTH_WIDTH = 60; // 无日记月份的最小宽度 (px)

// 判断是否有日记
const hasDiaries = computed(() => {
  return props.diaries && props.diaries.length > 0;
});

// 使用 lunar-javascript 获取当前年份和年号
const solar = Solar.fromDate(new Date());
const lunar = solar.getLunar();
const currentYear = solar.getYear();
const currentEraName = lunar.getYearInGanZhi();

// 日期工具函数
const parseDate = (dateStr) => {
  return new Date(dateStr);
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const getMonthKey = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  return `${year}-${month}`;
};

const getMonthDisplayName = (year, month) => {
  return `${year}年${month + 1}月`;
};

// 生成日期序列和月份分组（复用逻辑）
const generateDateSequence = () => {
  if (!props.diaries || props.diaries.length === 0) {
    return { dateSequence: [], monthsMap: new Map(), dateToDiariesMap: {} };
  }

  const dates = props.diaries.map(d => parseDate(d.diaryDate));
  dates.sort((a, b) => a - b);
  
  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];
  
  const startDate = addDays(firstDate, -1);
  const endDate = addDays(lastDate, 1);
  
  const dateToDiariesMap = {};
  props.diaries.forEach(diary => {
    const dateStr = diary.diaryDate;
    if (!dateToDiariesMap[dateStr]) {
      dateToDiariesMap[dateStr] = [];
    }
    dateToDiariesMap[dateStr].push(diary);
  });
  
  const monthsMap = new Map();
  const dateSequence = [];
  let currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dateStr = formatDate(currentDate);
    const hasDiary = dateToDiariesMap[dateStr] && dateToDiariesMap[dateStr].length > 0;
    const width = hasDiary ? W_DIARY : W_EMPTY;
    const monthKey = getMonthKey(currentDate);
    
    if (!monthsMap.has(monthKey)) {
      monthsMap.set(monthKey, {
        year: currentDate.getFullYear(),
        month: currentDate.getMonth(),
        dates: [],
        totalWidth: 0,
        isEmpty: true
      });
    }
    
    const monthData = monthsMap.get(monthKey);
    const dateInfo = { date: dateStr, dateObj: new Date(currentDate), width, hasDiary };
    monthData.dates.push(dateInfo);
    dateSequence.push(dateInfo);
    monthData.totalWidth += width;
    if (hasDiary) {
      monthData.isEmpty = false;
    }
    
    currentDate = addDays(currentDate, 1);
  }
  
  return { dateSequence, monthsMap, dateToDiariesMap };
};

// 计算时间轴总宽度
const timelineWidth = computed(() => {
  const { monthsMap } = generateDateSequence();
  
  let totalWidth = 0;
  for (const [key, monthData] of monthsMap.entries()) {
    if (monthData.isEmpty) {
      totalWidth += MIN_MONTH_WIDTH;
    } else {
      totalWidth += monthData.totalWidth;
    }
  }
  
  return totalWidth;
});

// 计算日记胶囊的位置
const diariesWithPosition = computed(() => {
  if (!props.diaries || props.diaries.length === 0) {
    return [];
  }

  const { monthsMap, dateToDiariesMap } = generateDateSequence();
  
  // 按月份顺序排序
  const sortedMonths = Array.from(monthsMap.entries()).sort((a, b) => {
    const [keyA] = a;
    const [keyB] = b;
    return keyA.localeCompare(keyB);
  });
  
  // 计算全局 x 坐标
  const dateXMap = {};
  let globalX = 0;
  
  for (const [key, monthData] of sortedMonths) {
    if (monthData.isEmpty) {
      globalX += MIN_MONTH_WIDTH;
      continue;
    }
    
    let localX = 0;
    monthData.dates.forEach(dateInfo => {
      const x = globalX + localX + dateInfo.width / 2;
      dateXMap[dateInfo.date] = x;
      localX += dateInfo.width;
    });
    globalX += monthData.totalWidth;
  }
  
  // 为每篇日记计算位置
  const result = [];
  props.diaries.forEach(diary => {
    const dateStr = diary.diaryDate;
    const x = dateXMap[dateStr];
    const emotionalLevel = diary.emotionalLevel || 0;
    const y = emotionalLevel * PX_PER_EMOTION_LEVEL;
    
    result.push({
      ...diary,
      position: { x, y }
    });
  });
  
  return result;
});

// 计算最新日记的 x 坐标
const latestDiaryX = computed(() => {
  if (!props.diaries || props.diaries.length === 0) {
    return 0;
  }
  
  const sortedDiaries = [...props.diaries].sort((a, b) => {
    return parseDate(b.diaryDate) - parseDate(a.diaryDate);
  });
  
  const latestDiary = sortedDiaries[0];
  const { monthsMap } = generateDateSequence();
  
  const sortedMonths = Array.from(monthsMap.entries()).sort((a, b) => {
    const [keyA] = a;
    const [keyB] = b;
    return keyA.localeCompare(keyB);
  });
  
  let globalX = 0;
  let latestX = 0;
  
  for (const [key, monthData] of sortedMonths) {
    if (monthData.isEmpty) {
      globalX += MIN_MONTH_WIDTH;
      continue;
    }
    
    let localX = 0;
    monthData.dates.forEach(dateInfo => {
      const x = globalX + localX + dateInfo.width / 2;
      if (dateInfo.date === latestDiary.diaryDate) {
        latestX = x;
      }
      localX += dateInfo.width;
    });
    globalX += monthData.totalWidth;
  }
  
  return latestX;
});

// 计算当前显示的年份
const displayYear = computed(() => {
  if (!props.diaries || props.diaries.length === 0) {
    return currentYear;
  }
  
  const { dateSequence, monthsMap } = generateDateSequence();
  if (dateSequence.length === 0) {
    return currentYear;
  }
  
  // 获取 timeline-box 的宽度
  const boxWidth = timelineBox.value?.offsetWidth || 0;
  
  // 计算当前滚动位置对应的 x 坐标（相对于时间轴起点）
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  const currentScrollX = scrollOffset.value + offsetX;
  
  // timeline-box 中心点对应的 x 坐标
  const centerX = boxWidth / 2 - currentScrollX;
  
  // 按月份顺序排序
  const sortedMonths = Array.from(monthsMap.entries()).sort((a, b) => {
    const [keyA] = a;
    const [keyB] = b;
    return keyA.localeCompare(keyB);
  });
  
  // 收集所有有日记的日期及其 x 坐标
  let globalX = 0;
  const diaryDates = []; // 存储有日记的日期和它们的 x 坐标
  
  for (const [key, monthData] of sortedMonths) {
    if (monthData.isEmpty) {
      globalX += MIN_MONTH_WIDTH;
      continue;
    }
    
    let localX = 0;
    monthData.dates.forEach(dateInfo => {
      const x = globalX + localX + dateInfo.width / 2;
      if (dateInfo.hasDiary) {
        diaryDates.push({
          date: dateInfo.date,
          year: dateInfo.dateObj.getFullYear(),
          x: x
        });
      }
      localX += dateInfo.width;
    });
    globalX += monthData.totalWidth;
  }
  
  // 如果没有有日记的日期，返回当前年份
  if (diaryDates.length === 0) {
    return currentYear;
  }
  
  // 找到第一篇日记在 centerX 右侧的年份
  let resultYear = diaryDates[0].year; // 默认返回最早的年份
  
  for (let i = 0; i < diaryDates.length; i++) {
    if (centerX < diaryDates[i].x) {
      // 中心点在这篇日记的左侧，返回上一篇日记的年份
      if (i > 0) {
        resultYear = diaryDates[i - 1].year;
      } else {
        resultYear = diaryDates[i].year;
      }
      break;
    }
    // 如果中心点在所有日记的右侧，返回最后一篇日记的年份
    if (i === diaryDates.length - 1 && centerX >= diaryDates[i].x) {
      resultYear = diaryDates[i].year;
    }
  }
  
  return resultYear;
});

// 计算当前显示的年号（干支纪年）
const displayEraName = computed(() => {
  if (!props.diaries || props.diaries.length === 0) {
    return currentEraName;
  }
  
  const year = displayYear.value;
  if (year === currentYear) {
    return currentEraName;
  }
  
  // 使用 lunar-javascript 计算指定年份的干支纪年
  try {
    const targetSolar = Solar.fromDate(new Date(year, 0, 1));
    const targetLunar = targetSolar.getLunar();
    return targetLunar.getYearInGanZhi();
  } catch (e) {
    return currentEraName;
  }
});

// 坐标轴样式（支持滚动）
const axisStyle = computed(() => {
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  return {
    transform: `translate(-50%, -50%) translateX(${scrollOffset.value + offsetX}px)`
  };
});

// 日记胶囊容器样式（支持滚动）
const containerStyle = computed(() => {
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  return {
    transform: `translateX(${scrollOffset.value + offsetX}px)`
  };
});

// 鼠标事件处理
const handleMouseDown = (e) => {
  isDragging.value = true;
  startX.value = e.clientX;
  startScrollOffset.value = scrollOffset.value;
};

const handleMouseMove = (e) => {
  if (!isDragging.value) return;
  
  const deltaX = e.clientX - startX.value;
  scrollOffset.value = startScrollOffset.value + deltaX;
};

const handleMouseUp = () => {
  isDragging.value = false;
};

// 处理背景点击（收起选择器）
const handleBackgroundClick = (e) => {
  if (isSelectorVisible.value) {
    const capsule = e.target.closest('.create-entry-capsule');
    if (!capsule) {
      isSelectorVisible.value = false;
    }
  }
};

// 处理胶囊点击
const handleEntryClick = () => {
  isSelectorVisible.value = !isSelectorVisible.value;
};

// 打开创建日记
const openCreateDiary = (format) => {
  emit('open-create-diary', format);
  isEntryExpanded.value = false;
};

// 滚动到最新日记
const scrollToLatest = () => {
  scrollOffset.value = 0;
};

// 暴露方法给父组件
defineExpose({
  scrollToLatest
});
</script>

<style scoped>
.timeline-page-container {
  width: 100%;
  height: 100%;
  padding: 24px;
  background-color: #f4f7f9;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}

.timeline-card {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 28px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
}

.timeline-header {
  padding: 50px 60px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gregorian-year {
  font-size: 32px;
  font-weight: 900;
  color: #1e293b;
  letter-spacing: -1px;
}

.era-year {
  font-size: 15px;
  color: #94a3b8;
  font-weight: 400;
}

/* 1. 修改内容区容器 */
.timeline-content {
  flex: 1;
  position: relative;
  /* 建议改为 hidden，防止胶囊滚动到卡片外面去 */
  overflow: hidden; 
  user-select: none;
  /* 设置基础光标 */
  cursor: move; 
  cursor: grab;
  /* 确保有一个透明背景，帮助浏览器捕获鼠标事件 */
  background-color: transparent; 
}

/* 2. 激活状态下的抓取手势 */
.timeline-content:active {
  cursor: grabbing;
}

/* 3. 关键：确保最上层的容器也继承或显式声明光标 */
.diary-capsules-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  transition: transform 0.1s ease-out;
  
  /* 显式声明，防止子元素覆盖导致的指针消失 */
  cursor: inherit; 
  /* 允许点击穿透到背景（如果需要的话），但这里我们需要它捕获拖拽，所以保持默认或设为 auto */
  pointer-events: auto; 
}

/* 4. 坐标系（它在底层，且不应该干扰鼠标） */
.coordinate-system {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  /* 确保坐标轴线不会拦截鼠标，让点击直接落在 content 或 container 上 */
  pointer-events: none; 
  z-index: 0;
  transition: transform 0.1s ease-out;
}

.x-axis {
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background-color: #ccc;
  transform: translateY(-50%);
}

.y-axis {
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
  background-color: #ccc;
  transform: translateX(-50%);
}

.diary-capsules-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  transition: transform 0.1s ease-out;
}

/* 创建入口胶囊 */
.create-entry-capsule {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(160deg, #6a82fb 0%, #fc5c7d 100%);
  border-radius: 50px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  padding: 16px 24px;
  cursor: pointer;
  z-index: 100;
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  user-select: none;
}

.create-entry-capsule:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
  transform: translate(-50%, -50%) scale(1.05);
}

.capsule-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  transition: all 0.4s ease;
}

.capsule-text {
  font-size: 16px;
  font-weight: 600;
  color: white;
  white-space: nowrap;
  transition: opacity 0.3s ease;
}

/* 编辑器选择器 */
.editor-selector {
  position: absolute;
  top: calc(100% + 16px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  padding: 16px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.16);
  z-index: 101;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.selector-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 20px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: #666;
}

.selector-btn font-awesome-icon {
  font-size: 24px;
  color: #2A9D8F;
  transition: all 0.3s ease;
}

.selector-btn:hover {
  border-color: #2A9D8F;
  background: rgba(42, 157, 143, 0.05);
  transform: translateY(-2px);
}

.selector-btn:hover font-awesome-icon {
  color: #264653;
  transform: scale(1.1);
}
</style>

<template>
  <div class="timeline-page-container">
    <div class="floating-year-display">
      <div class="gregorian-year">{{ displayYear }}</div>
      <div class="era-year" v-if="displayEraName">{{ displayEraName }}年</div>
    </div>

    <div class="timeline-card">
      <div class="timeline-content" ref="timelineBox" @mousedown="handleMouseDown" @mousemove="handleMouseMove"
        @mouseup="handleMouseUp" @mouseleave="handleMouseUp" @click="handleBackgroundClick" @dragstart.prevent>
        <div class="coordinate-system" :style="axisStyle">
          <div class="x-axis"></div>
          <div class="y-axis"></div>
        </div>

        <svg class="connection-curve" :style="svgStyle">
          <path :d="curvePath" fill="none" stroke="url(#curveGradient)" stroke-width="2.5" stroke-linecap="round" />
          <path v-if="curveExtensionPath" :d="curveExtensionPath" fill="none" stroke="#b0a898" stroke-width="2"
            stroke-dasharray="8,6" stroke-linecap="round" opacity="0.6" />
          <defs>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style="stop-color:#6a82fb;stop-opacity:1" />
              <stop offset="50%" style="stop-color:#fc5c7d;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#6a82fb;stop-opacity:1" />
            </linearGradient>
          </defs>
        </svg>

        <div class="month-blocks-container" :style="containerStyle">
          <div v-for="block in monthBlocks" :key="block.key" class="month-block" :style="{
            left: `calc(50% + ${block.x}px)`,
            top: '0',
            width: `${block.width}px`
          }">
            <span class="month-label">{{ block.label }}</span>
          </div>
        </div>

        <div class="diary-capsules-container" :style="containerStyle">
          <DiarySummaryCard v-for="diary in diariesWithPosition" :key="diary.id" :diary="diary"
            :position="diary.position" @delete="$emit('delete', diary.id)" @view="$emit('view-diary', diary)" />
        </div>

        <div v-if="!hasDiaries" class="create-entry-capsule" @click.stop="handleEntryClick">
          <div class="capsule-content">
            <span class="capsule-text">创建第一篇日记</span>
          </div>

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
import { computed, ref, watch, nextTick } from 'vue';
import DiarySummaryCard from './DiarySummaryCard.vue';
import { Solar } from 'lunar-javascript';
import './styles/TimelineCanvas.css';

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
const W_DIARY = 300;
const W_EMPTY = 30;
const PX_PER_EMOTION_LEVEL = 50;
const MIN_MONTH_WIDTH = 60;

// 判断是否有日记
const hasDiaries = computed(() => {
  return props.diaries && props.diaries.length > 0;
});

// 获取当前年份信息
const solar = Solar.fromDate(new Date());
const lunar = solar.getLunar();
const currentYear = solar.getYear();
const currentEraName = lunar.getYearInGanZhi();

// 日期工具函数
const parseDate = (dateStr) => new Date(dateStr);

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

const getMonthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;

// 生成日期序列和月份分组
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
    if (!dateToDiariesMap[dateStr]) dateToDiariesMap[dateStr] = [];
    dateToDiariesMap[dateStr].push(diary);
  });

  const monthsMap = new Map();
  const dateSequence = [];
  let currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const dateStr = formatDate(currentDate);
    const hasDiary = !!(dateToDiariesMap[dateStr] && dateToDiariesMap[dateStr].length > 0);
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
    if (hasDiary) monthData.isEmpty = false;

    currentDate = addDays(currentDate, 1);
  }

  return { dateSequence, monthsMap, dateToDiariesMap };
};

// 计算日记胶囊的位置
const diariesWithPosition = computed(() => {
  if (!props.diaries || props.diaries.length === 0) return [];
  const { dateXMap } = _layoutCache.value;
  return props.diaries.map(diary => {
    const x = dateXMap[diary.diaryDate];
    const y = (diary.emotionalLevel || 0) * PX_PER_EMOTION_LEVEL;
    return { ...diary, position: { x, y } };
  });
});

// 计算最新日记的 x 坐标
const latestDiaryX = computed(() => {
  if (!props.diaries || props.diaries.length === 0) return 0;
  const sorted = [...props.diaries].sort((a, b) => parseDate(b.diaryDate) - parseDate(a.diaryDate));
  const latest = sorted[0];
  const found = diariesWithPosition.value.find(d => d.id === latest.id);
  return found ? found.position.x : 0;
});

// 计算当前显示的年份
const displayYear = computed(() => {
  if (!props.diaries || props.diaries.length === 0) return currentYear;

  const boxWidth = timelineBox.value?.offsetWidth || 0;
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  const currentScrollX = scrollOffset.value + offsetX;
  const centerX = boxWidth / 2 - currentScrollX;

  const sortedDiaries = [...diariesWithPosition.value].sort((a, b) => a.position.x - b.position.x);
  if (sortedDiaries.length === 0) return currentYear;

  let resultYear = sortedDiaries[0].diaryDate.split('-')[0];
  for (let i = 0; i < sortedDiaries.length; i++) {
    if (centerX < sortedDiaries[i].position.x) {
      resultYear = (i > 0 ? sortedDiaries[i - 1] : sortedDiaries[i]).diaryDate.split('-')[0];
      break;
    }
    if (i === sortedDiaries.length - 1) resultYear = sortedDiaries[i].diaryDate.split('-')[0];
  }
  return parseInt(resultYear);
});

// 计算当前显示的年号
const displayEraName = computed(() => {
  const year = displayYear.value;
  try {
    const targetSolar = Solar.fromDate(new Date(year, 0, 1));
    return targetSolar.getLunar().getYearInGanZhi();
  } catch (e) {
    return currentEraName;
  }
});

// 样式计算
const axisStyle = computed(() => {
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  return { transform: `translate(-50%, -50%) translateX(${scrollOffset.value + offsetX}px)` };
});

const containerStyle = computed(() => {
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  return { transform: `translateX(${scrollOffset.value + offsetX}px)` };
});
const svgStyle = computed(() => {
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  return { transform: `translate(calc(50% + ${scrollOffset.value + offsetX}px), 50%)` };
});

// 事件处理
const handleMouseDown = (e) => {
  isDragging.value = true;
  startX.value = e.clientX;
  startScrollOffset.value = scrollOffset.value;
};

const handleMouseMove = (e) => {
  if (!isDragging.value) return;
  const newOffset = startScrollOffset.value + (e.clientX - startX.value);
  scrollOffset.value = clampScroll(newOffset);
};
const clampScroll = (val) => {
  if (monthBlocks.value.length === 0) return val;
  const boxWidth = timelineBox.value?.offsetWidth || 0;
  const halfW = boxWidth / 2;
  const firstBlock = monthBlocks.value[0];
  const lastBlock = monthBlocks.value[monthBlocks.value.length - 1];
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  const maxScroll = -halfW - firstBlock.x - offsetX;
  const minScroll = halfW - lastBlock.x - lastBlock.width - offsetX;
  return Math.max(minScroll, Math.min(maxScroll, val));
};
const isAtLeftEdge = computed(() => {
  if (monthBlocks.value.length === 0) return false;
  const boxWidth = timelineBox.value?.offsetWidth || 0;
  const halfW = boxWidth / 2;
  const firstBlock = monthBlocks.value[0];
  const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
  const maxScroll = -halfW - firstBlock.x - offsetX;
  return scrollOffset.value <= maxScroll + 5;
});

const handleMouseUp = () => { isDragging.value = false; };

const handleBackgroundClick = (e) => {
  if (isSelectorVisible.value && !e.target.closest('.create-entry-capsule')) {
    isSelectorVisible.value = false;
  }
};

const handleEntryClick = () => { isSelectorVisible.value = !isSelectorVisible.value; };

const openCreateDiary = (format) => {
  emit('open-create-diary', format);
  isSelectorVisible.value = false; // 修正变量名
};

const scrollToLatest = () => { scrollToEnd(); };
const scrollToEnd = () => {
  nextTick(() => {
    if (monthBlocks.value.length === 0) return;
    const boxWidth = timelineBox.value?.offsetWidth || 0;
    if (boxWidth === 0) return;
    const halfW = boxWidth / 2;
    const lastBlock = monthBlocks.value[monthBlocks.value.length - 1];
    const offsetX = diariesWithPosition.value.length > 0 ? -latestDiaryX.value : 0;
    const minScroll = halfW - lastBlock.x - lastBlock.width - offsetX;
    scrollOffset.value = minScroll + halfW * 0.3;
  });
};
watch(() => props.diaries, () => { scrollToEnd(); }, { immediate: true });
const MONTH_PADDING = 30;
const EXTRA_MONTHS = 3;
const buildMonthLayout = () => {
  if (!props.diaries || props.diaries.length === 0) return { layout: [], dateXMap: {} };
  const { monthsMap } = generateDateSequence();
  const sortedMonths = Array.from(monthsMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  let globalX = 0;
  const layout = [];
  const dateXMap = {};
  const firstMonthKey = sortedMonths[0][0];
  const firstYear = parseInt(firstMonthKey.split('-')[0]);
  const firstMonth = parseInt(firstMonthKey.split('-')[1]);
  for (let i = EXTRA_MONTHS - 1; i >= 0; i--) {
    let y = firstYear, m = firstMonth - i - 1;
    while (m < 0) { m += 12; y--; }
    const key = `${y}-${m}`;
    layout.push({ key, label: monthNames[m], x: globalX, width: MIN_MONTH_WIDTH });
    globalX += MIN_MONTH_WIDTH;
  }
  for (const [key, monthData] of sortedMonths) {
    const blockX = globalX;
    if (monthData.isEmpty) {
      layout.push({ key, label: monthNames[monthData.month], x: blockX, width: MIN_MONTH_WIDTH });
      globalX += MIN_MONTH_WIDTH;
      continue;
    }
    let localX = 0;
    let firstDiaryX = Infinity;
    let lastDiaryX = -Infinity;
    monthData.dates.forEach(dateInfo => {
      const x = globalX + localX + dateInfo.width / 2;
      dateXMap[dateInfo.date] = x;
      if (dateInfo.hasDiary) {
        firstDiaryX = Math.min(firstDiaryX, x);
        lastDiaryX = Math.max(lastDiaryX, x);
      }
      localX += dateInfo.width;
    });
    const contentWidth = lastDiaryX - firstDiaryX + W_DIARY + MONTH_PADDING * 2;
    const blockWidth = Math.max(contentWidth, monthData.totalWidth);
    layout.push({ key, label: monthNames[monthData.month], x: blockX, width: blockWidth });
    globalX += blockWidth;
  }
  const lastMonthKey = sortedMonths[sortedMonths.length - 1][0];
  const lastYear = parseInt(lastMonthKey.split('-')[0]);
  const lastMonthNum = parseInt(lastMonthKey.split('-')[1]) + 1;
  for (let i = 1; i <= EXTRA_MONTHS; i++) {
    let y = lastYear, m = lastMonthNum + i - 1;
    while (m > 11) { m -= 12; y++; }
    const key = `${y}-${m}`;
    layout.push({ key, label: monthNames[m], x: globalX, width: MIN_MONTH_WIDTH });
    globalX += MIN_MONTH_WIDTH;
  }
  return { layout, dateXMap };
};
const _layoutCache = computed(() => buildMonthLayout());
const monthBlocks = computed(() => _layoutCache.value.layout);
const sortedDiaryPoints = computed(() => {
  return [...diariesWithPosition.value].sort((a, b) => a.position.x - b.position.x);
});
const curvePath = computed(() => {
  const points = sortedDiaryPoints.value;
  if (points.length < 2) return '';
  const pts = points.map(p => ({ x: p.position.x, y: -p.position.y }));
  let path = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
});
const curveExtensionPath = computed(() => {
  const points = sortedDiaryPoints.value;
  if (points.length < 2) return '';
  const boxWidth = timelineBox.value?.offsetWidth || 1200;
  const lastPt = points[points.length - 1];
  const lastX = lastPt.position.x;
  const lastY = -lastPt.position.y;
  const extensionEndX = lastX + boxWidth * 0.5;
  const midX = lastX + (extensionEndX - lastX) * 0.4;
  return ` M ${lastX} ${lastY} C ${midX} ${lastY}, ${midX} 0, ${extensionEndX} 0`;
});
const svgViewBox = computed(() => {
  const points = sortedDiaryPoints.value;
  if (points.length === 0) return '0 0 100 100';
  const xs = points.map(p => p.position.x);
  const ys = points.map(p => Math.abs(p.position.y));
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  const boxWidth = timelineBox.value?.offsetWidth || 1200;
  const padding = 200;
  const viewMinX = minX - padding;
  const viewMaxX = maxX + boxWidth * 0.5 + padding;
  const viewMaxY = maxY + padding;
  return `${viewMinX} ${-viewMaxY} ${viewMaxX - viewMinX} ${viewMaxY * 2}`;
});

defineExpose({ scrollToLatest });
</script>
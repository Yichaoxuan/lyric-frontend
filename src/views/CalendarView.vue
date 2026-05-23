<template>
  <div class="calendar-view">
    <div class="calendar-left">
      <div class="year-header">
        <div class="gregorian-year">{{ currentDisplayYear }}年</div>
      </div>

      <div class="month-list" ref="monthListRef" @scroll="handleScroll">
        <div v-for="(month, index) in monthList" :key="index" class="month-item"
          :class="{ 'current-month': month.isCurrentMonth }" :data-year="month.year">
          <div class="month-header">
            <span class="month-name">{{ month.month }}月</span>
          </div>

          <div class="month-days">
            <div class="weekday-header">
              <span v-for="day in weekDays" :key="day" class="weekday">{{ day }}</span>
            </div>
            <div class="days-grid">
              <span v-for="(day, dayIndex) in month.days" :key="dayIndex" class="day-cell" :class="{
                'empty': day.isEmpty,
                'today': day.isToday,
                'selected': selectedDate === day.date,
                'has-diary': day.hasDiary
              }" @click="handleDayClick(day)">
                <span class="day-solar">{{ day.day }}</span>
                <span v-if="day.hasDiary" class="diary-indicator"></span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="calendar-right">
      <div class="diary-full-view">
        <header class="view-header">
          <div class="header-left">
            <h2>{{ selectedDate }}</h2>
          </div>
          <div class="header-right" v-if="currentDiary || (selectedDiaries.length === 1)">
            <button class="action-btn edit-btn" @click="handleEditDiary" title="编辑日记">
              <font-awesome-icon :icon="['fas', 'pen']" />
              <span>编辑</span>
            </button>
            <button class="action-btn delete-btn" @click="handleDeleteDiary" title="删除日记">
              <font-awesome-icon :icon="['fas', 'trash']" />
              <span>删除</span>
            </button>
          </div>
        </header>

        <div v-if="diaryLoading" class="loading-state">
          <div class="spinner-container">
            <div class="loading-spinner"></div>
            <p>正在翻阅笔录...</p>
          </div>
        </div>

        <div v-else-if="selectedDiaries.length > 0" class="diary-article-container">
          <!-- 日记列表模式：只有在多篇日记且未选择具体日记时显示 -->
          <div v-if="!selectedDiaryId && selectedDiaries.length > 1" class="diary-list">
            <div v-for="diary in selectedDiaries" :key="diary.id" class="diary-list-item"
              @click="selectDiary(diary.id)">
              <div class="diary-list-header">
                <h3 class="diary-list-title">{{ diary.title || '无标题日记' }}</h3>
                <span class="diary-list-toggle">
                  <font-awesome-icon :icon="['fas', 'chevron-right']" />
                </span>
              </div>
              <div class="diary-list-meta">
                <span class="meta-item compact">
                  <font-awesome-icon :icon="getEditorIcon(diary.contentType)" />
                  {{ getContentTypeName(diary.contentType) }}
                </span>
                <span class="meta-item compact" v-if="diary.wordCount">
                  <font-awesome-icon :icon="['fas', 'file-alt']" />
                  {{ diary.wordCount }} 字
                </span>
                <span class="meta-item compact emotion-level" v-if="diary.emotionalLevel">
                  <span class="emotion-dots">{{ getEmotionDots(diary.emotionalLevel) }}</span>
                </span>
              </div>
            </div>
          </div>

          <!-- 日记详情模式：已选择日记或只有一篇日记时显示 -->
          <div v-else class="diary-detail">
            <button v-if="selectedDiaries.length > 1" class="back-btn" @click="backToDiaryList">
              <font-awesome-icon :icon="['fas', 'arrow-left']" />
              <span>返回列表</span>
            </button>

            <article class="diary-article">
              <h1 class="article-title">{{ currentDiary?.title || '无标题日记' }}</h1>

              <div class="article-meta">
                <!-- 编辑器类型 -->
                <span class="meta-item" :title="getContentTypeName(currentDiary?.contentType)">
                  <font-awesome-icon :icon="getEditorIcon(currentDiary?.contentType)" />
                  {{ getContentTypeName(currentDiary?.contentType) }}
                </span>

                <!-- 字数 -->
                <span class="meta-item" v-if="currentDiary?.wordCount" title="字数">
                  <font-awesome-icon :icon="['fas', 'file-alt']" />
                  {{ currentDiary.wordCount }} 字
                </span>

                <!-- 写作时长 -->
                <span class="meta-item" v-if="currentDiary?.writingDuration"
                  :title="formatDuration(currentDiary?.writingDuration)">
                  <font-awesome-icon :icon="['fas', 'hourglass-half']" />
                  {{ formatDuration(currentDiary?.writingDuration) }}
                </span>

                <!-- 图形化情绪等级 -->
                <span class="meta-item emotion-level" v-if="currentDiary?.emotionalLevel"
                  :title="getEmotionLabel(currentDiary?.emotionalLevel)">
                  <span class="emotion-dots">{{ getEmotionDots(currentDiary?.emotionalLevel) }}</span>
                  {{ getEmotionLabel(currentDiary?.emotionalLevel) }}
                </span>

                <!-- 天气信息 -->
                <span class="meta-item weather-info"
                  v-if="currentDiary?.weatherCondition || (currentDiary?.tempMax && currentDiary?.tempMin)">
                  <i :class="getWeatherIconClass()"></i>
                  <span class="weather-condition">{{ currentDiary?.weatherCondition }}</span>
                  <span class="weather-temp" v-if="currentDiary?.tempMax && currentDiary?.tempMin">{{
                    Math.round(currentDiary.tempMin) }}°~{{ Math.round(currentDiary.tempMax) }}°</span>
                </span>

                <!-- 标签 -->
                <span class="meta-item tags" v-if="currentDiary?.tags && currentDiary.tags.length > 0" title="标签">
                  <font-awesome-icon :icon="['fas', 'tags']" />
                  <span class="tag-list">
                    <span v-for="tag in currentDiary.tags.slice(0, 3)" :key="tag.id" class="meta-tag"
                      :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }">
                      {{ tag.name }}
                    </span>
                    <span v-if="currentDiary.tags.length > 3" class="tag-more">+{{ currentDiary.tags.length - 3
                    }}</span>
                  </span>
                </span>

                <!-- 地点 -->
                <span class="meta-item locations" v-if="currentDiary?.locations && currentDiary.locations.length > 0"
                  title="地点">
                  <font-awesome-icon :icon="['fas', 'map-marker-alt']" />
                  <span class="location-list">
                    <span v-for="location in currentDiary.locations.slice(0, 2)" :key="location?.id || index"
                      class="meta-location">
                      {{ location?.name }}
                    </span>
                    <span v-if="currentDiary.locations.length > 2" class="location-more">+{{
                      currentDiary.locations.length - 2 }}</span>
                  </span>
                </span>

              </div>

              <div class="article-content" v-html="formattedContent"></div>
            </article>
          </div>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon">📜</div>
          <p>这一天没有留下文字</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from 'vue';
import axios from 'axios';

const emit = defineEmits(['edit-diary', 'delete-diary']);

const monthList = ref([]);
const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
const monthListRef = ref(null);

const today = new Date();
const todayStr = today.toISOString().split('T')[0];
const selectedDate = ref(todayStr);
const currentDisplayYear = ref(today.getFullYear());
const selectedDiaries = ref([]);
const diaryLoading = ref(false);
const selectedDiaryId = ref(null);

const currentDiary = computed(() => {
  if (!selectedDiaryId.value) return null;
  return selectedDiaries.value.find(d => d.id === selectedDiaryId.value) || null;
});
const formattedContent = computed(() => {
  const content = currentDiary.value?.content;
  if (!content) return '';
  let html = content;
  const imgUrlPattern = /(https?:\/\/[^\s<>"']+\.(?:jpg|jpeg|png|gif|webp|svg|bmp))(?![^<]*<\/a>)/gi;
  html = html.replace(imgUrlPattern, '<img src="$1" style="max-width:100%;border-radius:8px;margin:8px 0;" />');
  const mdImgPattern = /!\[([^\]]*)\]\(([^)]+)\)/g;
  html = html.replace(mdImgPattern, '<img src="$2" alt="$1" style="max-width:100%;border-radius:8px;margin:8px 0;" />');
  return html;
});

const handleScroll = () => {
  if (!monthListRef.value) return;
  const container = monthListRef.value;
  const children = container.querySelectorAll('.month-item');
  const baseline = container.getBoundingClientRect().top + 120;

  for (let item of children) {
    const rect = item.getBoundingClientRect();
    if (rect.top <= baseline && rect.bottom >= baseline) {
      const year = parseInt(item.getAttribute('data-year'));
      if (year && currentDisplayYear.value !== year) {
        currentDisplayYear.value = year;
      }
      break;
    }
  }
};

const handleDayClick = async (day) => {
  if (day.isEmpty) return;
  selectedDate.value = day.date;
  selectedDiaryId.value = null;
  await fetchDiariesByDate(day.date);

  if (selectedDiaries.value.length === 1) {
    selectedDiaryId.value = selectedDiaries.value[0].id;
  }
};

const selectDiary = (diaryId) => {
  selectedDiaryId.value = diaryId;
};

const backToDiaryList = () => {
  selectedDiaryId.value = null;
};

const fetchEarliestDiaryDate = async () => {
  try {
    const response = await axios.get('/diary/getEarliestDiaryDate');
    return response.data.data;
  } catch {
    return null;
  }
};

const fetchDiariesByMonth = async (year, month) => {
  try {
    const response = await axios.get('/diary/queryDiariesByMonth', {
      params: { year, month }
    });
    return response.data.data.map(d => d.diaryDate);
  } catch {
    return [];
  }
};

const fetchDiariesByDate = async (date) => {
  diaryLoading.value = true;
  await new Promise(resolve => setTimeout(resolve, 600));
  try {
    const response = await axios.get('/diary/queryDiariesByDate', {
      params: { date }
    });
    const diaries = response.data.data || [];

    // 为每篇日记获取标签和地点
    for (const diary of diaries) {
      try {
        // 获取主题标签（排除情绪标签）
        const tagsResponse = await axios.get(`/tag/base/queryByDiaryId?diaryId=${diary.id}`);
        const allTags = tagsResponse.data.data || [];
        // 过滤出主题标签（tagType 为 THEME 或者没有 tagType 字段）
        diary.tags = allTags.filter(tag => !tag.tagType || tag.tagType === 'THEME');

        // 获取地点
        const locationsResponse = await axios.get(`/tag/location/queryByDiaryId?diaryId=${diary.id}`);
        diary.locations = locationsResponse.data.data || [];

        // 获取天气信息
        const weatherResponse = await axios.get(`/weather/queryByDiaryId?diaryId=${diary.id}`);
        if (weatherResponse.data && weatherResponse.data.data && weatherResponse.data.data.length > 0) {
          const weatherInfo = weatherResponse.data.data[0];
          diary.weatherIcon = weatherInfo.weatherIcon;
          diary.weatherCondition = weatherInfo.weatherCondition;
          diary.tempMax = weatherInfo.tempMax;
          diary.tempMin = weatherInfo.tempMin;
        }
      } catch (error) {
        console.error(`获取日记${diary.id}的标签或地点失败:`, error);
        diary.tags = [];
        diary.locations = [];
      }
    }

    selectedDiaries.value = diaries;
  } catch {
    selectedDiaries.value = [];
  } finally {
    diaryLoading.value = false;
  }
};

const calculateLunarMonth = async (year, month) => {
  const firstDayDate = new Date(year, month - 1, 1);
  const lastDate = new Date(year, month, 0).getDate();
  const diaryDates = await fetchDiariesByMonth(year, month);

  const days = [];
  const firstDayOfWeek = firstDayDate.getDay();

  for (let i = 0; i < firstDayOfWeek; i++) {
    days.push({ isEmpty: true });
  }

  for (let d = 1; d <= lastDate; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    days.push({
      day: d.toString(),
      isEmpty: false,
      isToday: dateStr === todayStr,
      hasDiary: diaryDates.includes(dateStr),
      date: dateStr,
      lunarStr: ''
    });
  }

  return {
    year,
    month,
    days
  };
};

const generateMonthList = async () => {
  const earliestStr = await fetchEarliestDiaryDate();
  const start = earliestStr ? new Date(earliestStr) : new Date();
  let [cY, cM] = [start.getFullYear(), start.getMonth() + 1];

  const end = new Date();
  end.setMonth(end.getMonth() + 3);
  const [eY, eM] = [end.getFullYear(), end.getMonth() + 1];

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1;

  const months = [];
  while (cY < eY || (cY === eY && cM <= eM)) {
    const monthData = await calculateLunarMonth(cY, cM);
    // 标记当前月份
    monthData.isCurrentMonth = (cY === todayYear && cM === todayMonth);
    months.push(monthData);
    cM++;
    if (cM > 12) {
      cM = 1;
      cY++;
    }
  }
  monthList.value = months;

  await nextTick();
  // 滚动到当前月份
  const currentMonthElement = monthListRef.value.querySelector('.current-month');
  if (currentMonthElement) {
    currentMonthElement.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
};

const getContentTypeName = (type) => {
  return { 'DIARY': '日记', 'ARTICLE': '文章', 'NOTE': '笔记', 'MARKDOWN': 'Markdown', 'RICH_TEXT': '富文本' }[type] || type;
};

const getEditorIcon = (type) => {
  const iconMap = {
    'MARKDOWN': ['fas', 'file-alt'],
    'RICH_TEXT': ['fas', 'pen-fancy'],
    'DIARY': ['fas', 'book'],
    'ARTICLE': ['fas', 'newspaper'],
    'NOTE': ['fas', 'sticky-note']
  };
  return iconMap[type] || ['fas', 'file-alt'];
};

const formatDuration = (seconds) => {
  if (!seconds) return '';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes > 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}小时${mins}分钟`;
  }
  return `${minutes}分钟${secs}秒`;
};

const getEmotionDots = (level) => {
  // 图形化情绪等级：用圆点表示 -5 到 5 级
  // 负数显示空心圆，正数显示实心圆
  if (!level || level === 0) return '○';
  const absLevel = Math.abs(level);
  const validLevel = Math.max(1, Math.min(5, absLevel));
  if (level > 0) {
    // 正面情绪：实心圆
    return '●'.repeat(validLevel) + '○'.repeat(5 - validLevel);
  } else {
    // 负面情绪：空心圆
    return '○'.repeat(validLevel) + '●'.repeat(5 - validLevel);
  }
};

const getEmotionLabel = (level) => {
  if (!level || level === 0) return '平静';
  const labels = {
    '-5': '极差',
    '-4': '很差',
    '-3': '较差',
    '-2': '稍差',
    '-1': '略差',
    '1': '略好',
    '2': '稍好',
    '3': '较好',
    '4': '很好',
    '5': '极佳'
  };
  return labels[level.toString()] || '';
};

const getRandomColor = (id) => {
  const colors = ['#2A9D8F', '#264653', '#E9C46A', '#F4A261', '#E76F51', '#6A82FB', '#FC5C7D'];
  return colors[id % colors.length] || '#2A9D8F';
};

const getWeatherIconClass = () => {
  const weatherIcon = currentDiary.value?.weatherIcon;
  if (weatherIcon) {
    return `qi-${weatherIcon}`;
  }
  return 'qi-100';
};

const formatDateTime = (dt) => {
  return dt ? dt.replace('T', ' ').substring(0, 16) : '';
};

const handleEditDiary = () => {
  const diaryToEdit = currentDiary.value || (selectedDiaries.value.length === 1 ? selectedDiaries.value[0] : null);
  if (diaryToEdit) {
    emit('edit-diary', diaryToEdit);
  }
};

const handleDeleteDiary = () => {
  const diaryToDelete = currentDiary.value || (selectedDiaries.value.length === 1 ? selectedDiaries.value[0] : null);
  if (diaryToDelete) {
    emit('delete-diary', diaryToDelete.id);
  }
};

const refreshCalendarRight = async () => {
  await fetchDiariesByDate(selectedDate.value);
  selectedDiaryId.value = null;
  if (selectedDiaries.value.length === 1) {
    selectedDiaryId.value = selectedDiaries.value[0].id;
  }
};

defineExpose({
  refreshCalendarRight
});

onMounted(async () => {
  await generateMonthList();
  selectedDate.value = todayStr;
  await fetchDiariesByDate(todayStr);

  if (selectedDiaries.value.length === 1) {
    selectedDiaryId.value = selectedDiaries.value[0].id;
  }
});
</script>

<style scoped>
.calendar-view {
  display: flex;
  gap: 24px;
  height: 100%;
  height: 100%;
  padding: 24px;
  background: linear-gradient(135deg, #faf8f5 0%, #f5f2ed 100%);
  box-sizing: border-box;
}

.calendar-left {
  width: 380px;
  background: linear-gradient(160deg, #2A9D8F 0%, #264653 100%);
  background: linear-gradient(160deg, #2A9D8F 0%, #264653 100%);
  border-radius: 28px;
  display: flex;
  flex-direction: column;
  color: white;
  overflow: hidden;
  box-shadow:
    0 10px 30px rgba(42, 157, 143, 0.25),
    0 4px 12px rgba(38, 70, 83, 0.2);
}

.year-header {
  padding: 32px 28px 12px;
}

.gregorian-year {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: -1px;
}

.month-header {
  margin-bottom: 18px;
  font-weight: 700;
  font-size: 18px;
}

.month-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px 24px 30px;
  scroll-behavior: smooth;
  scrollbar-width: none;
}

.month-list::-webkit-scrollbar {
  display: none;
}

.month-item {
  margin-bottom: 32px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 16px;
}

.weekday-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  margin-bottom: 12px;
  opacity: 0.7;
  font-size: 12px;
  font-weight: 600;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.day-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 12px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  position: relative;
}

.day-cell:hover:not(.empty) {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}

.day-cell.selected {
  background: white !important;
  color: #fc5c7d;
  transform: scale(1.1);
  font-weight: 800;
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.day-cell.today {
  border: 2px solid rgba(255, 255, 255, 0.8);
}

.day-cell.has-diary {
  background: rgba(255, 255, 255, 0.15);
}

.day-cell.has-diary::after {
  content: '';
  position: absolute;
  bottom: 6px;
  width: 4px;
  height: 4px;
  background: #2A9D8F;
  border-radius: 50%;
}

.day-cell.has-diary {
  background: rgba(255, 255, 255, 0.15);
}

.day-cell.has-diary::after {
  content: '';
  position: absolute;
  bottom: 6px;
  width: 4px;
  height: 4px;
  background: #2A9D8F;
  border-radius: 50%;
}

.day-solar {
  font-size: 14px;
}

.calendar-right {
  flex: 1;
  background: linear-gradient(180deg, #fffcf7 0%, #fdfaf6 50%, #f9f6f0 100%);
  border-radius: 28px;
  box-shadow:
    0 4px 6px rgba(139, 109, 71, 0.03),
    0 10px 40px rgba(139, 109, 71, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  overflow: hidden;
}

.diary-full-view {
  height: 100%;
  padding: 50px 60px;
  overflow-y: auto;
  box-sizing: border-box;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 40px;
}

.header-left h2 {
  font-size: 40px;
  color: #1e293b;
  margin: 0;
  font-weight: 800;
}

.header-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f1f5f9;
  color: #475569;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-btn:active {
  transform: translateY(0);
}

.action-btn font-awesome-icon {
  font-size: 16px;
}

.edit-btn {
  background: linear-gradient(135deg, #2A9D8F 0%, #264653 100%);
  color: white;
}

.edit-btn:hover {
  background: linear-gradient(135deg, #2A9D8F 0%, #264653 100%);
  box-shadow: 0 4px 12px rgba(42, 157, 143, 0.3);
}

.delete-btn {
  background: linear-gradient(135deg, #E76F51 0%, #E9C46A 100%);
  color: white;
}

.delete-btn:hover {
  background: linear-gradient(135deg, #E76F51 0%, #E9C46A 100%);
  box-shadow: 0 4px 12px rgba(231, 111, 81, 0.3);
}

.diary-article {
  margin-bottom: 80px;
  animation: fadeIn 0.6s ease;
}

.article-title {
  font-size: 32px;
  color: #0f172a;
  margin-bottom: 20px;
  line-height: 1.25;
  font-weight: 700;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  color: #64748b;
  font-size: 15px;
  margin-bottom: 24px;
  align-items: center;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(100, 116, 139, 0.08);
  padding: 6px 12px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.meta-item:hover {
  background: rgba(100, 116, 139, 0.12);
}

.meta-item font-awesome-icon {
  font-size: 14px;
  color: #2A9D8F;
}

/* 情绪等级 */
.emotion-level {
  gap: 8px;
}

.emotion-dots {
  font-size: 12px;
  letter-spacing: 2px;
  color: #2A9D8F;
}

/* 标签列表 */
.tags {
  gap: 8px;
}

.tag-list {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.meta-tag {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 13px;
  color: white;
  font-weight: 500;
  white-space: nowrap;
}

.tag-more {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
}

/* 地点列表 */
.locations {
  gap: 8px;
}

.location-list {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.meta-location {
  padding: 3px 10px;
  border-radius: 8px;
  font-size: 13px;
  color: #64748b;
  background: rgba(100, 116, 139, 0.1);
  white-space: nowrap;
}

.location-more {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
}

.weather-info {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.weather-info i {
  font-size: 16px;
  color: #5a9fd4;
}

.weather-condition {
  color: #5a9fd4;
  font-weight: 500;
}

.weather-temp {
  color: #ff6b35;
  font-weight: 600;
}

.meta-delete-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  color: #94a3b8;
  font-size: 14px;
  margin-left: auto;
  transition: all 0.2s ease;
}

.meta-delete-btn:hover {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
}

.article-content {
  font-size: 18px;
  line-height: 1.9;
  color: #334155;
  white-space: pre-wrap;
  letter-spacing: 0.01em;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60%;
}

.spinner-container {
  text-align: center;
  color: #94a3b8;
}

.loading-spinner {
  width: 45px;
  height: 45px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #6a82fb;
  border-radius: 50%;
  margin: 0 auto 16px;
  animation: spin 1s cubic-bezier(0.5, 0.1, 0.4, 0.9) infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.empty-state {
  text-align: center;
  margin-top: 120px;
  color: #cbd5e1;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 24px;
  opacity: 0.5;
}

/* 日记列表样式 */
.diary-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.diary-list-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px 24px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.diary-list-item:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.diary-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.diary-list-title {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.diary-list-toggle {
  color: #94a3b8;
  font-size: 16px;
  transition: transform 0.3s ease;
}

.diary-list-item:hover .diary-list-toggle {
  transform: translateX(4px);
  color: #2A9D8F;
}

.diary-list-meta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.meta-item.compact {
  background: rgba(100, 116, 139, 0.06);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: #64748b;
  gap: 5px;
}

.meta-item.compact font-awesome-icon {
  font-size: 12px;
  color: #2A9D8F;
}

/* 日记详情样式 */
.diary-detail {
  animation: fadeIn 0.4s ease;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: transparent;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  margin-bottom: 24px;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #2A9D8F;
  transform: translateX(-4px);
}

.back-btn font-awesome-icon {
  font-size: 14px;
}

/* 日记列表样式 */
.diary-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.diary-list-item {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px 24px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.diary-list-item:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.diary-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.diary-list-title {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.diary-list-toggle {
  color: #94a3b8;
  font-size: 16px;
  transition: transform 0.3s ease;
}

.diary-list-item:hover .diary-list-toggle {
  transform: translateX(4px);
  color: #2A9D8F;
}

.diary-list-meta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.meta-item.compact {
  background: rgba(100, 116, 139, 0.06);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: #64748b;
  gap: 5px;
}

.meta-item.compact font-awesome-icon {
  font-size: 12px;
  color: #2A9D8F;
}

/* 日记详情样式 */
.diary-detail {
  animation: fadeIn 0.4s ease;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: transparent;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  margin-bottom: 24px;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: #2A9D8F;
  transform: translateX(-4px);
}

.back-btn font-awesome-icon {
  font-size: 14px;
}

@media (max-width: 1024px) {
  .calendar-view {
    flex-direction: column;
    height: auto;
  }

  .calendar-left {
    width: 100%;
    height: 500px;
  }
}
</style>

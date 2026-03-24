<template>
  <div class="calendar-view">
    <div class="calendar-left">
      <div class="year-header">
        <div class="gregorian-year">{{ currentDisplayYear }}年</div>
        <div class="era-year" v-if="displayEraName">{{ displayEraName }}</div>
      </div>

      <div class="month-list" ref="monthListRef" @scroll="handleScroll">
        <div 
          v-for="(month, index) in monthList" 
          :key="index" 
          class="month-item"
          :class="{ 'current-month': month.isCurrentMonth }"
          :data-year="month.year"
        >
          <div class="month-header">
            <span class="month-name">{{ month.month }}月</span>
            <span class="month-lunar">{{ month.lunarMonth }}</span>
          </div>
          
          <div class="month-days">
            <div class="weekday-header">
              <span v-for="day in weekDays" :key="day" class="weekday">{{ day }}</span>
            </div>
            <div class="days-grid">
              <span 
                v-for="(day, dayIndex) in month.days" 
                :key="dayIndex" 
                class="day-cell"
                :class="{
                  'empty': day.isEmpty,
                  'today': day.isToday,
                  'selected': selectedDate === day.date
                }"
                @click="handleDayClick(day)"
              >
                <span class="day-solar">{{ day.day }}</span>
                <span class="day-lunar">{{ day.lunar }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="calendar-right">
      <div class="diary-full-view">
        <header class="view-header">
          <h2>{{ selectedDate }}</h2>
          <p class="lunar-info" v-if="selectedDateLunar">{{ selectedDateLunar }}</p>
        </header>

        <div v-if="diaryLoading" class="loading-state">
          <div class="spinner-container">
            <div class="loading-spinner"></div>
            <p>正在翻阅笔录...</p>
          </div>
        </div>

        <div v-else-if="selectedDiaries.length > 0" class="diary-article-container">
          <article v-for="diary in selectedDiaries" :key="diary.id" class="diary-article">
            <h1 class="article-title">{{ diary.title || '无标题日记' }}</h1>

            <div class="article-meta">
              <span class="meta-item">🕒 {{ formatDateTime(diary.writingStartTime) }}</span>
              <span class="meta-item">🏷️ {{ getContentTypeName(diary.contentType) }}</span>
              <span class="meta-item" v-if="diary.wordCount">📝 {{ diary.wordCount }} 字</span>
            </div>

            <div class="article-content">
              {{ diary.content }}
            </div>
          </article>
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
import { Solar, Lunar } from 'lunar-javascript';
import axios from 'axios';

const monthList = ref([]);
const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
const monthListRef = ref(null);

const today = new Date();
const todayStr = today.toISOString().split('T')[0];
const selectedDate = ref(todayStr);
const selectedDateLunar = ref('');
const currentDisplayYear = ref(today.getFullYear());
const selectedDiaries = ref([]);
const diaryLoading = ref(false);

const displayEraName = computed(() => {
  const lunar = Lunar.fromDate(new Date(currentDisplayYear.value, 6, 1));
  return `${lunar.getYearInGanZhi()}年 · ${lunar.getYearShengXiao()}年`;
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
  selectedDateLunar.value = day.lunarStr;
  await fetchDiariesByDate(day.date);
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
    selectedDiaries.value = response.data.data || [];
  } catch {
    selectedDiaries.value = [];
  } finally {
    diaryLoading.value = false;
  }
};

const calculateLunarMonth = async (year, month) => {
  const firstDay = Solar.fromYmd(year, month, 1);
  const lastDate = new Date(year, month, 0).getDate();
  const diaryDates = await fetchDiariesByMonth(year, month);

  const days = [];
  const firstDayOfWeek = firstDay.getWeek();
  
  for (let i = 0; i < firstDayOfWeek; i++) {
    days.push({ isEmpty: true });
  }

  for (let d = 1; d <= lastDate; d++) {
    const solarDate = Solar.fromYmd(year, month, d);
    const lunarDate = solarDate.getLunar();
    const dateStr = solarDate.toYmd();

    days.push({
      day: d.toString(),
      lunar: lunarDate.getDayInChinese(),
      isEmpty: false,
      isToday: dateStr === todayStr,
      date: dateStr,
      lunarStr: lunarDate.toString()
    });
  }
  
  return { 
    year, 
    month, 
    lunarMonth: firstDay.getLunar().getMonthInChinese() + '月',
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

  const months = [];
  while (cY < eY || (cY === eY && cM <= eM)) {
    months.push(await calculateLunarMonth(cY, cM));
    cM++; 
    if (cM > 12) { 
      cM = 1; 
      cY++; 
    }
  }
  monthList.value = months;

  await nextTick();
  const current = monthListRef.value.querySelector('.current-month') || 
                  monthListRef.value.lastElementChild;
  if (current) {
    current.scrollIntoView({ block: 'start' });
  }
};

const getContentTypeName = (type) => {
  return { 'DIARY': '日记', 'ARTICLE': '文章', 'NOTE': '笔记' }[type] || type;
};

const formatDateTime = (dt) => {
  return dt ? dt.replace('T', ' ').substring(0, 16) : '';
};

onMounted(async () => {
  await generateMonthList();
  const s = Solar.fromDate(new Date());
  selectedDateLunar.value = s.getLunar().toString();
  await fetchDiariesByDate(todayStr);
});
</script>

<style scoped>
.calendar-view {
  display: flex;
  gap: 24px;
  height: 100vh;
  padding: 24px;
  background: #f4f7f9;
  box-sizing: border-box;
}

.calendar-left {
  width: 380px;
  background: linear-gradient(160deg, #6a82fb 0%, #fc5c7d 100%);
  border-radius: 28px;
  display: flex;
  flex-direction: column;
  color: white;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(106, 130, 251, 0.3);
}

.year-header {
  padding: 32px 28px 12px;
}

.gregorian-year {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: -1px;
}

.era-year {
  font-size: 15px;
  opacity: 0.85;
  margin-top: 4px;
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

.month-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 18px;
  font-weight: 700;
  font-size: 18px;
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

.day-solar {
  font-size: 14px;
}

.day-lunar {
  font-size: 10px;
  opacity: 0.7;
  margin-top: 1px;
}

.calendar-right {
  flex: 1;
  background: white;
  border-radius: 28px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.diary-full-view {
  height: 100%;
  padding: 50px 60px;
  overflow-y: auto;
  box-sizing: border-box;
}

.view-header h2 {
  font-size: 40px;
  color: #1e293b;
  margin: 0;
  font-weight: 800;
}

.lunar-info {
  color: #94a3b8;
  font-size: 18px;
  margin: 12px 0 40px;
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

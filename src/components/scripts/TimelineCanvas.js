import { computed, ref } from 'vue';
import { Solar } from 'lunar-javascript';

export function useTimelineCanvas(props, emit) {
  const timelineBox = ref(null);
  const scrollOffset = ref(0);
  const isDragging = ref(false);
  const startX = ref(0);
  const startScrollOffset = ref(0);
  const isSelectorVisible = ref(false);
  const isEntryExpanded = ref(false);

  const W_DIARY = 160;
  const W_EMPTY = 12;
  const PX_PER_EMOTION_LEVEL = 50;
  const MIN_MONTH_WIDTH = 60;

  const hasDiaries = computed(() => {
    return props.diaries && props.diaries.length > 0;
  });

  const solar = Solar.fromDate(new Date());
  const lunar = solar.getLunar();
  const currentYear = solar.getYear();
  const currentEraName = lunar.getYearInGanZhi();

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

  const handleBackgroundClick = (e) => {
    if (isSelectorVisible.value) {
      const capsule = e.target.closest('.create-entry-capsule');
      if (!capsule) {
        isSelectorVisible.value = false;
      }
    }
  };

  const handleEntryClick = () => {
    isSelectorVisible.value = !isSelectorVisible.value;
  };

  const openCreateDiary = (format) => {
    emit('open-create-diary', format);
    isEntryExpanded.value = false;
  };

  const scrollToLatest = () => {
    scrollOffset.value = 0;
  };

  return {
    timelineBox,
    scrollOffset,
    isDragging,
    startX,
    startScrollOffset,
    isSelectorVisible,
    isEntryExpanded,
    hasDiaries,
    currentYear,
    currentEraName,
    parseDate,
    formatDate,
    addDays,
    getMonthKey,
    getMonthDisplayName,
    generateDateSequence,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleBackgroundClick,
    handleEntryClick,
    openCreateDiary,
    scrollToLatest
  };
}

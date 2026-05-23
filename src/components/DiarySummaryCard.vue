<template>
  <div class="diary-summary-card" :class="{ 'analyzing': !isAnalyzed }" :style="positionStyle"
    @click.stop="handleCardClick">
    <!-- 胶囊模式显示 -->
    <div class="capsule-view">
      <i :class="getWeatherIconClass()"></i>
      <span class="capsule-title">{{ message || diary.title }}</span>
      <button class="delete-btn" @click.stop="handleDelete" title="删除">
        <font-awesome-icon :icon="['fas', 'trash-alt']" />
      </button>
    </div>

    <!-- 卡片模式显示 -->
    <div class="card-view">
      <!-- 卡片头部 -->
      <div class="card-header">
        <div class="header-top">
          <i :class="getWeatherIconClass()"></i>
          <h3 class="diary-title">{{ diary.title }}</h3>
          <!-- 天气信息 -->
          <div class="weather-info" v-if="diary.weatherCondition || (diary.tempMax && diary.tempMin)">
            <span class="weather-condition">{{ diary.weatherCondition }}</span>
            <span class="weather-temp" v-if="diary.tempMax && diary.tempMin">{{ Math.round(diary.tempMin) }}°~{{
              Math.round(diary.tempMax) }}°</span>
          </div>
          <button class="delete-btn" @click.stop="handleDelete" title="删除">
            <font-awesome-icon :icon="['fas', 'trash-alt']" />
          </button>
        </div>
        <div class="header-bottom">
          <span class="diary-date">{{ diary.diaryDate }}</span>
          <!-- 主题标签堆叠显示在地点前面 -->
          <div class="theme-tags" v-if="getThemeTags().length > 0">
            <span v-for="tag in getThemeTags()" :key="tag.id" class="tag" :style="{ backgroundColor: tag.color }">{{
              tag.name }}</span>
          </div>
          <span class="diary-location">{{ getLocationName() }}</span>
        </div>
      </div>

      <!-- 卡片内容 -->
      <div class="card-content">
        <!-- 未分析时显示进度条 -->
        <div v-if="!isAnalyzed" class="analyzing-progress">
          <div class="progress-bar">
            <div class="progress-fill"></div>
          </div>
          <span class="progress-text">AI 分析中...</span>
        </div>
        <!-- 已分析时显示概要 -->
        <p v-else class="diary-summary">{{ diary.summary }}</p>
      </div>

      <!-- 卡片底部 -->
      <div class="card-footer">
        <div class="emotion-section">
          <!-- 使用后端获取的情绪图标 -->
          <span class="emotion-emoji">{{ getMoodIcon() }}</span>
          <div class="emotion-score">
            <div class="score-hearts">
              <span v-for="i in 11" :key="i" class="heart"
                :class="{ 'active': isHeartActive(i), 'positive': isPositiveScore(), 'negative': isNegativeScore() }">❤</span>
            </div>
            <span class="score-value">{{ getEmotionScore() }}</span>
          </div>
        </div>
        <span class="word-count">{{ diary.wordCount }} 字</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, computed } from 'vue';

// 定义组件属性
const props = defineProps({
  diary: {
    type: Object,
    required: true
  },
  message: {
    type: String,
    default: ''
  },
  position: {
    type: Object,
    default: () => ({ x: 0, y: 0 })
  }
});

// 计算位置样式
// 坐标原点 (0, 0) 在坐标轴中心
// y 轴正方向向上，负方向向下
const positionStyle = computed(() => {
  const { x, y } = props.position;
  // 将坐标转换为 CSS 位置
  // x 轴：从中心向右为正
  // y 轴：从中心向上为正（CSS 中需要取反）
  return {
    left: `calc(50% + ${x}px)`,
    top: `calc(50% - ${y}px)`
  };
});

// 定义事件
const emit = defineEmits(['delete', 'edit', 'view']);

const isAnalyzed = computed(() => props.diary.isAnalyzed === 1);

/**
 * 处理删除操作
 */
const handleDelete = () => {
  emit('delete', props.diary.id);
};

/**
 * 处理卡片点击
 */
const handleCardClick = () => {
  emit('view', props.diary);
};

/**
 * 获取天气图标类名（使用QWeather Icons）
 */
const getWeatherIconClass = () => {
  // 优先使用日记的weatherIcon属性
  const weatherIcon = props.diary.weatherIcon;
  if (weatherIcon) {
    return `qi-${weatherIcon}`;
  }
  // 如果weatherIcon为null或不存在，返回默认晴天图标
  return 'qi-100';
};

/**
 * 获取情绪图标（从后端获取）
 */
const getMoodIcon = () => {
  const score = props.diary.emotionalLevel || 0;
  if (score > 1) return '😊';
  if (score > 0) return '😐';
  if (score > -1) return '😕';
  return '😢';
};

/**
 * 获取情绪分数
 */
const getEmotionScore = () => {
  return props.diary.emotionalLevel || 0;
};

/**
 * 判断情绪分数是否为正
 */
const isPositiveScore = () => {
  return getEmotionScore() > 0;
};

/**
 * 判断情绪分数是否为负
 */
const isNegativeScore = () => {
  return getEmotionScore() < 0;
};

/**
 * 判断爱心是否激活
 */
const isHeartActive = (index) => {
  const score = getEmotionScore();
  const centerIndex = 6; // 第6个爱心是中心（0分）

  if (score > 0) {
    // 正分：激活从中心向右的爱心（索引6,7,8,9,10,11）
    return index >= centerIndex && index <= centerIndex + score;
  } else if (score < 0) {
    // 负分：激活从中心向左的爱心（索引6,5,4,3,2,1）
    return index <= centerIndex && index >= centerIndex + score;
  } else {
    // 零分：只激活中心爱心
    return index === centerIndex;
  }
};

/**
 * 获取主题标签
 */
const getThemeTags = () => {
  const tags = props.diary.tags || [];
  return tags.filter(tag => tag.tagType === 'THEME');
};

/**
 * 获取情绪标签
 */
const getMoodTags = () => {
  const tags = props.diary.tags || [];
  return tags.filter(tag => tag.tagType === 'MOOD');
};

/**
 * 获取地点名称
 */
const getLocationName = () => {
  const locations = props.diary.locations || [];

  if (locations.length > 0 && locations[0]) {
    return locations[0].name;
  }

  return '未知地点';
};
</script>

<style scoped>
.diary-summary-card {
  position: absolute;
  background: white;
  border-radius: 50px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 12px 20px;
  width: fit-content;
  max-width: 300px;
  transition: all 0.3s ease;
  cursor: pointer;
  overflow: hidden;
  height: 48px;
  display: flex;
  align-items: center;
  transform-origin: center;
  transform: translate(-50%, -50%);
}

/* 未分析状态 - 浅黄色背景 */
.diary-summary-card.analyzing {
  background: linear-gradient(135deg, #fff9e6 0%, #fffbf0 100%);
  border: 1px solid #ffe4a0;
}

.diary-summary-card:hover {
  height: 200px;
  width: 300px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translate(-50%, -50%) scale(1.05);
  z-index: 100;
}

/* 胶囊视图 */
.capsule-view {
  display: flex;
  align-items: center;
  gap: 10px;
  width: auto;
  transition: opacity 0.3s ease;
}

.diary-summary-card:hover .capsule-view {
  opacity: 0;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  padding: 12px 20px;
}

.capsule-view i {
  font-size: 18px;
}

.capsule-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 卡片视图 */
.card-view {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 20px;
  opacity: 0;
  transition: opacity 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.diary-summary-card:hover .card-view {
  opacity: 1;
}

.card-header {
  margin-bottom: 12px;
}

.header-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.header-top i {
  font-size: 20px;
}

.diary-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
  flex: 1;
}

.header-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.diary-date {
  font-size: 12px;
  color: #999;
}

.theme-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.diary-location {
  font-size: 12px;
  color: #999;
}

.weather-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}

.weather-condition {
  color: #5a9fd4;
}

.weather-temp {
  color: #ff6b35;
  font-weight: 500;
}

.card-content {
  flex: 1;
  margin-bottom: 12px;
}

.diary-summary {
  font-size: 14px;
  color: #666;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f0f0f0;
  padding-top: 12px;
}

.emotion-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.emotion-emoji {
  font-size: 18px;
}

.emotion-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-hearts {
  display: flex;
  gap: 2px;
}

.heart {
  font-size: 12px;
  color: #ddd;
  transition: color 0.2s ease;
}

.heart.active {
  color: #ff4757;
}

.heart.active.positive {
  color: #ff4757;
}

.heart.active.negative {
  color: #000;
}

.score-value {
  font-size: 12px;
  color: #666;
  min-width: 20px;
  text-align: center;
}

.word-count {
  font-size: 12px;
  color: #999;
}

.tag {
  font-size: 11px;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  white-space: nowrap;
}

/* 删除按钮样式 */
.delete-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: #999;
  font-size: 12px;
  flex-shrink: 0;
}

.delete-btn:hover {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
  transform: scale(1.1);
}

/* 胶囊视图中的删除按钮 */
.capsule-view .delete-btn {
  opacity: 0;
  transition: opacity 0.3s ease, transform 0.3s ease;
  transform: scale(0.8);
}

.diary-summary-card:hover .capsule-view .delete-btn {
  opacity: 0;
}

/* 卡片视图中的删除按钮 */
.card-view .delete-btn {
  opacity: 0;
  transition: opacity 0.3s ease, transform 0.3s ease;
  transform: scale(0.8);
}

.diary-summary-card:hover .card-view .delete-btn {
  opacity: 1;
  transform: scale(1);
  transition-delay: 0.2s;
}

/* 调整标题区域的布局 */
.header-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  justify-content: space-between;
}

.header-top h3.diary-title {
  flex: 1;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 调整胶囊视图的布局 */
.capsule-view {
  display: flex;
  align-items: center;
  gap: 10px;
  width: auto;
  transition: opacity 0.3s ease;
  justify-content: space-between;
}

.capsule-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* AI分析进度条 */
.analyzing-progress {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #f0e5cc;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  width: 30%;
  background: linear-gradient(90deg, #ffd93d, #ff9a3c, #ffd93d);
  border-radius: 3px;
  animation: progressMove 2s ease-in-out infinite;
}

@keyframes progressMove {
  0% {
    transform: translateX(-100%);
  }

  50% {
    transform: translateX(200%);
  }

  100% {
    transform: translateX(-100%);
  }
}

.progress-text {
  font-size: 12px;
  color: #b8941f;
  font-weight: 500;
}
</style>
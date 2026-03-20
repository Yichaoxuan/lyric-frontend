<template>
  <div class="diary-summary-card">
    <!-- 胶囊模式显示 -->
    <div class="capsule-view">
      <i :class="getWeatherIconClass()"></i>
      <span class="capsule-title">{{ diary.title }}</span>
    </div>
    
    <!-- 卡片模式显示 -->
    <div class="card-view">
      <!-- 卡片头部 -->
      <div class="card-header">
        <div class="header-top">
          <i :class="getWeatherIconClass()"></i>
          <h3 class="diary-title">{{ diary.title }}</h3>
        </div>
        <div class="header-bottom">
          <span class="diary-date">{{ diary.diaryDate }}</span>
          <!-- 主题标签堆叠显示在地点前面 -->
          <div class="theme-tags" v-if="getThemeTags().length > 0">
            <span 
              v-for="tag in getThemeTags()" 
              :key="tag.id"
              class="tag"
              :style="{ backgroundColor: tag.color }"
            >{{ tag.name }}</span>
          </div>
          <span class="diary-location">{{ getLocationName() }}</span>
        </div>
      </div>
      
      <!-- 卡片内容 -->
      <div class="card-content">
        <p class="diary-summary">{{ diary.summary }}</p>
      </div>
      
      <!-- 卡片底部 -->
      <div class="card-footer">
        <div class="emotion-section">
          <!-- 使用后端获取的情绪图标 -->
          <span class="emotion-emoji">{{ getMoodIcon() }}</span>
          <div class="emotion-score">
            <div class="score-hearts">
              <span 
                v-for="i in 11" 
                :key="i"
                class="heart" 
                :class="{ 'active': isHeartActive(i), 'positive': isPositiveScore(), 'negative': isNegativeScore() }"
              >❤</span>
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
import { defineProps } from 'vue';

// 定义组件属性
const props = defineProps({
  diary: {
    type: Object,
    required: true
  }
});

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
  const tags = props.diary.tags || [];
  const moodTags = tags.filter(tag => tag.tagType === 'MOOD');
  
  if (moodTags.length > 0) {
    return moodTags[0].icon || '😐';
  }
  
  const score = props.diary.emotionScore || 0;
  if (score > 1) return '😊';
  if (score > 0) return '😐';
  if (score > -1) return '😕';
  return '😢';
};

/**
 * 获取情绪分数
 */
const getEmotionScore = () => {
  const tags = props.diary.tags || [];
  const moodTags = tags.filter(tag => tag.tagType === 'MOOD');
  
  if (moodTags.length > 0) {
    return moodTags[0].level || 0;
  }
  return props.diary.emotionScore || 0;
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
  
  if (locations.length > 0) {
    return locations[0].name;
  }
  
  return '未知地点';
};
</script>

<style scoped>
.diary-summary-card {
  position: relative;
  background: white;
  border-radius: 50px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 12px 20px;
  width: fit-content;
  max-width: 300px;
  margin-right: 16px;
  transition: all 0.3s ease;
  cursor: pointer;
  overflow: hidden;
  height: 48px;
  display: flex;
  align-items: center;
  transform-origin: center;
}

.diary-summary-card:hover {
  height: 200px;
  width: 300px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: scale(1.05);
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
</style>
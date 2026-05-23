<template>
  <Teleport to="body">
    <div v-if="visible" class="diary-full-view-overlay" @click.self="handleClose">
      <div class="diary-full-view-modal">
        <header class="view-header">
          <div class="header-left">
            <h2>{{ displayDate }}</h2>
          </div>
          <button class="close-btn" @click="handleClose">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </header>

        <div class="diary-content-wrapper">
          <article class="diary-article" v-if="diary">
            <h1 class="article-title">{{ diary.title || '无标题日记' }}</h1>

            <div class="article-meta">
              <span class="meta-item" v-if="getContentTypeName(diary.contentType)">
                <font-awesome-icon :icon="getEditorIcon(diary.contentType)" />
                {{ getContentTypeName(diary.contentType) }}
              </span>

              <span class="meta-item" v-if="diary.wordCount">
                <font-awesome-icon :icon="['fas', 'file-alt']" />
                {{ diary.wordCount }} 字
              </span>

              <span class="meta-item emotion-level" v-if="diary.emotionalLevel">
                <span class="emotion-dots">{{ getEmotionDots(diary.emotionalLevel) }}</span>
                {{ getEmotionLabel(diary.emotionalLevel) }}
              </span>

              <span class="meta-item weather-info" v-if="diary.weatherCondition || (diary.tempMax && diary.tempMin)">
                <i :class="getWeatherIconClass()"></i>
                <span class="weather-condition">{{ diary.weatherCondition }}</span>
                <span class="weather-temp" v-if="diary.tempMax && diary.tempMin">{{ Math.round(diary.tempMin) }}°~{{
                  Math.round(diary.tempMax) }}°</span>
              </span>

              <span class="meta-item tags" v-if="diary.tags && diary.tags.length > 0">
                <font-awesome-icon :icon="['fas', 'tags']" />
                <span class="tag-list">
                  <span v-for="tag in diary.tags.slice(0, 3)" :key="tag.id" class="meta-tag"
                    :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }">
                    {{ tag.name }}
                  </span>
                  <span v-if="diary.tags.length > 3" class="tag-more">+{{ diary.tags.length - 3 }}</span>
                </span>
              </span>

              <span class="meta-item locations" v-if="uniqueLocations.length > 0">
                <font-awesome-icon :icon="['fas', 'map-marker-alt']" />
                <span class="location-list">
                  <span v-for="(location, index) in uniqueLocations.slice(0, 2)" :key="location.id || index"
                    class="meta-location">
                    {{ location.name }}
                  </span>
                  <span v-if="uniqueLocations.length > 2" class="location-more">+{{ uniqueLocations.length - 2 }}</span>
                </span>
              </span>

              <button class="meta-delete-btn" @click.stop="handleDelete" title="删除日记">
                <font-awesome-icon :icon="['fas', 'trash-alt']" />
              </button>
            </div>

            <div class="article-content" v-html="formattedContent"></div>
          </article>

          <div v-else class="empty-state">
            <span>暂无日记内容</span>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue';
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  diary: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'delete']);

const displayDate = computed(() => {
  if (!props.diary?.diaryDate) return '';
  const date = new Date(props.diary.diaryDate);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
});

const formattedContent = computed(() => {
  if (!props.diary?.content) return '';
  let html = props.diary.content;
  html = html.replace(/\n/g, '<br>');
  const imgUrlPattern = /(https?:\/\/[^\s<>"']+\.(?:jpg|jpeg|png|gif|webp|svg|bmp))(?![^<]*<\/a>)/gi;
  html = html.replace(imgUrlPattern, '<img src="$1" style="max-width:100%;border-radius:8px;margin:8px 0;" />');
  const mdImgPattern = /!\[([^\]]*)\]\(([^)]+)\)/g;
  html = html.replace(mdImgPattern, '<img src="$2" alt="$1" style="max-width:100%;border-radius:8px;margin:8px 0;" />');
  return html;
});

const uniqueLocations = computed(() => {
  if (!props.diary?.locations) return [];
  const seen = new Set();
  return props.diary.locations.filter(location => {
    if (!location || !location.name) return false;
    const city = location.name;
    if (seen.has(city)) return false;
    seen.add(city);
    return true;
  });
});

const handleClose = () => {
  emit('close');
};

const handleDelete = () => {
  emit('delete', props.diary?.id);
  emit('close');
};

const getContentTypeName = (type) => {
  const map = { 'DIARY': '日记', 'ARTICLE': '文章', 'NOTE': '笔记', 'MARKDOWN': 'Markdown', 'RICH_TEXT': '富文本' };
  return map[type] || type;
};

const getEditorIcon = (type) => {
  const map = {
    'MARKDOWN': ['fas', 'file-alt'],
    'RICH_TEXT': ['fas', 'pen-fancy'],
    'DIARY': ['fas', 'book'],
    'ARTICLE': ['fas', 'newspaper'],
    'NOTE': ['fas', 'sticky-note']
  };
  return map[type] || ['fas', 'file'];
};

const getEmotionDots = (level) => {
  const score = level || 0;
  if (score > 1) return '😊';
  if (score > 0) return '😐';
  if (score > -1) return '😕';
  return '😢';
};

const getEmotionLabel = (level) => {
  const score = level || 0;
  if (score > 1) return '开心';
  if (score > 0) return '平静';
  if (score > -1) return '低落';
  return '难过';
};

const getRandomColor = (id) => {
  const colors = ['#2A9D8F', '#26A69A', '#4DB6AC', '#80CBC4', '#B2DFDB', '#E0F2F1', '#009688', '#00796B'];
  return colors[id % colors.length];
};

const getWeatherIconClass = () => {
  const weatherIcon = props.diary?.weatherIcon;
  if (weatherIcon) {
    return `qi-${weatherIcon}`;
  }
  return 'qi-100';
};
</script>

<style scoped>
.diary-full-view-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(6px) saturate(1.1);
  -webkit-backdrop-filter: blur(6px) saturate(1.1);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.diary-full-view-modal {
  width: 90%;
  max-width: 800px;
  max-height: 85vh;
  background: linear-gradient(180deg, #fffcf7 0%, #fdfaf6 50%, #f9f6f0 100%);
  border-radius: 20px;
  box-shadow:
    0 20px 60px rgba(139, 109, 71, 0.2),
    0 8px 25px rgba(139, 109, 71, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: modalFadeIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid rgba(210, 190, 160, 0.2);
}

@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(20px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  background: linear-gradient(135deg, #f5efe6 0%, #e8dfd0 50%, #d9cfc1 100%);
  color: #3d3428;
  border-bottom: 1px solid rgba(210, 190, 160, 0.25);
}

.header-left h2 {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
}

.close-btn {
  background: rgba(139, 109, 71, 0.15);
  border: 1px solid rgba(210, 190, 160, 0.3);
  color: #6b5d4f;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 18px;
}

.close-btn:hover {
  background: rgba(139, 109, 71, 0.25);
  border-color: rgba(210, 190, 160, 0.5);
  transform: rotate(90deg);
}

.diary-content-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
}

.diary-article {
  background: linear-gradient(180deg, #ffffff 0%, #fefcf9 100%);
  border-radius: 16px;
  padding: 32px;
  box-shadow:
    0 4px 20px rgba(139, 109, 71, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(210, 190, 160, 0.15);
}

.article-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 20px 0;
  line-height: 1.3;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid #e8ecf1;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #666;
  background: #f8f9fa;
  padding: 6px 12px;
  border-radius: 20px;
}

.meta-item svg {
  font-size: 14px;
  color: #667eea;
}

.tag-list,
.location-list {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.meta-tag,
.meta-location {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.meta-location {
  color: #38b2ac;
  background-color: rgba(56, 178, 172, 0.1);
}

.tag-more,
.location-more {
  color: #999;
  font-size: 11px;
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
  border-radius: 20px;
  cursor: pointer;
  color: #999;
  font-size: 14px;
  margin-left: auto;
  transition: all 0.2s ease;
}

.meta-delete-btn:hover {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
}

.article-content {
  font-size: 16px;
  line-height: 1.8;
  color: #333;
  min-height: 200px;
}

.article-content:deep(p) {
  margin: 0 0 16px 0;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: #999;
  font-size: 16px;
}
</style>

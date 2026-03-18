<template>
  <footer class="app-footer">
    <div class="poetry-card" role="button" tabindex="0">
      <div class="poetry-content">
        <div class="poetry-text">
          <span>「</span>{{ poetry.content }}<span>」</span>
        </div>
        <div class="poetry-author">—— {{ poetry.author }}</div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// 诗词数据
const poetry = ref({
  content: '...',
  author: ''
});

/**
 * 获取今日诗词
 */
const getPoetry = () => {
  if (window.jinrishici) {
    window.jinrishici.load(function(result) {
      poetry.value.content = result.data.content;
      poetry.value.author = result.data.origin.author;
    });
  }
};

/**
 * 组件挂载时初始化诗词
 */
onMounted(() => {
  // 确保今日诗词脚本已加载
  if (typeof window.jinrishici === 'undefined') {
    // 动态加载今日诗词脚本
    const script = document.createElement('script');
    script.src = 'https://sdk.jinrishici.com/v2/browser/jinrishici.js';
    script.charset = 'utf-8';
    script.onload = getPoetry;
    document.head.appendChild(script);
  } else {
    // 脚本已加载，直接获取诗词
    getPoetry();
  }
});
</script>

<style scoped>
.app-footer {
  position: fixed;
  bottom: 20px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24px;
  z-index: 1000;
  pointer-events: none;
}

.poetry-card {
  position: relative;
  width: 100%;
  max-width: 800px;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 12px;
  padding: 12px 24px;
  background: transparent;
  pointer-events: auto;
}

.poetry-card:hover {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 16px 24px;
}

.poetry-content {
  text-align: center;
  transition: all 0.3s ease;
}

.poetry-text {
  font-size: 16px;
  color: #333;
  line-height: 1.5;
  display: block;
  margin-bottom: 8px;
}

.poetry-author {
  font-size: 14px;
  color: #666;
  font-style: italic;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  transform: translateY(10px);
  height: 0;
  overflow: hidden;
}

.poetry-card:hover .poetry-author {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  height: auto;
  margin-top: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-footer {
    bottom: 10px;
    padding: 0 16px;
  }
  
  .poetry-card {
    padding: 10px 16px;
  }
  
  .poetry-card:hover {
    padding: 14px 16px;
  }
  
  .poetry-text {
    font-size: 14px;
  }
  
  .poetry-author {
    font-size: 12px;
  }
}
</style>

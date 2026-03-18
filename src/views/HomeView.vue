<template>
  <div class="home-view">
    <!-- 顶部导航栏 -->
    <AppHeader />
    
    <!-- 主内容区 - 生命线占位 -->
    <div class="main-content">
      <div class="timeline-placeholder">
        <span>🌊 生命线即将呈现...</span>
      </div>
    </div>
    
    <!-- 底部诗词栏 -->
    <AppFooter />
  </div>
</template>

<script setup>
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
</script>

<style scoped>
.home-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #F9F7F5;
}

.timeline-placeholder {
  width: 100%;
  max-width: 1200px;
  height: 500px;
  background-color: #F5F5F5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.timeline-placeholder span {
  color: #999;
  font-size: 18px;
  font-weight: 400;
}
</style>

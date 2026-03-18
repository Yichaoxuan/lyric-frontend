<template>
  <div class="home-view">
    <!-- 顶部导航栏 -->
    <AppHeader />
    
    <!-- 生命线盒子 -->
    <div class="timeline-box">
      <span>🌊 生命线即将呈现...</span>
    </div>
    
    <!-- 底部诗词栏 -->
    <AppFooter />
    
    <!-- 悬浮球按钮 -->
    <FloatingActionButton />
  </div>
</template>

<script setup>
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
</script>

<style scoped>
.home-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.timeline-box {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #E8F5E9;
  min-height: calc(100vh - 64px);
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.timeline-box span {
  color: #999;
  font-size: 18px;
  font-weight: 400;
}
</style>

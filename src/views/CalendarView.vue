<template>
  <div class="calendar-view">
    <!-- 左侧：月历区域 -->
    <div class="calendar-left">
      <div class="calendar-content">
        <h3>📅 月历</h3>
        <p>月历视图即将呈现...</p>
      </div>
    </div>
    
    <!-- 右侧：日记列表区域 -->
    <div class="calendar-right">
      <div class="list-content">
        <h3>📝 日记列表</h3>
        <p>日记列表即将呈现...</p>
      </div>
    </div>
  </div>
</template>

<script setup>

</script>

<style scoped>
.calendar-view {
  flex: 1;
  display: flex;
  gap: 20px;
  height: 100%;
  max-height: calc(100vh - 104px);
  overflow: hidden;
  box-sizing: border-box;
}

/* 左侧月历区域 */
.calendar-left {
  width: 300px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.2);
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-sizing: border-box;
  flex-shrink: 0;
}

.calendar-content {
  text-align: center;
}

.calendar-content h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.calendar-content p {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

/* 右侧日记列表区域 */
.calendar-right {
  flex: 1;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(240, 147, 251, 0.2);
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-sizing: border-box;
  min-width: 0;
}

.list-content {
  text-align: center;
}

.list-content h3 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.list-content p {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .calendar-view {
    flex-direction: column;
    gap: 16px;
  }
  
  .calendar-left {
    width: 100%;
    height: 200px;
  }
  
  .calendar-right {
    flex: 1;
    min-height: 300px;
  }
}
</style>

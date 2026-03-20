<template>
  <div class="sidebar">
    <div class="sidebar-capsule">
      <div 
        v-for="item in menuItems" 
        :key="item.id"
        class="menu-item"
        @click="handleItemClick(item)"
      >
        <div class="icon-wrapper">
          <font-awesome-icon :icon="item.icon" />
        </div>
        <span class="item-text">{{ item.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const menuItems = ref([
  { id: 1, name: '主题', icon: ['fas', 'tags'] },
  { id: 2, name: '人物', icon: ['fas', 'users'] },
  { id: 3, name: '地点', icon: ['fas', 'map-marker-alt'] },
  { id: 4, name: '事件', icon: ['fas', 'calendar-alt'] }
]);

const handleItemClick = (item) => {
  console.log('点击了:', item.name);
};
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 100;
}

.sidebar-capsule {
  background: white;
  border-radius: 50px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 36px 12px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 48px;
  transition: width 0.3s ease;
  overflow: hidden;
}

.sidebar-capsule:hover {
  width: 140px;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 8px;
  border-radius: 20px;
  transition: background-color 0.2s ease;
  white-space: nowrap;
  position: relative;
}

.menu-item:hover {
  background-color: #f5f5f5;
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.icon-wrapper svg {
  font-size: 18px;
  color: #666;
}

.item-text {
  font-size: 14px;
  color: #333;
  opacity: 0;
  width: 0;
  overflow: hidden;
  transition: opacity 0.3s ease, width 0.3s ease;
}

.sidebar-capsule:hover .item-text {
  opacity: 1;
  width: auto;
  margin-left: 12px;
}
</style>

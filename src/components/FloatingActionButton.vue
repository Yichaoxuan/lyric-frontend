<template>
  <div class="fab-container">
    <!-- 展开的选项按钮 -->
    <div v-for="(option, index) in options" :key="option.id" class="fab-option-wrapper" :style="getWrapperStyle(index)">
      <button class="fab-option" :class="{ 'show': isOpen }" @click="handleOptionClick(option)">
        <font-awesome-icon :icon="['fas', option.icon]" />
        <span class="option-label">{{ option.label }}</span>
      </button>
    </div>

    <!-- 主悬浮球按钮 -->
    <button class="fab-main" @click="toggleFab" :class="{ 'is-open': isOpen }">
      <font-awesome-icon :icon="['fas', isOpen ? 'times' : 'plus']" class="fab-icon" />
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

// 悬浮球展开状态
const isOpen = ref(false);

// 选项配置
const options = [
  { id: 1, label: 'Markdown', icon: 'file-alt' },
  { id: 2, label: '富文本', icon: 'edit' },
  { id: 3, label: '草稿箱', icon: 'box' },
  { id: 4, label: '回收站', icon: 'trash-alt' },
  { id: 5, label: '批量导入/导出', icon: 'upload' }
];

/**
 * 切换悬浮球展开/收起状态
 */
const toggleFab = () => {
  isOpen.value = !isOpen.value;
};

const emit = defineEmits(['open-markdown', 'open-rich-text', 'open-draftbox', 'open-trashbox', 'open-batch-import']);

/**
 * 处理选项点击
 */
const handleOptionClick = (option) => {
  console.log('Clicked option:', option.label);
  isOpen.value = false;

  if (option.id === 1) {
    emit('open-markdown');
  } else if (option.id === 2) {
    emit('open-rich-text');
  } else if (option.id === 3) {
    emit('open-draftbox');
  } else if (option.id === 4) {
    emit('open-trashbox');
  } else if (option.id === 5) {
    emit('open-batch-import');
  }
};

/**
 * 计算包装器的位置样式（扇形分布）
 */
const getWrapperStyle = (index) => {
  const radius = 95; // 半径
  const totalAngle = 95; // 总角度 90 度
  const startAngle = 180; // 起始角度（从正左方开始，逆时针）
  const angleStep = totalAngle / (options.length - 1); // 每个选项之间的角度间隔
  const angle = startAngle + (index * angleStep);
  const radian = (angle * Math.PI) / 180;

  const x = Math.cos(radian) * radius;
  const y = Math.sin(radian) * radius;

  // 计算延迟时间，让选项依次展开
  const delay = index * 0.05;

  return {
    '--target-x': `${x}px`,
    '--target-y': `${y}px`,
    '--delay': `${delay}s`
  };
};
</script>

<style scoped>
.fab-container {
  position: fixed;
  bottom: 100px;
  right: 30px;
  z-index: 999;
}

/* 主悬浮球按钮 */
.fab-main {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2A9D8F, #26A69A);
  border: none;
  box-shadow: 0 4px 20px rgba(42, 157, 143, 0.4);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  position: relative;
  z-index: 2;
}

.fab-main:hover {
  transform: scale(1.1) rotate(90deg);
  box-shadow: 0 6px 25px rgba(42, 157, 143, 0.5);
}

.fab-main.is-open {
  transform: rotate(135deg);
  background: linear-gradient(135deg, #E76F51, #F4978E);
  box-shadow: 0 4px 20px rgba(231, 111, 81, 0.4);
}

.fab-icon {
  font-size: 24px;
  color: white;
  transition: transform 0.3s ease;
}

/* 选项包装器 */
.fab-option-wrapper {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 56px;
  height: 56px;
  z-index: 1;
}

/* 选项按钮 */
.fab-option {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: white;
  border: 2px solid rgba(42, 157, 143, 0.2);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: absolute;
  opacity: 0;
  transform: translate(0, 0) scale(0);
}

.fab-option.show {
  opacity: 1;
  transform: translate(var(--target-x), var(--target-y)) scale(1);
  transition-delay: var(--delay);
}

.fab-option:hover {
  background: #2A9D8F;
  border-color: #2A9D8F;
  transform: translate(var(--target-x), var(--target-y)) scale(1.15);
  box-shadow: 0 4px 15px rgba(42, 157, 143, 0.3);
}

.fab-option font-awesome-icon {
  font-size: 22px;
  color: #2A9D8F;
  transition: color 0.3s ease;
}

.fab-option:hover font-awesome-icon {
  color: white;
}

/* 选项标签 */
.option-label {
  position: absolute;
  right: 65px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 5px 12px;
  border-radius: 4px;
  font-size: 13px;
  white-space: nowrap;
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.3s ease;
  pointer-events: none;
}

.fab-option:hover .option-label {
  opacity: 1;
  transform: translateX(0);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .fab-container {
    bottom: 80px;
    right: 20px;
  }

  .fab-main {
    width: 56px;
    height: 56px;
  }

  .fab-option-wrapper {
    width: 50px;
    height: 50px;
  }

  .fab-option {
    width: 100%;
    height: 100%;
  }
}
</style>

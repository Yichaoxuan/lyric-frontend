<template>
  <div class="create-diary-overlay" v-if="visible" @click.self="handleClose">
    <div class="create-diary-card">
      <div class="card-header">
        <div class="date-display">
          <span class="date-day">{{ currentDate.day }}</span>
          <span class="date-month">{{ currentDate.month }}</span>
        </div>
        <button class="close-btn" @click="handleClose">
          <font-awesome-icon :icon="['fas', 'times']" />
        </button>
      </div>
      
      <div class="card-body">
        <input 
          v-model="diary.title" 
          type="text" 
          placeholder="今天发生了什么？"
          class="title-input"
        />
        
        <div class="editor-toolbar">
          <div class="toolbar-group">
            <button class="toolbar-btn" title="加粗" @click="insertFormat('bold')">
              <font-awesome-icon :icon="['fas', 'bold']" />
            </button>
            <button class="toolbar-btn" title="斜体" @click="insertFormat('italic')">
              <font-awesome-icon :icon="['fas', 'italic']" />
            </button>
            <button class="toolbar-btn" title="标题" @click="insertFormat('heading')">
              <font-awesome-icon :icon="['fas', 'heading']" />
            </button>
          </div>
          
          <div class="toolbar-divider"></div>
          
          <div class="toolbar-group">
            <button class="toolbar-btn" title="无序列表" @click="insertFormat('list')">
              <font-awesome-icon :icon="['fas', 'list-ul']" />
            </button>
            <button class="toolbar-btn" title="有序列表" @click="insertFormat('ordered-list')">
              <font-awesome-icon :icon="['fas', 'list-ol']" />
            </button>
            <button class="toolbar-btn" title="引用" @click="insertFormat('quote')">
              <font-awesome-icon :icon="['fas', 'quote-left']" />
            </button>
          </div>
          
          <div class="toolbar-divider"></div>
          
          <div class="toolbar-group">
            <button class="toolbar-btn" title="添加图片">
              <font-awesome-icon :icon="['fas', 'image']" />
            </button>
            <button class="toolbar-btn" title="添加视频">
              <font-awesome-icon :icon="['fas', 'video']" />
            </button>
            <button class="toolbar-btn" title="添加音频">
              <font-awesome-icon :icon="['fas', 'music']" />
            </button>
          </div>
        </div>
        
        <textarea 
          v-model="diary.content" 
          placeholder="写下你的想法..."
          class="content-editor"
          rows="12"
        ></textarea>
      </div>
      
      <div class="card-footer">
        <div class="word-count">{{ wordCount }} 字</div>
        <div class="button-group">
          <button class="btn btn-secondary" @click="handleClose">取消</button>
          <button class="btn btn-primary" @click="handleSave">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'save']);

const diary = ref({
  title: '',
  diaryDate: new Date().toISOString().split('T')[0],
  content: ''
});

const currentDate = computed(() => {
  const date = new Date();
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return {
    day: date.getDate(),
    month: date.getMonth() + 1,
    weekday: days[date.getDay()]
  };
});

const wordCount = computed(() => {
  return diary.value.content.length;
});

const insertFormat = (type) => {
  const textarea = document.querySelector('.content-editor');
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = diary.value.content.substring(start, end);
  
  let formatText = '';
  let cursorOffset = 0;
  
  switch (type) {
    case 'bold':
      formatText = `**${selectedText || '粗体文本'}**`;
      cursorOffset = selectedText ? formatText.length : 2;
      break;
    case 'italic':
      formatText = `*${selectedText || '斜体文本'}*`;
      cursorOffset = selectedText ? formatText.length : 1;
      break;
    case 'heading':
      formatText = `## ${selectedText || '标题'}`;
      cursorOffset = selectedText ? formatText.length : 3;
      break;
    case 'list':
      formatText = `- ${selectedText || '列表项'}`;
      cursorOffset = selectedText ? formatText.length : 2;
      break;
    case 'ordered-list':
      formatText = `1. ${selectedText || '列表项'}`;
      cursorOffset = selectedText ? formatText.length : 3;
      break;
    case 'quote':
      formatText = `> ${selectedText || '引用文本'}`;
      cursorOffset = selectedText ? formatText.length : 2;
      break;
  }
  
  diary.value.content = 
    diary.value.content.substring(0, start) + 
    formatText + 
    diary.value.content.substring(end);
  
  setTimeout(() => {
    textarea.focus();
    const newPosition = start + cursorOffset;
    textarea.setSelectionRange(newPosition, newPosition);
  }, 0);
};

watch(() => props.visible, (newVal) => {
  if (newVal) {
    diary.value = {
      title: '',
      diaryDate: new Date().toISOString().split('T')[0],
      content: ''
    };
  }
});

const handleClose = () => {
  emit('close');
};

const handleSave = () => {
  if (!diary.value.title.trim()) {
    alert('请输入日记标题');
    return;
  }
  if (!diary.value.content.trim()) {
    alert('请输入日记内容');
    return;
  }
  
  emit('save', { ...diary.value });
};
</script>

<style scoped>
.create-diary-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
  backdrop-filter: blur(4px);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.create-diary-card {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 600px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slideUp {
  from {
    transform: translateY(50px) scale(0.95);
    opacity: 0;
  }
  to {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 28px;
  border-bottom: 1px solid #f5f5f5;
}

.date-display {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.date-day {
  font-size: 48px;
  font-weight: 700;
  color: #2A9D8F;
  line-height: 1;
}

.date-month {
  font-size: 16px;
  color: #999;
  font-weight: 500;
}

.close-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: #f8f8f8;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: #999;
}

.close-btn:hover {
  background: #e8e8e8;
  color: #666;
  transform: rotate(90deg);
}

.card-body {
  padding: 28px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.title-input {
  width: 100%;
  padding: 0;
  border: none;
  font-size: 28px;
  font-weight: 600;
  color: #333;
  transition: all 0.2s ease;
  background: transparent;
}

.title-input::placeholder {
  color: #ccc;
  font-weight: 400;
}

.title-input:focus {
  outline: none;
}

.editor-toolbar {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: #f8f8f8;
  border-radius: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.toolbar-group {
  display: flex;
  gap: 6px;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: #e0e0e0;
  margin: 0 4px;
}

.toolbar-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: white;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: #666;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.toolbar-btn:hover {
  background: #2A9D8F;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(42, 157, 143, 0.2);
}

.toolbar-btn font-awesome-icon {
  font-size: 16px;
}

.content-editor {
  width: 100%;
  padding: 16px 0;
  border: none;
  font-size: 16px;
  line-height: 1.8;
  resize: vertical;
  transition: all 0.2s ease;
  background: transparent;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.content-editor::placeholder {
  color: #ccc;
}

.content-editor:focus {
  outline: none;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 28px;
  border-top: 1px solid #f5f5f5;
}

.word-count {
  font-size: 13px;
  color: #999;
}

.button-group {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 12px 28px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary {
  background: #f8f8f8;
  color: #666;
}

.btn-secondary:hover {
  background: #e8e8e8;
}

.btn-primary {
  background: linear-gradient(135deg, #2A9D8F, #26A69A);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(42, 157, 143, 0.3);
}

@media (max-width: 768px) {
  .create-diary-card {
    width: 95%;
    max-height: 90vh;
  }
  
  .date-day {
    font-size: 36px;
  }
  
  .title-input {
    font-size: 22px;
  }
  
  .card-body {
    padding: 20px;
  }
  
  .editor-toolbar {
    gap: 6px;
  }
  
  .toolbar-btn {
    width: 36px;
    height: 36px;
  }
}
</style>

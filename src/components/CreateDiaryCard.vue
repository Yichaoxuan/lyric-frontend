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
          :readonly="isViewMode"
        />
        
        <!-- Markdown 编辑器 -->
        <md-editor
          v-if="props.contentFormat === 'MARKDOWN'"
          v-model="diary.content"
          :toolbars="toolbars"
          :preview="true"
          :previewOnly="isViewMode"
          :readOnly="isViewMode"
          :theme="'light'"
          :language="'zh-CN'"
          :placeholder="'写下你的想法...'"
          class="content-editor"
          @onUploadImg="onUploadImg"
        />
        
        <!-- 富文本编辑器 -->
        <div
          v-else
          :contenteditable="!isViewMode"
          class="rich-text-editor"
          :placeholder="'写下你的想法...'"
          @input="updateRichTextContent"
          ref="richTextEditor"
        ></div>
      </div>
      
      <div class="card-footer">
        <div class="word-count">{{ wordCount }} 字</div>
        <div class="button-group" v-if="!isViewMode">
          <button class="btn btn-secondary" @click="handleClose">取消</button>
          <button class="btn btn-draft" @click="handleSaveDraft">保存草稿</button>
          <button class="btn btn-primary" @click="handleSave">保存</button>
        </div>
        <div class="button-group" v-else>
          <button class="btn btn-danger" @click="handleDelete">
            <font-awesome-icon :icon="['fas', 'trash-alt']" />
            删除
          </button>
          <button class="btn btn-primary" @click="handleEdit">
            <font-awesome-icon :icon="['fas', 'edit']" />
            修改
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import axios from 'axios';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  draft: {
    type: Object,
    default: null
  },
  contentFormat: {
    type: String,
    default: 'MARKDOWN'
  },
  isViewMode: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'save', 'delete', 'edit']);

const draftId = ref(null);
const richTextEditor = ref(null);

const toolbars = [
  'bold',
  'underline',
  'italic',
  'strikeThrough',
  'sub',
  'sup',
  'quote',
  'unorderedList',
  'orderedList',
  'codeRow',
  'code',
  'link',
  'image',
  'table',
  'preview',
  'fullscreen'
];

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

/**
 * 更新富文本编辑器内容
 */
const updateRichTextContent = () => {
  if (richTextEditor.value) {
    diary.value.content = richTextEditor.value.innerHTML;
  }
};



const onUploadImg = async (files, callback) => {
  const res = await Promise.all(
    files.map((file) => {
      return new Promise((rev, rej) => {
        console.log('正在上传图片:', file.name);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('diaryId', draftId.value || 0);
        formData.append('type', 'JPEG');

        axios
          .post('/file/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          })
          .then((res) => {
            console.log('图片上传成功:', res.data);
            if (res.data && res.data.data) {
              rev(res.data.data.filePath);
            } else {
              rej('上传失败');
            }
          })
          .catch((err) => {
            console.error('图片上传失败:', err);
            rej(err);
          });
      });
    })
  );

  callback(res);
};

watch(() => props.visible, async (newVal) => {
  if (newVal) {
    if (props.draft) {
      // 编辑草稿模式
      console.log('正在加载草稿:', props.draft.id);
      diary.value = {
        title: props.draft.title || '',
        diaryDate: props.draft.diaryDate || new Date().toISOString().split('T')[0],
        content: props.draft.content || ''
      };
      draftId.value = props.draft.id;
      console.log('草稿加载成功，ID:', draftId.value);
      
      // 如果是富文本模式，需要将内容设置到编辑器中
      if (props.draft.contentFormat === 'RICH_TEXT' && richTextEditor.value) {
        setTimeout(() => {
          richTextEditor.value.innerHTML = diary.value.content;
        }, 100);
      }
    } else {
      // 新建日记模式
      diary.value = {
        title: '',
        diaryDate: new Date().toISOString().split('T')[0],
        content: ''
      };
      
      console.log('正在创建草稿...');
      try {
        const response = await axios.post('/diary/createDraft', null, {
          params: {
            contentType: 'DIARY',
            contentFormat: props.contentFormat
          }
        });
        
        console.log('创建草稿响应:', response.data);
        
        if (response.data && response.data.code === '200') {
          draftId.value = response.data.data;
          console.log('草稿创建成功，ID:', draftId.value);
        } else {
          console.error('创建草稿失败:', response.data.message);
        }
      } catch (error) {
        console.error('创建草稿失败:', error);
      }
    }
  }
});

const handleClose = () => {
  emit('close');
};

const handleDelete = () => {
  if (props.draft && props.draft.id) {
    emit('delete', props.draft.id);
  }
};

const handleEdit = () => {
  emit('edit');
};

const handleSave = async () => {
  if (!diary.value.title.trim()) {
    alert('请输入日记标题');
    return;
  }
  if (!diary.value.content.trim()) {
    alert('请输入日记内容');
    return;
  }
  
  if (!draftId.value) {
    alert('草稿未创建，请稍后再试');
    return;
  }
  
  try {
    const diaryData = {
      id: draftId.value,
      title: diary.value.title,
      content: diary.value.content,
      diaryDate: diary.value.diaryDate,
      contentType: 'DIARY',
      contentFormat: props.contentFormat,
      isDraft: 0,
      wordCount: diary.value.content.length
    };
    
    console.log('正在保存日记...');
    const response = await axios.post('/diary/saveDiary', diaryData);
    
    console.log('保存日记响应:', response.data);
    
    if (response.data && response.data.code === '200') {
      alert('日记保存成功');
      emit('close');
    } else {
      alert('保存日记失败: ' + (response.data.message || '未知错误'));
    }
  } catch (error) {
    console.error('保存日记失败:', error);
    alert('保存日记失败，请重试');
  }
};

const handleSaveDraft = async () => {
  console.log('正在保存草稿...');
  
  if (!draftId.value) {
    alert('草稿未创建，请稍后再试');
    return;
  }
  
  try {
    const diaryData = {
      id: draftId.value,
      title: diary.value.title || '未命名草稿',
      content: diary.value.content,
      diaryDate: diary.value.diaryDate,
      contentFormat: props.contentFormat
    };
    
    const saveResponse = await axios.post('/diary/updateDraft', diaryData);
    
    console.log('保存草稿响应:', saveResponse.data);
    
    if (saveResponse.data && saveResponse.data.code === '200') {
      alert('草稿保存成功');
    } else {
      alert('保存草稿失败: ' + (saveResponse.data.message || '未知错误'));
    }
  } catch (error) {
    console.error('保存草稿失败:', error);
    alert('保存草稿失败，请重试');
  }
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

/* 富文本编辑器样式 */
.rich-text-editor {
  width: 100%;
  min-height: 300px;
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  font-size: 16px;
  line-height: 1.8;
  transition: all 0.2s ease;
  background: white;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  outline: none;
}

.rich-text-editor:focus {
  border-color: #2A9D8F;
  box-shadow: 0 0 0 2px rgba(42, 157, 143, 0.1);
}

.rich-text-editor:empty:before {
  content: attr(placeholder);
  color: #ccc;
  pointer-events: none;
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

.btn-draft {
  background: linear-gradient(135deg, #FFA726, #FB8C00);
  color: white;
}

.btn-draft:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(255, 167, 38, 0.3);
}

.btn-danger {
  background: linear-gradient(135deg, #EF5350, #E53935);
  color: white;
}

.btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(239, 83, 80, 0.3);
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
  

}
</style>

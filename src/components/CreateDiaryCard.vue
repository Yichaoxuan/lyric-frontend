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
        <input v-model="diary.title" type="text" placeholder="今天发生了什么？" class="title-input" :readonly="isViewMode" />

        <!-- Markdown 编辑器 -->
        <md-editor v-if="props.contentFormat === 'MARKDOWN'" v-model="diary.content" :toolbars="toolbars"
          :preview="true" :previewOnly="isViewMode" :readOnly="isViewMode" :theme="'light'" :language="'zh-CN'"
          :placeholder="'写下你的想法...'" class="content-editor" @onUploadImg="onUploadImg" />

        <!-- 富文本编辑器 -->
        <div v-else :contenteditable="!isViewMode" class="rich-text-editor" :placeholder="'写下你的想法...'"
          @input="updateRichTextContent" ref="richTextEditor"></div>
      </div>

      <div class="card-footer">
        <div class="word-count">{{ wordCount }} 字</div>
        <div class="button-group" v-if="!isViewMode">
          <button class="btn btn-secondary" @click="handleClose">取消</button>
          <button class="btn btn-draft" @click="handleSaveDraft" v-if="hasContent">保存草稿</button>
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
import { ref, watch, computed, nextTick } from 'vue';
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

const emit = defineEmits(['close', 'save', 'delete', 'edit', 'show-toast']);

const draftId = ref(null);
const richTextEditor = ref(null);
const editStartTime = ref(null); // 记录开始编辑的时间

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

const hasContent = computed(() => {
  return diary.value.title.trim().length > 0 || diary.value.content.trim().length > 0;
});

/**
 * 计算写作时长（秒）
 */
const calculateWritingDuration = () => {
  if (!editStartTime.value) return 0;
  const duration = Math.floor((Date.now() - editStartTime.value) / 1000);
  return duration;
};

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
    editStartTime.value = Date.now();

    if (props.draft) {
      console.log('正在加载草稿:', props.draft.id);
      draftId.value = props.draft.id;

      const content = props.draft.content || '';
      const title = props.draft.title || '';
      const diaryDate = props.draft.diaryDate || new Date().toISOString().split('T')[0];

      diary.value.title = title;
      diary.value.diaryDate = diaryDate;

      await nextTick();
      diary.value.content = content;

      console.log('草稿加载成功，ID:', draftId.value, '内容长度:', content.length);

      const format = props.draft.contentFormat || props.draft.contentType || 'MARKDOWN';
      if (format === 'RICH_TEXT' && richTextEditor.value) {
        setTimeout(() => {
          richTextEditor.value.innerHTML = content;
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

const handleClose = async () => {
  // 如果是新建日记模式（非编辑已有草稿），且内容为空，则删除空草稿
  if (!props.draft && draftId.value && !hasContent.value) {
    try {
      console.log('删除空草稿:', draftId.value);
      await axios.delete('/diary/deleteFromDraftTrash', {
        params: { diaryId: draftId.value }
      });
      console.log('空草稿已删除');
    } catch (error) {
      console.error('删除空草稿失败:', error);
    }
  }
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
    emit('show-toast', '请输入日记标题', 'error');
    return;
  }
  if (!diary.value.content.trim()) {
    emit('show-toast', '请输入日记内容', 'error');
    return;
  }

  if (!draftId.value) {
    emit('show-toast', '草稿未创建，请稍后再试', 'error');
    return;
  }

  try {
    const diaryData = {
      id: draftId.value,
      title: diary.value.title,
      content: diary.value.content,
      summary: '', // 总结描述，可由后端生成
      contentType: 'DIARY',
      contentFormat: props.contentFormat,
      isDeleted: 0,
      isDraft: 0,
      isAnalyzed: 0,
      emotionalLevel: 0.0,
      wordCount: diary.value.content.length,
      writingDuration: calculateWritingDuration(),
      diaryDate: diary.value.diaryDate
    };

    console.log('===== 保存日记 - 发送给后端的数据 =====');
    console.log(JSON.stringify(diaryData, null, 2));
    console.log('=====================================');

    const response = await axios.post('/diary/updateDiaryFromDraft', diaryData);

    console.log('更新草稿为日记响应:', response.data);

    if (response.data && response.data.code === '200') {
      emit('show-toast', response.data.message || '日记保存成功', 'success');
      emit('save', { diaryData, message: response.data.message });
      emit('close');
    } else {
      emit('show-toast', '保存日记失败：' + (response.data.message || '未知错误'), 'error');
    }
  } catch (error) {
    console.error('保存日记失败:', error);
    emit('show-toast', '保存日记失败，请重试', 'error');
  }
};

const handleSaveDraft = async () => {
  console.log('正在保存草稿...');

  if (!draftId.value) {
    emit('show-toast', '草稿未创建，请稍后再试', 'error');
    return;
  }

  try {
    const diaryData = {
      id: draftId.value,
      title: diary.value.title || '未命名草稿',
      content: diary.value.content,
      summary: '',
      contentType: 'DIARY',
      contentFormat: props.contentFormat,
      isDeleted: 0,
      isDraft: 1,
      isAnalyzed: 0,
      emotionalLevel: null,
      wordCount: diary.value.content.length,
      writingDuration: calculateWritingDuration(),
      diaryDate: diary.value.diaryDate
    };

    console.log('===== 保存草稿 - 发送给后端的数据 =====');
    console.log(JSON.stringify(diaryData, null, 2));
    console.log('=====================================');

    const saveResponse = await axios.post('/diary/updateDraft', diaryData);

    console.log('保存草稿响应:', saveResponse.data);

    if (saveResponse.data && saveResponse.data.code === '200') {
      emit('show-toast', '草稿保存成功', 'success');
    } else {
      emit('show-toast', '保存草稿失败：' + (saveResponse.data.message || '未知错误'), 'error');
    }
  } catch (error) {
    console.error('保存草稿失败:', error);
    emit('show-toast', '保存草稿失败，请重试', 'error');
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
  z-index: 2000;
  animation: fadeIn 0.2s ease;
}

.create-diary-card {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 900px;
  height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease-out;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  background: linear-gradient(135deg, #2A9D8F 0%, #264653 100%);
  color: white;
}

.date-display {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.date-day {
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
}

.date-month {
  font-size: 20px;
  font-weight: 500;
  opacity: 0.9;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 20px;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: rotate(90deg);
}

.card-body {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
  background: #f8f9fa;
}

.title-input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 24px;
  outline: none;
}

.title-input::placeholder {
  color: #94a3b8;
}

.content-editor {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.rich-text-editor {
  width: 100%;
  min-height: 500px;
  padding: 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  outline: none;
  font-size: 16px;
  line-height: 1.8;
  color: #334155;
}

.rich-text-editor:empty:before {
  content: attr(placeholder);
  color: #94a3b8;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 32px;
  background: white;
  border-top: 1px solid #e2e8f0;
}

.word-count {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
}

.button-group {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-secondary {
  background: #f1f5f9;
  color: #64748b;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-draft {
  background: linear-gradient(135deg, #6A82FB 0%, #FC5C7D 100%);
  color: white;
}

.btn-draft:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(106, 130, 251, 0.3);
}

.btn-primary {
  background: linear-gradient(135deg, #2A9D8F 0%, #264653 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(42, 157, 143, 0.3);
}

.btn-danger {
  background: linear-gradient(135deg, #E76F51 0%, #E9C46A 100%);
  color: white;
}

.btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(231, 111, 81, 0.3);
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

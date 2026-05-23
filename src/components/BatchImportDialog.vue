<template>
  <div class="batch-import-overlay" v-if="visible" @click.self="handleClose">
    <div class="batch-import-dialog">
      <div class="dialog-header">
        <h3>{{ mode === 'import' ? '批量导入Markdown文件' : '导出日记' }}</h3>
        <button class="close-btn" @click="handleClose">×</button>
      </div>

      <div class="dialog-body">
        <div class="mode-switch">
          <button class="mode-btn" :class="{ active: mode === 'import' }" @click="switchMode('import')">
            <font-awesome-icon :icon="['fas', 'upload']" />
            <span>导入</span>
          </button>
          <button class="mode-btn" :class="{ active: mode === 'export' }" @click="switchMode('export')">
            <font-awesome-icon :icon="['fas', 'download']" />
            <span>导出</span>
          </button>
        </div>

        <template v-if="mode === 'import'">
          <div class="upload-area" :class="{ 'drag-over': isDragOver }" @dragover.prevent="handleDragOver"
            @dragleave.prevent="handleDragLeave" @drop.prevent="handleDrop" @click="triggerFileInput">
            <input type="file" ref="fileInput" multiple accept=".md" style="display: none" @change="handleFileSelect" />
            <div class="upload-icon">📁</div>
            <p class="upload-text">点击或拖拽Markdown文件到此处</p>
            <p class="upload-hint">支持多个.md文件批量导入</p>
          </div>

          <div v-if="selectedFiles.length > 0" class="file-list">
            <h4>已选择文件 ({{ selectedFiles.length }})</h4>
            <div class="file-item" v-for="(file, index) in selectedFiles" :key="index">
              <span class="file-name">📄 {{ file.name }}</span>
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
              <button class="remove-btn" @click="removeFile(index)">×</button>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="export-options">
            <div class="option-item">
              <label>导出方式：</label>
              <div class="radio-group">
                <label class="radio-label">
                  <input type="radio" v-model="exportType" value="batch" />
                  <span>批量导出（所有日记打包为一个文件）</span>
                </label>
                <label class="radio-label">
                  <input type="radio" v-model="exportType" value="single" />
                  <span>逐个导出（每篇日记一个独立文件）</span>
                </label>
              </div>
            </div>

            <div v-if="diaryCount > 0" class="diary-info">
              <span>当前共有 {{ diaryCount }} 篇可导出的日记</span>
            </div>
          </div>
        </template>
      </div>

      <div class="dialog-footer">
        <button class="btn btn-secondary" @click="handleClose">取消</button>
        <button v-if="mode === 'import'" class="btn btn-primary" :disabled="selectedFiles.length === 0 || isImporting"
          @click="handleImport">
          {{ isImporting ? '导入中...' : `开始导入 (${selectedFiles.length})` }}
        </button>
        <button v-else class="btn btn-primary" :disabled="isExporting || diaryCount === 0" @click="handleExport">
          {{ isExporting ? '导出中...' : '开始导出' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { diaryApi } from '@/api/diary';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'import-success', 'show-toast']);

const fileInput = ref(null);
const selectedFiles = ref([]);
const isDragOver = ref(false);
const isImporting = ref(false);
const isExporting = ref(false);
const mode = ref('import');
const exportType = ref('batch');
const diaryCount = ref(0);

watch(() => props.visible, async (newVal) => {
  if (newVal && mode.value === 'export') {
    await fetchDiaryCount();
  }
});

const switchMode = async (newMode) => {
  mode.value = newMode;
  if (newMode === 'export') {
    await fetchDiaryCount();
  }
};

const fetchDiaryCount = async () => {
  try {
    const response = await diaryApi.queryNonDraftDiaries();
    diaryCount.value = response.data?.data?.length || 0;
  } catch (error) {
    console.error('获取日记数量失败:', error);
    diaryCount.value = 0;
  }
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleDragOver = () => {
  isDragOver.value = true;
};

const handleDragLeave = () => {
  isDragOver.value = false;
};

const handleDrop = (e) => {
  isDragOver.value = false;
  const files = Array.from(e.dataTransfer.files).filter(f =>
    f.name.toLowerCase().endsWith('.md')
  );
  addFiles(files);
};

const handleFileSelect = (e) => {
  const files = Array.from(e.target.files);
  addFiles(files);
  e.target.value = '';
};

const addFiles = (files) => {
  const newFiles = files.filter(f =>
    !selectedFiles.value.some(existing => existing.name === f.name)
  );
  selectedFiles.value.push(...newFiles);
};

const removeFile = (index) => {
  selectedFiles.value.splice(index, 1);
};

const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

const handleClose = () => {
  selectedFiles.value = [];
  mode.value = 'import';
  exportType.value = 'batch';
  emit('close');
};

const handleImport = async () => {
  if (selectedFiles.value.length === 0) return;

  isImporting.value = true;
  try {
    const response = await diaryApi.batchImportMarkdown(selectedFiles.value);
    if (response.data.code === '200') {
      emit('show-toast', response.data.message || `成功导入${selectedFiles.value.length}篇日记，正在进行AI分析...`, 'success');
      emit('import-success');
      handleClose();
    } else {
      emit('show-toast', '导入失败：' + (response.data.message || '未知错误'), 'error');
    }
  } catch (error) {
    console.error('批量导入失败:', error);
    emit('show-toast', '导入失败，请重试', 'error');
  } finally {
    isImporting.value = false;
  }
};

const handleExport = async () => {
  isExporting.value = true;
  try {
    const response = await diaryApi.queryNonDraftDiaries();
    const diariesList = response.data?.data || [];

    if (diariesList.length === 0) {
      emit('show-toast', '没有可导出的日记', 'error');
      return;
    }

    if (exportType.value === 'batch') {
      let batchContent = '# 日记导出\n\n';
      batchContent += `导出时间：${new Date().toLocaleString()}\n\n`;
      batchContent += `---\n\n`;

      for (const diary of diariesList) {
        batchContent += `## ${diary.title || '无标题'}\n\n`;
        batchContent += `**日期**：${diary.diaryDate}\n\n`;
        batchContent += `${diary.content || ''}\n\n`;
        batchContent += `---\n\n`;
      }

      const blob = new Blob([batchContent], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `日记导出_${new Date().toISOString().slice(0, 10)}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      emit('show-toast', `成功批量导出${diariesList.length}篇日记`, 'success');
    } else {
      for (const diary of diariesList) {
        const mdContent = `# ${diary.title || '无标题'}
**日期**：${diary.diaryDate}

${diary.content || ''}
`;
        const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${diary.title || '无标题'}_${diary.diaryDate}.md`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      emit('show-toast', `成功逐个导出${diariesList.length}篇日记`, 'success');
    }

    handleClose();
  } catch (error) {
    console.error('导出日记失败:', error);
    emit('show-toast', '导出失败，请重试', 'error');
  } finally {
    isExporting.value = false;
  }
};
</script>

<style scoped>
.batch-import-overlay {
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
}

.batch-import-dialog {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.dialog-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  color: #64748b;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.close-btn:hover {
  color: #1e293b;
}

.dialog-body {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.mode-switch {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  background: #f1f5f9;
  border-radius: 10px;
  padding: 4px;
}

.mode-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-btn:hover {
  color: #334155;
  background: rgba(255, 255, 255, 0.5);
}

.mode-btn.active {
  background: white;
  color: #2A9D8F;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  font-weight: 600;
}

.upload-area {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f8fafc;
}

.upload-area:hover,
.upload-area.drag-over {
  border-color: #2A9D8F;
  background: #f0fdfa;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.upload-text {
  font-size: 16px;
  font-weight: 500;
  color: #334155;
  margin: 8px 0;
}

.upload-hint {
  font-size: 13px;
  color: #94a3b8;
  margin: 0;
}

.file-list {
  margin-top: 20px;
}

.file-list h4 {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  margin: 0 0 12px 0;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  background: #f8fafc;
  border-radius: 8px;
  margin-bottom: 8px;
  gap: 12px;
}

.file-name {
  flex: 1;
  font-size: 14px;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 13px;
  color: #64748b;
}

.remove-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #ef4444;
  cursor: pointer;
  padding: 0 4px;
}

.remove-btn:hover {
  color: #dc2626;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary {
  background: #f1f5f9;
  color: #64748b;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-primary {
  background: linear-gradient(135deg, #2A9D8F 0%, #264653 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(42, 157, 143, 0.3);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.export-options {
  padding: 20px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.option-item {
  margin-bottom: 16px;
}

.option-item label:first-child {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 12px;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.radio-label:hover {
  border-color: #2A9D8F;
  background: #f0fdfa;
}

.radio-label input[type="radio"] {
  width: 18px;
  height: 18px;
  accent-color: #2A9D8F;
  cursor: pointer;
}

.radio-label span {
  font-size: 14px;
  color: #334155;
}

.diary-info {
  padding: 12px 16px;
  background: linear-gradient(135deg, #2A9D8F15, #26465315);
  border-radius: 8px;
  font-size: 13px;
  color: #2A9D8F;
  font-weight: 500;
}
</style>

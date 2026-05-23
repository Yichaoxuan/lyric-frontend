<template>
  <div class="trash-box-overlay" v-if="visible" @click.self="handleClose">
    <div class="trash-box-card">
      <div class="card-header">
        <h2 class="card-title">回收站</h2>
        <button class="close-btn" @click="handleClose">
          <font-awesome-icon :icon="['fas', 'times']" />
        </button>
      </div>

      <div class="card-body">
        <div v-if="trashedDiaries.length === 0" class="empty-state">
          <font-awesome-icon :icon="['fas', 'trash-alt']" class="empty-icon" />
          <p>回收站为空</p>
        </div>
        <div v-else class="trashed-list">
          <div class="batch-operations">
            <label class="select-all-label">
              <input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
              <span>全选</span>
            </label>
            <button class="btn btn-batch-delete" @click="showBatchDeleteConfirm"
              :disabled="selectedDiaryIds.length === 0">
              <font-awesome-icon :icon="['fas', 'trash-alt']" />
              批量删除 ({{ selectedDiaryIds.length }})
            </button>
          </div>
          <div v-for="diary in trashedDiaries" :key="diary.id" class="trashed-item"
            :class="{ 'selected': selectedDiaryIds.includes(diary.id) }">
            <div class="trashed-checkbox" @click.stop>
              <input type="checkbox" v-model="selectedDiaryIds" :value="diary.id" />
            </div>
            <div class="trashed-info">
              <h3 class="trashed-title">{{ diary.title || '无标题' }}</h3>
              <p class="trashed-content">{{ getPreviewContent(diary.content) }}</p>
              <div class="trashed-meta">
                <span class="trashed-date">{{ formatDate(diary.createdAt) }}</span>
                <span class="trashed-words">{{ diary.wordCount || 0 }} 字</span>
              </div>
            </div>
            <div class="trashed-actions">
              <button class="action-btn restore-btn" title="恢复" @click="handleRestoreDiary(diary.id)">
                <font-awesome-icon :icon="['fas', 'undo']" />
              </button>
              <button class="action-btn delete-btn" title="永久删除" @click.stop="showDeleteConfirm(diary.id)">
                <font-awesome-icon :icon="['fas', 'trash-alt']" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-footer">
        <button class="btn btn-secondary" @click="handleClose">关闭</button>
      </div>
    </div>
  </div>

  <!-- 删除确认对话框 -->
  <Transition name="confirm">
    <div v-if="showDeleteConfirmDialog" class="confirm-overlay" @click.self="cancelDelete">
      <div class="confirm-card">
        <div class="confirm-content">
          <h3>确认删除</h3>
          <p>确定要永久删除这个日记吗？此操作不可恢复！</p>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-secondary" @click="cancelDelete">取消</button>
          <button class="btn btn-danger" @click="confirmDelete">确定删除</button>
        </div>
      </div>
    </div>
  </Transition>

  <!-- 批量删除确认对话框 -->
  <Transition name="confirm" v-if="showBatchDeleteConfirmDialog">
    <div v-if="showBatchDeleteConfirmDialog" class="confirm-overlay" @click.self="cancelBatchDelete">
      <div class="confirm-card">
        <div class="confirm-content">
          <h3>确认批量删除</h3>
          <p>确定要永久删除选中的 {{ selectedDiaryIds.length }} 个日记吗？此操作不可恢复！</p>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-secondary" @click="cancelBatchDelete">取消</button>
          <button class="btn btn-danger" @click="confirmBatchDelete">确定删除</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'show-toast']);

const trashedDiaries = ref([]);

// 删除确认对话框状态
const showDeleteConfirmDialog = ref(false);
const diaryIdToDelete = ref(null);

// 批量删除状态
const selectAll = ref(false);
const selectedDiaryIds = ref([]);
const showBatchDeleteConfirmDialog = ref(false);

/**
 * 获取所有回收站日记
 */
const fetchTrashedDiaries = async () => {
  try {
    console.log('正在获取回收站日记列表...');
    const response = await axios.get('/diary/queryTrashedDiaries');
    console.log('回收站日记列表:', response.data.data);

    if (response.data && response.data.data) {
      trashedDiaries.value = response.data.data;
    }
  } catch (error) {
    console.error('获取回收站日记失败:', error);
  }
};

/**
 * 格式化日期
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * 获取内容预览
 */
const getPreviewContent = (content) => {
  if (!content) return '无内容';
  // 移除Markdown标记
  const plainText = content.replace(/[#*`>\[\]]/g, '').replace(/\n/g, ' ');
  return plainText.length > 100 ? plainText.substring(0, 100) + '...' : plainText;
};

/**
 * 恢复日记
 */
const handleRestoreDiary = async (diaryId) => {
  try {
    console.log('正在恢复日记:', diaryId);
    const response = await axios.post('/diary/restoreFromTrash', null, {
      params: { diaryId: diaryId }
    });

    console.log('恢复日记响应:', response.data);

    if (response.data && response.data.code === '200') {
      // 从列表中移除恢复的日记
      trashedDiaries.value = trashedDiaries.value.filter(diary => diary.id !== diaryId);
      console.log('日记已恢复');
      const message = response.data.message || '日记已恢复';
      emit('show-toast', message, 'success');
    } else {
      const message = response.data?.message || '恢复失败';
      emit('show-toast', message, 'error');
    }
  } catch (error) {
    console.error('恢复日记失败:', error);
    emit('show-toast', '恢复失败', 'error');
  }
};

/**
 * 显示删除确认对话框
 */
const showDeleteConfirm = (diaryId) => {
  diaryIdToDelete.value = diaryId;
  showDeleteConfirmDialog.value = true;
};

/**
 * 取消删除
 */
const cancelDelete = () => {
  showDeleteConfirmDialog.value = false;
  diaryIdToDelete.value = null;
};

/**
 * 显示批量删除确认对话框
 */
const showBatchDeleteConfirm = () => {
  showBatchDeleteConfirmDialog.value = true;
};

/**
 * 取消批量删除
 */
const cancelBatchDelete = () => {
  showBatchDeleteConfirmDialog.value = false;
};

/**
 * 切换全选状态
 */
const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedDiaryIds.value = trashedDiaries.value.map(diary => diary.id);
  } else {
    selectedDiaryIds.value = [];
  }
};

/**
 * 确认批量删除
 */
const confirmBatchDelete = async () => {
  if (selectedDiaryIds.value.length === 0) return;

  try {
    console.log('正在批量删除回收站日记:', selectedDiaryIds.value);
    const response = await axios.post('/diary/batchDeleteTrashedDiaries', selectedDiaryIds.value);

    console.log('批量删除回收站日记响应:', response.data);

    if (response.data && response.data.code === '200') {
      // 从列表中移除删除的日记
      trashedDiaries.value = trashedDiaries.value.filter(diary => !selectedDiaryIds.value.includes(diary.id));
      console.log('回收站日记已批量删除');
      const message = response.data.message || `已删除 ${selectedDiaryIds.value.length} 个日记`;
      emit('show-toast', message, 'success');
      selectedDiaryIds.value = [];
      selectAll.value = false;
    } else {
      const message = response.data?.message || '批量删除失败';
      emit('show-toast', message, 'error');
    }
  } catch (error) {
    console.error('批量删除回收站日记失败:', error);
    emit('show-toast', '批量删除失败', 'error');
  } finally {
    showBatchDeleteConfirmDialog.value = false;
  }
};

/**
 * 确认删除（永久删除）
 */
const confirmDelete = async () => {
  if (!diaryIdToDelete.value) return;

  try {
    console.log('正在永久删除日记:', diaryIdToDelete.value);
    const response = await axios.delete('/diary/deleteFromDraftTrash', {
      params: { diaryId: diaryIdToDelete.value }
    });

    console.log('删除日记响应:', response.data);

    if (response.data && response.data.code === '200') {
      // 从列表中移除删除的日记
      trashedDiaries.value = trashedDiaries.value.filter(diary => diary.id !== diaryIdToDelete.value);
      console.log('日记已永久删除');
      const message = response.data.message || '日记已永久删除';
      emit('show-toast', message, 'success');
    } else {
      const message = response.data?.message || '删除失败';
      emit('show-toast', message, 'error');
    }
  } catch (error) {
    console.error('删除日记失败:', error);
    emit('show-toast', '删除失败', 'error');
  } finally {
    showDeleteConfirmDialog.value = false;
    diaryIdToDelete.value = null;
  }
};

/**
 * 关闭回收站
 */
const handleClose = () => {
  emit('close');
};

// 组件显示时获取回收站日记列表
onMounted(() => {
  if (props.visible) {
    fetchTrashedDiaries();
  }
});

// 监听visible属性变化，当显示时重新获取回收站日记列表
watch(() => props.visible, (newVal) => {
  if (newVal) {
    fetchTrashedDiaries();
  }
});
</script>

<style scoped>
.trash-box-overlay {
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

.trash-box-card {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 700px;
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

.card-title {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin: 0;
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
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.batch-operations {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 16px;
}

.select-all-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  user-select: none;
}

.select-all-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.btn-batch-delete {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #EF5350, #E53935);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-batch-delete:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(239, 83, 80, 0.3);
}

.btn-batch-delete:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.trashed-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trashed-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 12px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.trashed-item:hover {
  background: #f0f1f2;
  transform: translateX(4px);
}

.trashed-item.selected {
  border-color: #2A9D8F;
  background: #e8f5f3;
}

.trashed-checkbox {
  display: flex;
  align-items: center;
  padding-top: 4px;
}

.trashed-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.trashed-info {
  flex: 1;
  min-width: 0;
}

.trashed-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trashed-content {
  font-size: 14px;
  color: #666;
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.trashed-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.trashed-actions {
  display: flex;
  gap: 8px;
  margin-left: 16px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: #666;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.restore-btn:hover {
  background: #2A9D8F;
  color: white;
}

.delete-btn:hover {
  background: #f44336;
  color: white;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  padding: 20px 28px;
  border-top: 1px solid #f5f5f5;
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

@media (max-width: 768px) {
  .trash-box-card {
    width: 95%;
    max-height: 90vh;
  }

  .card-body {
    padding: 20px;
  }

  .trashed-item {
    padding: 16px;
  }

  .trashed-title {
    font-size: 16px;
  }

  .trashed-content {
    font-size: 13px;
  }
}

/* 删除确认对话框样式 */
.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  backdrop-filter: blur(4px);
}

.confirm-card {
  background: white;
  border-radius: 20px;
  padding: 32px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.confirm-content {
  text-align: center;
  margin-bottom: 32px;
}

.confirm-content h3 {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin: 0 0 12px 0;
}

.confirm-content p {
  font-size: 14px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.btn-danger {
  background: #f44336;
  color: white;
}

.btn-danger:hover {
  background: #d32f2f;
}

/* 动画 */
.confirm-enter-active {
  animation: slideUp 0.3s ease-out;
}

.confirm-leave-active {
  animation: slideDown 0.3s ease-in;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes slideDown {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  to {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
}
</style>
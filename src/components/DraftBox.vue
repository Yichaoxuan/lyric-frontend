<template>
  <div class="draft-box-overlay" v-if="visible" @click.self="handleClose">
    <div class="draft-box-card">
      <div class="card-header">
        <h2 class="card-title">草稿箱</h2>
        <button class="close-btn" @click="handleClose">
          <font-awesome-icon :icon="faTimes" />
        </button>
      </div>
      
      <div class="card-body">
        <div v-if="drafts.length === 0" class="empty-state">
          <font-awesome-icon :icon="faFileAlt" class="empty-icon" />
          <p>暂无草稿</p>
        </div>
        <div v-else class="drafts-list">
          <div class="batch-operations">
            <label class="select-all-label">
              <input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
              <span>全选</span>
            </label>
            <button 
              class="btn btn-batch-delete" 
              @click="showBatchDeleteConfirm"
              :disabled="selectedDraftIds.length === 0"
            >
              <font-awesome-icon :icon="faTrashAlt" />
              批量删除 ({{ selectedDraftIds.length }})
            </button>
          </div>
          <div 
            v-for="draft in drafts" 
            :key="draft.id" 
            class="draft-item"
            :class="{ 'selected': selectedDraftIds.includes(draft.id) }"
            @click="handleEditDraft(draft)"
          >
            <div class="draft-checkbox" @click.stop>
              <input type="checkbox" v-model="selectedDraftIds" :value="draft.id" />
            </div>
            <div class="draft-info">
              <h3 class="draft-title">{{ draft.title || '未命名草稿' }}</h3>
              <p class="draft-content">{{ getPreviewContent(draft.content) }}</p>
              <div class="draft-meta">
                <span class="draft-date">{{ formatDate(draft.createdAt) }}</span>
                <span class="draft-words">{{ draft.wordCount || 0 }} 字</span>
              </div>
            </div>
            <div class="draft-actions">
              <button class="action-btn edit-btn" title="编辑">
                <font-awesome-icon :icon="faEdit" />
              </button>
              <button class="action-btn delete-btn" title="删除" @click.stop="showDeleteConfirm(draft.id)">
                <font-awesome-icon :icon="faTrashAlt" />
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
  <Transition name="confirm" v-if="showDeleteConfirmDialog">
    <div v-if="showDeleteConfirmDialog" class="confirm-overlay" @click.self="cancelDelete">
      <div class="confirm-card">
        <div class="confirm-content">
          <h3>确认删除</h3>
          <p>确定要永久删除这个草稿吗？此操作不可恢复！</p>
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
          <p>确定要永久删除选中的 {{ selectedDraftIds.length }} 个草稿吗？此操作不可恢复！</p>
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
import { faTimes, faTrashAlt, faEdit } from '@fortawesome/free-solid-svg-icons';
import { faFileAlt } from '@fortawesome/free-regular-svg-icons';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'edit-draft', 'show-toast']);

const drafts = ref([]);

// 删除确认对话框状态
const showDeleteConfirmDialog = ref(false);
const draftIdToDelete = ref(null);

// 批量删除状态
const selectAll = ref(false);
const selectedDraftIds = ref([]);
const showBatchDeleteConfirmDialog = ref(false);

/**
 * 获取所有草稿
 */
const fetchDrafts = async () => {
  try {
    console.log('正在获取草稿列表...');
    const response = await axios.get('/diary/queryDrafts');
    console.log('草稿列表:', response.data.data);
    
    if (response.data && response.data.data) {
      drafts.value = response.data.data;
    }
  } catch (error) {
    console.error('获取草稿失败:', error);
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
 * 编辑草稿
 */
const handleEditDraft = (draft) => {
  emit('edit-draft', draft);
  emit('close');
};

/**
 * 显示删除确认对话框
 */
const showDeleteConfirm = (draftId) => {
  draftIdToDelete.value = draftId;
  showDeleteConfirmDialog.value = true;
};

/**
 * 取消删除
 */
const cancelDelete = () => {
  showDeleteConfirmDialog.value = false;
  draftIdToDelete.value = null;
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
    selectedDraftIds.value = drafts.value.map(draft => draft.id);
  } else {
    selectedDraftIds.value = [];
  }
};

/**
 * 确认批量删除
 */
const confirmBatchDelete = async () => {
  if (selectedDraftIds.value.length === 0) return;
  
  try {
    console.log('正在批量删除草稿:', selectedDraftIds.value);
    const response = await axios.post('/diary/batchDeleteDrafts', selectedDraftIds.value);
    
    console.log('批量删除草稿响应:', response.data);
    
    if (response.data && response.data.code === '200') {
      // 从列表中移除删除的草稿
      drafts.value = drafts.value.filter(draft => !selectedDraftIds.value.includes(draft.id));
      console.log('草稿已批量删除');
      emit('show-toast', `已删除 ${selectedDraftIds.value.length} 个草稿`, 'success');
      selectedDraftIds.value = [];
      selectAll.value = false;
    } else {
      emit('show-toast', '批量删除失败', 'error');
    }
  } catch (error) {
    console.error('批量删除草稿失败:', error);
    emit('show-toast', '批量删除失败', 'error');
  } finally {
    showBatchDeleteConfirmDialog.value = false;
  }
};

/**
 * 确认删除（永久删除）
 */
const confirmDelete = async () => {
  if (!draftIdToDelete.value) return;
  
  try {
    console.log('正在永久删除草稿:', draftIdToDelete.value);
    const response = await axios.delete('/diary/deleteFromDraftTrash', {
      params: { diaryId: draftIdToDelete.value }
    });
    
    console.log('删除草稿响应:', response.data);
    
    if (response.data && response.data.code === '200') {
      // 从列表中移除删除的草稿
      drafts.value = drafts.value.filter(draft => draft.id !== draftIdToDelete.value);
      console.log('草稿已永久删除');
      emit('show-toast', '草稿已永久删除', 'success');
    } else {
      emit('show-toast', '删除失败', 'error');
    }
  } catch (error) {
    console.error('删除草稿失败:', error);
    emit('show-toast', '删除失败', 'error');
  } finally {
    showDeleteConfirmDialog.value = false;
    draftIdToDelete.value = null;
  }
};

/**
 * 关闭草稿箱
 */
const handleClose = () => {
  emit('close');
};

// 组件显示时获取草稿列表
onMounted(() => {
  if (props.visible) {
    fetchDrafts();
  }
});

// 监听visible属性变化，当显示时重新获取草稿列表
watch(() => props.visible, (newVal) => {
  if (newVal) {
    fetchDrafts();
  }
});
</script>

<style scoped>
.draft-box-overlay {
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

.draft-box-card {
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

.drafts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.draft-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.draft-item:hover {
  background: #f0f1f2;
  transform: translateX(4px);
}

.draft-item.selected {
  border-color: #2A9D8F;
  background: #e8f5f3;
}

.draft-checkbox {
  display: flex;
  align-items: center;
  padding-top: 4px;
}

.draft-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.draft-info {
  flex: 1;
  min-width: 0;
}

.draft-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.draft-content {
  font-size: 14px;
  color: #666;
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.draft-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.draft-actions {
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

.edit-btn:hover {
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
  .draft-box-card {
    width: 95%;
    max-height: 90vh;
  }
  
  .card-body {
    padding: 20px;
  }
  
  .draft-item {
    padding: 16px;
  }
  
  .draft-title {
    font-size: 16px;
  }
  
  .draft-content {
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
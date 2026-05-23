import { ref, onMounted, watch } from 'vue';
import axios from 'axios';

export function useDraftBox(props, emit) {
  const drafts = ref([]);
  const showDeleteConfirmDialog = ref(false);
  const draftIdToDelete = ref(null);
  const selectAll = ref(false);
  const selectedDraftIds = ref([]);
  const showBatchDeleteConfirmDialog = ref(false);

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

  const getPreviewContent = (content) => {
    if (!content) return '无内容';
    const plainText = content.replace(/[#*`>\[\]]/g, '').replace(/\n/g, ' ');
    return plainText.length > 100 ? plainText.substring(0, 100) + '...' : plainText;
  };

  const handleEditDraft = (draft) => {
    emit('edit-draft', draft);
    emit('close');
  };

  const showDeleteConfirm = (draftId) => {
    draftIdToDelete.value = draftId;
    showDeleteConfirmDialog.value = true;
  };

  const cancelDelete = () => {
    showDeleteConfirmDialog.value = false;
    draftIdToDelete.value = null;
  };

  const showBatchDeleteConfirm = () => {
    showBatchDeleteConfirmDialog.value = true;
  };

  const cancelBatchDelete = () => {
    showBatchDeleteConfirmDialog.value = false;
  };

  const toggleSelectAll = () => {
    if (selectAll.value) {
      selectedDraftIds.value = drafts.value.map(draft => draft.id);
    } else {
      selectedDraftIds.value = [];
    }
  };

  const confirmBatchDelete = async () => {
    if (selectedDraftIds.value.length === 0) return;
    
    try {
      console.log('正在批量删除草稿:', selectedDraftIds.value);
      const response = await axios.post('/diary/batchDeleteDrafts', selectedDraftIds.value);
      
      if (response.data && response.data.code === '200') {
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

  const confirmDelete = async () => {
    if (!draftIdToDelete.value) return;
    
    try {
      console.log('正在永久删除草稿:', draftIdToDelete.value);
      const response = await axios.delete('/diary/deleteFromDraftTrash', {
        params: { diaryId: draftIdToDelete.value }
      });
      
      if (response.data && response.data.code === '200') {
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

  const handleClose = () => {
    emit('close');
  };

  onMounted(() => {
    if (props.visible) {
      fetchDrafts();
    }
  });

  watch(() => props.visible, (newVal) => {
    if (newVal) {
      fetchDrafts();
    }
  });

  return {
    drafts,
    showDeleteConfirmDialog,
    draftIdToDelete,
    selectAll,
    selectedDraftIds,
    showBatchDeleteConfirmDialog,
    fetchDrafts,
    formatDate,
    getPreviewContent,
    handleEditDraft,
    showDeleteConfirm,
    cancelDelete,
    showBatchDeleteConfirm,
    cancelBatchDelete,
    toggleSelectAll,
    confirmBatchDelete,
    confirmDelete,
    handleClose
  };
}

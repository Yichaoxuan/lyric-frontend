import { ref, onMounted, watch } from 'vue';
import axios from 'axios';

export function useTrashBox(props, emit) {
  const trashedDiaries = ref([]);
  const showDeleteConfirmDialog = ref(false);
  const diaryIdToDelete = ref(null);
  const selectAll = ref(false);
  const selectedDiaryIds = ref([]);
  const showBatchDeleteConfirmDialog = ref(false);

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

  const handleRestoreDiary = async (diaryId) => {
    try {
      console.log('正在恢复日记:', diaryId);
      const response = await axios.post('/diary/restoreFromTrash', null, {
        params: { diaryId: diaryId }
      });
      
      if (response.data && response.data.code === '200') {
        trashedDiaries.value = trashedDiaries.value.filter(diary => diary.id !== diaryId);
        console.log('日记已恢复');
        emit('show-toast', '日记已恢复', 'success');
      } else {
        emit('show-toast', '恢复失败', 'error');
      }
    } catch (error) {
      console.error('恢复日记失败:', error);
      emit('show-toast', '恢复失败', 'error');
    }
  };

  const showDeleteConfirm = (diaryId) => {
    diaryIdToDelete.value = diaryId;
    showDeleteConfirmDialog.value = true;
  };

  const cancelDelete = () => {
    showDeleteConfirmDialog.value = false;
    diaryIdToDelete.value = null;
  };

  const showBatchDeleteConfirm = () => {
    showBatchDeleteConfirmDialog.value = true;
  };

  const cancelBatchDelete = () => {
    showBatchDeleteConfirmDialog.value = false;
  };

  const toggleSelectAll = () => {
    if (selectAll.value) {
      selectedDiaryIds.value = trashedDiaries.value.map(diary => diary.id);
    } else {
      selectedDiaryIds.value = [];
    }
  };

  const confirmBatchDelete = async () => {
    if (selectedDiaryIds.value.length === 0) return;
    
    try {
      console.log('正在批量删除回收站日记:', selectedDiaryIds.value);
      const response = await axios.post('/diary/batchDeleteTrashedDiaries', selectedDiaryIds.value);
      
      if (response.data && response.data.code === '200') {
        trashedDiaries.value = trashedDiaries.value.filter(diary => !selectedDiaryIds.value.includes(diary.id));
        console.log('回收站日记已批量删除');
        emit('show-toast', `已删除 ${selectedDiaryIds.value.length} 个日记`, 'success');
        selectedDiaryIds.value = [];
        selectAll.value = false;
      } else {
        emit('show-toast', '批量删除失败', 'error');
      }
    } catch (error) {
      console.error('批量删除回收站日记失败:', error);
      emit('show-toast', '批量删除失败', 'error');
    } finally {
      showBatchDeleteConfirmDialog.value = false;
    }
  };

  const confirmDelete = async () => {
    if (!diaryIdToDelete.value) return;
    
    try {
      console.log('正在永久删除日记:', diaryIdToDelete.value);
      const response = await axios.delete('/diary/deleteFromDraftTrash', {
        params: { diaryId: diaryIdToDelete.value }
      });
      
      if (response.data && response.data.code === '200') {
        trashedDiaries.value = trashedDiaries.value.filter(diary => diary.id !== diaryIdToDelete.value);
        console.log('日记已永久删除');
        emit('show-toast', '日记已永久删除', 'success');
      } else {
        emit('show-toast', '删除失败', 'error');
      }
    } catch (error) {
      console.error('删除日记失败:', error);
      emit('show-toast', '删除失败', 'error');
    } finally {
      showDeleteConfirmDialog.value = false;
      diaryIdToDelete.value = null;
    }
  };

  const handleClose = () => {
    emit('close');
  };

  onMounted(() => {
    if (props.visible) {
      fetchTrashedDiaries();
    }
  });

  watch(() => props.visible, (newVal) => {
    if (newVal) {
      fetchTrashedDiaries();
    }
  });

  return {
    trashedDiaries,
    showDeleteConfirmDialog,
    diaryIdToDelete,
    selectAll,
    selectedDiaryIds,
    showBatchDeleteConfirmDialog,
    fetchTrashedDiaries,
    formatDate,
    getPreviewContent,
    handleRestoreDiary,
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

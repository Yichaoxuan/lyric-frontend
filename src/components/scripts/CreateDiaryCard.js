import { ref, watch, computed } from 'vue';
import axios from 'axios';

export function useCreateDiary(props, emit) {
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

  const initDiary = async () => {
    if (props.visible) {
      if (props.draft) {
        diary.value = {
          title: props.draft.title || '',
          diaryDate: props.draft.diaryDate || new Date().toISOString().split('T')[0],
          content: props.draft.content || ''
        };
        draftId.value = props.draft.id;
        
        if (props.draft.contentFormat === 'RICH_TEXT' && richTextEditor.value) {
          setTimeout(() => {
            richTextEditor.value.innerHTML = diary.value.content;
          }, 100);
        }
      } else {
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
          
          if (response.data && response.data.code === '200') {
            draftId.value = response.data.data;
          } else {
            console.error('创建草稿失败:', response.data.message);
          }
        } catch (error) {
          console.error('创建草稿失败:', error);
        }
      }
    }
  };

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
      
      const response = await axios.post('/diary/saveDiary', diaryData);
      
      if (response.data && response.data.code === '200') {
        alert('日记保存成功');
        emit('close');
      } else {
        alert('保存日记失败：' + (response.data.message || '未知错误'));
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
      
      if (saveResponse.data && saveResponse.data.code === '200') {
        alert('草稿保存成功');
      } else {
        alert('保存草稿失败：' + (saveResponse.data.message || '未知错误'));
      }
    } catch (error) {
      console.error('保存草稿失败:', error);
      alert('保存草稿失败，请重试');
    }
  };

  watch(() => props.visible, initDiary);

  return {
    draftId,
    richTextEditor,
    toolbars,
    diary,
    currentDate,
    wordCount,
    updateRichTextContent,
    onUploadImg,
    handleClose,
    handleDelete,
    handleEdit,
    handleSave,
    handleSaveDraft
  };
}

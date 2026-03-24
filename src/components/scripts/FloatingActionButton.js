import { ref } from 'vue';

export function useFloatingActionButton(emit) {
  const isOpen = ref(false);

  const options = [
    { id: 1, label: 'Markdown', icon: 'file-alt' },
    { id: 2, label: '富文本', icon: 'edit' },
    { id: 3, label: '草稿箱', icon: 'box' },
    { id: 4, label: '回收站', icon: 'trash-alt' }
  ];

  const toggleFab = () => {
    isOpen.value = !isOpen.value;
  };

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
    }
  };

  const getWrapperStyle = (index) => {
    const radius = 95;
    const totalAngle = 95;
    const startAngle = 180;
    const angleStep = totalAngle / (options.length - 1);
    const angle = startAngle + (index * angleStep);
    const radian = (angle * Math.PI) / 180;
    
    const x = Math.cos(radian) * radius;
    const y = Math.sin(radian) * radius;
    
    const delay = index * 0.05;
    
    return {
      '--target-x': `${x}px`,
      '--target-y': `${y}px`,
      '--delay': `${delay}s`
    };
  };

  return {
    isOpen,
    options,
    toggleFab,
    handleOptionClick,
    getWrapperStyle
  };
}

import { ref, watch } from 'vue';

export function useToastMessage(props, emit) {
  const internalVisible = ref(false);

  const handleClose = () => {
    emit('close');
  };

  watch(() => props.visible, (newValue) => {
    if (newValue) {
      setTimeout(() => {
        emit('close');
      }, props.duration);
    }
  });

  return {
    handleClose
  };
}

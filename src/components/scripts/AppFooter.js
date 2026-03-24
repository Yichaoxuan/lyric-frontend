import { ref, onMounted } from 'vue';

export function usePoetry() {
  const poetry = ref({
    content: '...',
    author: ''
  });

  const getPoetry = () => {
    if (window.jinrishici) {
      window.jinrishici.load(function(result) {
        poetry.value.content = result.data.content;
        poetry.value.author = result.data.origin.author;
      });
    }
  };

  const initPoetry = () => {
    onMounted(() => {
      if (typeof window.jinrishici === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://sdk.jinrishici.com/v2/browser/jinrishici.js';
        script.charset = 'utf-8';
        script.onload = getPoetry;
        document.head.appendChild(script);
      } else {
        getPoetry();
      }
    });
  };

  return {
    poetry,
    initPoetry
  };
}

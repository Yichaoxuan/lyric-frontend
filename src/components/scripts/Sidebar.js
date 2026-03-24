import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';

export function useSidebar(emit) {
  const sidebarRef = ref(null);
  const menuItemRefs = ref([]);
  const activeCard = ref(null);
  const cardPosition = ref({});
  const loading = ref(false);
  const error = ref('');
  const themeTags = ref([]);
  const personTags = ref([]);
  const locationTags = ref([]);
  const eventTags = ref([]);

  const menuItems = ref([
    { id: 1, name: '主题', icon: ['fas', 'tags'] },
    { id: 2, name: '人物', icon: ['fas', 'users'] },
    { id: 3, name: '地点', icon: ['fas', 'map-marker-alt'] },
    { id: 4, name: '事件', icon: ['fas', 'calendar-alt'] }
  ]);

  const setMenuItemRef = (el, index) => {
    if (el) {
      menuItemRefs.value[index] = el;
    }
  };

  const handleItemClick = async (item, index) => {
    if (item.id === 3) {
      await openMapCard();
    } else if (activeCard.value?.item.id === item.id) {
      closeCard();
    } else {
      activeCard.value = { item };
      calculateCardPosition(index);
      await fetchTags(item.id);
    }
  };

  const calculateCardPosition = (index) => {
    const menuItem = menuItemRefs.value[index];
    if (menuItem && sidebarRef.value) {
      const sidebarRect = sidebarRef.value.getBoundingClientRect();
      
      cardPosition.value = {
        top: `${menuItem.offsetTop - 10}px`,
        left: `${sidebarRect.width + 10}px`
      };
    }
  };

  const closeCard = () => {
    activeCard.value = null;
  };

  const handleClickOutside = (event) => {
    if (sidebarRef.value && !sidebarRef.value.contains(event.target)) {
      closeCard();
    }
  };

  const fetchTags = async (itemId) => {
    loading.value = true;
    error.value = '';
    
    try {
      let response;
      switch (itemId) {
        case 1:
          response = await axios.get('/tag/base/queryByType?tagType=THEME');
          if (response.data && response.data.data) {
            themeTags.value = response.data.data;
          }
          break;
        case 2:
          response = await axios.get('/tag/person/queryAll');
          if (response.data && response.data.data) {
            personTags.value = response.data.data;
          }
          break;
        case 3:
          response = await axios.get('/tag/location/queryAll');
          if (response.data && response.data.data) {
            locationTags.value = response.data.data;
          }
          break;
        case 4:
          response = await axios.get('/tag/event/togEvent/queryAll');
          if (response.data && response.data.data) {
            eventTags.value = response.data.data;
          }
          break;
      }
    } catch (err) {
      error.value = '获取标签失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const getRandomColor = (id) => {
    const colors = ['#2A9D8F', '#26A69A', '#4DB6AC', '#80CBC4', '#B2DFDB', '#E0F2F1', '#009688', '#00796B'];
    return colors[id % colors.length];
  };

  onMounted(() => {
    document.addEventListener('click', handleClickOutside);
  });

  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside);
  });

  return {
    sidebarRef,
    menuItemRefs,
    activeCard,
    cardPosition,
    loading,
    error,
    themeTags,
    personTags,
    locationTags,
    eventTags,
    menuItems,
    setMenuItemRef,
    handleItemClick,
    calculateCardPosition,
    closeCard,
    fetchTags,
    getRandomColor
  };
}

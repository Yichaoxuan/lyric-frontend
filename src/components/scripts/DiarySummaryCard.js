import { defineProps, computed } from 'vue';

export function useDiarySummary(props, emit) {
  const positionStyle = computed(() => {
    const { x, y } = props.position;
    return {
      left: `calc(50% + ${x}px)`,
      top: `calc(50% - ${y}px)`
    };
  });

  const handleDelete = () => {
    emit('delete', props.diary.id);
  };

  const handleCardClick = () => {
    emit('view', props.diary);
  };

  const getWeatherIconClass = () => {
    const weatherIcon = props.diary.weatherIcon;
    if (weatherIcon) {
      return `qi-${weatherIcon}`;
    }
    return 'qi-100';
  };

  const getMoodIcon = () => {
    const score = props.diary.emotionalLevel || 0;
    if (score > 1) return '😊';
    if (score > 0) return '😐';
    if (score > -1) return '😕';
    return '😢';
  };

  const getEmotionScore = () => {
    return props.diary.emotionalLevel || 0;
  };

  const isPositiveScore = () => {
    return getEmotionScore() > 0;
  };

  const isNegativeScore = () => {
    return getEmotionScore() < 0;
  };

  const isHeartActive = (index) => {
    const score = getEmotionScore();
    const centerIndex = 6;
    
    if (score > 0) {
      return index >= centerIndex && index <= centerIndex + score;
    } else if (score < 0) {
      return index <= centerIndex && index >= centerIndex + score;
    } else {
      return index === centerIndex;
    }
  };

  const getThemeTags = () => {
    const tags = props.diary.tags || [];
    return tags.filter(tag => tag.tagType === 'THEME');
  };

  const getMoodTags = () => {
    const tags = props.diary.tags || [];
    return tags.filter(tag => tag.tagType === 'MOOD');
  };

  const getLocationName = () => {
    const locations = props.diary.locations || [];
    
    if (locations.length > 0) {
      return locations[0].name;
    }
    
    return '未知地点';
  };

  return {
    positionStyle,
    handleDelete,
    handleCardClick,
    getWeatherIconClass,
    getMoodIcon,
    getEmotionScore,
    isPositiveScore,
    isNegativeScore,
    isHeartActive,
    getThemeTags,
    getMoodTags,
    getLocationName
  };
}

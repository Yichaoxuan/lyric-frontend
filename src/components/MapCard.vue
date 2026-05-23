<template>
  <div v-if="visible" class="map-overlay" @click="handleOverlayClick">
    <div class="map-card" @click.stop>
      <div class="map-card-header">
        <span class="map-card-title">地点地图</span>
        <button class="close-btn" @click="closeMap">
          <font-awesome-icon :icon="['fas', 'times']" />
        </button>
      </div>
      <div class="map-card-content">
        <div v-show="loading" class="map-loading">
          <span class="loading-spinner"></span>
          <span>正在加载地图...</span>
        </div>
        <div v-show="error" class="map-error">
          <span>{{ error }}</span>
        </div>
        <div ref="mapContainer" class="amap-container"></div>
        <div class="map-info">
          <span class="map-tip">点击标记查看详情</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue';
import AMapLoader from '@amap/amap-jsapi-loader';
import { diaryApi } from '@/api/diary';
import { tagApi } from '@/api/tag';
import { settingsApi } from '@/api/settings';
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['close', 'openDiary']);
const loading = ref(false);
const error = ref('');
const mapContainer = ref(null);
const mapInstance = ref(null);
const AMap = ref(null);
const locationMarkers = ref([]);
const amapConfig = ref({ key: '', securityCode: '' });
watch(() => props.visible, (newVal) => {
  if (newVal) {
    openMap();
  } else {
    destroyMap();
  }
});
const handleOverlayClick = () => {
  closeMap();
};
const closeMap = () => {
  emit('close');
};
const handleMapClick = (e) => {
  const target = e.originEvent?.target;
  if (target && target.closest) {
    const diaryItem = target.closest('.diary-item');
    if (diaryItem) {
      const diaryId = parseInt(diaryItem.getAttribute('data-diary-id'));
      if (diaryId) {
        const location = locationMarkers.value.find(loc =>
          loc.diaries && loc.diaries.some(d => d.id === diaryId)
        );
        if (location) {
          const diary = location.diaries.find(d => d.id === diaryId);
          if (diary) {
            emit('openDiary', diary);
            closeMap();
          }
        }
      }
    }
  }
};
const openMap = async () => {
  loading.value = true;
  error.value = '';
  window.__mapDiaryClickHandler = (locationId, diaryId) => {
    const diaries = window.__mapDiaryData?.[locationId];
    if (diaries) {
      const diary = diaries.find(d => d.id === diaryId);
      if (diary) {
        emit('openDiary', diary);
        closeMap();
      }
    }
  };
  await nextTick();
  try {
    const configRes = await settingsApi.getUserSettings();
    const apiConfig = configRes.data?.data?.api;
    if (apiConfig?.mapWebJSKey && apiConfig?.mapSecurityCode) {
      amapConfig.value = {
        key: apiConfig.mapWebJSKey,
        securityCode: apiConfig.mapSecurityCode
      };
    } else {
      throw new Error('高德地图配置未找到');
    }
    await initMap();
  } catch (err) {
    console.error('获取地图配置失败:', err);
    error.value = '获取地图配置失败，请检查配置';
    loading.value = false;
  }
};
const initMap = async () => {
  try {
    window._AMapSecurityConfig = {
      securityJsCode: amapConfig.value.securityCode
    };
    AMap.value = await AMapLoader.load({
      key: amapConfig.value.key,
      version: '2.0',
      plugins: ['AMap.Geocoder', 'AMap.PlaceSearch', 'AMap.AutoComplete']
    });
    await nextTick();
    if (!mapContainer.value) {
      throw new Error('地图容器未找到');
    }
    mapInstance.value = new AMap.value.Map(mapContainer.value, {
      viewMode: '3D',
      zoom: 5,
      center: [116.397428, 39.90923],
      defaultCursor: 'pointer'
    });
    mapInstance.value.on('click', handleMapClick);
    await fetchDiariesAndLocations();
  } catch (err) {
    console.error('地图加载失败:', err);
    error.value = '地图加载失败，请检查网络连接';
    loading.value = false;
  }
};
const fetchDiariesAndLocations = async () => {
  try {
    const locationsRes = await tagApi.queryAllLocations();
    const locations = locationsRes.data?.data || [];
    const locationsWithCoords = locations.filter(loc => loc.longitude && loc.latitude);
    const markers = [];
    for (const location of locationsWithCoords) {
      try {
        const diariesRes = await diaryApi.queryDiariesByLocationId(location.id);
        const diaries = diariesRes.data?.data || [];
        if (diaries.length > 0) {
          markers.push({
            ...location,
            diaries: diaries,
            diaryCount: diaries.length
          });
        }
      } catch (err) {
        console.error(`获取地点 ${location.name} 的日记失败:`, err);
      }
    }
    locationMarkers.value = markers;
    addMarkers();
  } catch (err) {
    console.error('获取数据失败:', err);
    error.value = '获取数据失败，请稍后重试';
    loading.value = false;
  }
};
const addMarkers = () => {
  if (!mapInstance.value || !AMap.value) return;
  const markerList = [];
  locationMarkers.value.forEach((location) => {
    const marker = new AMap.value.Marker({
      position: [location.longitude, location.latitude],
      title: location.name
    });
    let diaryListHtml = '';
    if (location.diaries && location.diaries.length > 0) {
      window.__mapDiaryData = window.__mapDiaryData || {};
      window.__mapDiaryData[location.id] = location.diaries;
      diaryListHtml = location.diaries.slice(0, 5).map(diary =>
        `<div class="diary-item" data-diary-id="${diary.id}" onclick="if(window.__mapDiaryClickHandler){window.__mapDiaryClickHandler(${location.id},${diary.id});}" style="padding: 10px 0; border-bottom: 1px solid #f5f5f5; cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.background='#f9f9f9';" onmouseout="this.style.background='transparent';">
          <div style="font-size: 14px; color: #333; font-weight: 500; margin-bottom: 4px;">${diary.title || '无标题'}</div>
          <div style="font-size: 12px; color: #999;">${diary.diaryDate || ''}</div>
        </div>`
      ).join('');
      if (location.diaries.length > 5) {
        diaryListHtml += `<div style="padding: 10px 0; font-size: 12px; color: #5a9fd4; text-align: center; font-weight: 500;">还有 ${location.diaries.length - 5} 篇日记...</div>`;
      }
    }
    const infoWindow = new AMap.value.InfoWindow({
      isCustom: true,
      content: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 0; min-width: 240px; max-width: 300px; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.12); background: white;">
          <div style="background: linear-gradient(135deg, #fefcf9 0%, #fff9e6 100%); padding: 16px 16px 14px; position: relative;">
            <button onclick="if(window.__currentInfoWindow){window.__currentInfoWindow.close();}" style="position: absolute; top: 8px; right: 8px; background: rgba(255,255,255,0.8); border: none; border-radius: 50%; width: 24px; height: 24px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #999; font-size: 14px; line-height: 1; transition: all 0.2s;" onmouseover="this.style.background='#f5f5f5'; this.style.color='#333';" onmouseout="this.style.background='rgba(255,255,255,0.8)'; this.style.color='#999';">×</button>
            <h3 style="margin: 0; font-size: 17px; font-weight: 600; line-height: 1.4; color: #333;">${location.name}</h3>
            <p style="margin: 6px 0 0 0; font-size: 12px; color: #999;">${location.description || '暂无描述'}</p>
          </div>
          <div style="padding: 14px 16px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #f0f0f0;">
              <span style="color: #5a9fd4;">📝</span>
              <span style="font-size: 13px; color: #5a9fd4; font-weight: 600;">${location.diaryCount} 篇日记</span>
            </div>
            <div class="diary-list">${diaryListHtml}</div>
          </div>
        </div>
      `,
      offset: new AMap.value.Pixel(0, -30)
    });
    marker.on('click', () => {
      window.__currentInfoWindow = infoWindow;
      infoWindow.open(mapInstance.value, marker.getPosition());
    });
    markerList.push(marker);
    mapInstance.value.add(marker);
  });
  if (markerList.length > 0) {
    mapInstance.value.setFitView(markerList);
  }
  loading.value = false;
};
const destroyMap = () => {
  locationMarkers.value = [];
  if (mapInstance.value) {
    mapInstance.value.destroy();
    mapInstance.value = null;
  }
  AMap.value = null;
  delete window.__mapDiaryClickHandler;
  delete window.__mapDiaryData;
  loading.value = false;
  error.value = '';
};
onUnmounted(() => {
  destroyMap();
});
</script>

<style scoped>
.map-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.map-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 1200px;
  height: 80vh;
  max-height: 800px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.map-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

.map-card-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  letter-spacing: 0.5px;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  color: #999;
  font-size: 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #333;
  transform: rotate(90deg);
}

.map-card-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
}

.map-loading,
.map-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #999;
  background: white;
  z-index: 10;
}

.map-loading {
  gap: 12px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 3px solid #e0e0e0;
  border-top-color: #2A9D8F;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.amap-container {
  flex: 1;
  width: 100%;
  height: 100%;
}

.map-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: #f8f9fa;
  border-top: 1px solid #e0e0e0;
}

.location-count {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.map-tip {
  font-size: 13px;
  color: #999;
}
</style>

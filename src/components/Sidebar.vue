<template>
  <div class="sidebar-layout-container">
    <div class="sidebar" ref="sidebarRef">
      <div class="sidebar-capsule">
        <div 
          v-for="(item, index) in menuItems" 
          :key="item.id"
          class="menu-item"
          :ref="el => setMenuItemRef(el, index)"
          @click="handleItemClick(item, index)"
        >
          <div class="icon-wrapper">
            <font-awesome-icon :icon="item.icon" />
          </div>
          <span class="item-text">{{ item.name }}</span>
        </div>
      </div>
      
      <div 
        v-if="activeCard" 
        class="popup-card" 
        :style="cardPosition"
        @click.stop
      >
        <div class="card-header">
          <span class="card-title">{{ activeCard.item.name }}</span>
          <button class="close-btn" @click="closeCard">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
        <div class="card-content">
          <div v-if="activeCard.item.id === 1" class="tags-container">
            <div v-if="loading" class="loading-state">
              <span class="loading-spinner"></span>
              <span>加载中...</span>
            </div>
            <div v-else-if="error" class="error-state">
              <span>{{ error }}</span>
            </div>
            <div v-else class="theme-tags">
              <span 
                v-for="tag in themeTags" 
                :key="tag.id"
                class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                :title="tag.description || tag.name"
                @click.stop="handleTagClick(tag)"
              >
                {{ tag.name }}
              </span>
            </div>
            <div v-if="!loading && !error && themeTags.length === 0" class="empty-state">
              <span>暂无主题标签</span>
            </div>
          </div>
          <div v-else-if="activeCard.item.id === 2" class="content-placeholder">
            <div v-if="loading" class="loading-state">
              <span class="loading-spinner"></span>
              <span>加载中...</span>
            </div>
            <div v-else-if="personTags.length === 0" class="empty-state">
              <span>暂无人物标签</span>
            </div>
            <div v-else class="tags-container">
              <span 
                v-for="tag in personTags" 
                :key="tag.id"
                class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                @click.stop="handleTagClick(tag, 'person')"
              >
                {{ tag.name }}
              </span>
            </div>
          </div>
          <div v-else-if="activeCard.item.id === 3" class="content-placeholder">
            <div v-if="loading" class="loading-state">
              <span class="loading-spinner"></span>
              <span>加载中...</span>
            </div>
            <div v-else-if="locationTags.length === 0" class="empty-state">
              <span>暂无地点标签</span>
            </div>
            <div v-else class="tags-container">
              <span 
                v-for="tag in locationTags" 
                :key="tag.id"
                class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                @click.stop="handleTagClick(tag, 'location')"
              >
                {{ tag.name }}
              </span>
            </div>
          </div>
          <div v-else-if="activeCard.item.id === 4" class="content-placeholder">
            <div v-if="loading" class="loading-state">
              <span class="loading-spinner"></span>
              <span>加载中...</span>
            </div>
            <div v-else-if="eventTags.length === 0" class="empty-state">
              <span>暂无事件标签</span>
            </div>
            <div v-else class="tags-container">
              <span 
                v-for="tag in eventTags" 
                :key="tag.id"
                class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                @click.stop="handleTagClick(tag, 'event')"
              >
                {{ tag.name }}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div 
        v-if="diaryListCard" 
        class="diary-list-card" 
        :style="diaryListCardPosition"
        @click.stop
      >
        <div class="diary-list-header">
          <span class="diary-list-title">{{ diaryListCard.tag.name }} - 相关日记</span>
          <button class="close-btn" @click="closeDiaryListCard">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
        <div class="diary-list-content">
          <div v-if="diaryListLoading" class="loading-state">
            <span class="loading-spinner"></span>
            <span>加载中...</span>
          </div>
          <div v-else-if="diaryListError" class="error-state">
            <span>{{ diaryListError }}</span>
          </div>
          <div v-else-if="diaryList.length === 0" class="empty-state">
            <span>暂无相关日记</span>
          </div>
          <div v-else class="diary-items">
            <div 
              v-for="diary in diaryList" 
              :key="diary.id" 
              class="diary-item"
              @click.stop="handleDiaryClick(diary)"
            >
              <div class="diary-item-header">
                <i :class="getWeatherIconClass(diary)"></i>
                <span class="diary-item-title">{{ diary.title }}</span>
              </div>
              <div class="diary-item-meta">
                <span class="diary-item-date">{{ diary.diaryDate }}</span>
                <span class="diary-item-summary">{{ diary.summary }}</span>
              </div>
              <div class="diary-item-footer">
                <div class="diary-item-emotion">
                  <span class="emotion-emoji">{{ getMoodIcon(diary.emotionalLevel) }}</span>
                  <span class="emotion-score">{{ diary.emotionalLevel }}</span>
                </div>
                <span class="diary-item-words">{{ diary.wordCount }} 字</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div 
      v-if="mapCardVisible" 
      class="map-overlay"
      @click="closeMapCard"
    >
      <div class="map-card" @click.stop>
        <div class="map-card-header">
          <span class="map-card-title">地点地图</span>
          <button class="close-btn" @click="closeMapCard">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
        <div class="map-card-content">
          <div v-if="mapCardLoading" class="map-loading">
            <span class="loading-spinner"></span>
            <span>正在加载地图...</span>
          </div>
          <div v-else-if="mapCardError" class="map-error">
            <span>{{ mapCardError }}</span>
          </div>
          <div v-else class="map-container-wrapper">
            <div id="baidu-map-container" class="baidu-map"></div>
            <div class="map-info">
              <span class="location-count">共 {{ locationMarkers.length }} 个地点</span>
              <span class="map-tip">点击标记查看详情</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div 
      v-if="personDetailCard" 
      class="person-overlay"
      @click="closePersonDetailCard"
    >
      <div class="person-card" @click.stop>
        <div class="person-card-header">
          <span class="person-card-title">{{ currentPerson?.name }}</span>
          <button class="close-btn" @click="closePersonDetailCard">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
        <div class="person-card-content">
          <div v-if="personDetailLoading" class="person-loading">
            <span class="loading-spinner"></span>
            <span>正在加载事件...</span>
          </div>
          <div v-else-if="personDetailError" class="person-error">
            <span>{{ personDetailError }}</span>
          </div>
          <div v-else class="person-events-wrapper">
            <div class="person-events-header">
              <span class="events-count">共 {{ personEvents.length }} 个事件</span>
            </div>
            <div class="person-events-list">
              <div 
                v-for="event in personEvents" 
                :key="event.id"
                class="event-item"
              >
                <div class="event-item-header">
                  <span class="event-item-name">{{ event.name }}</span>
                  <span class="event-item-count">{{ event.diaryCount }} 篇日记</span>
                </div>
                <div class="event-item-dates">
                  <span class="event-date">{{ event.firstDate }} - {{ event.lastDate }}</span>
                </div>
              </div>
              <div v-if="personEvents.length === 0" class="empty-state">
                <span>暂无相关事件</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import axios from 'axios';

const menuItems = ref([
  { id: 1, name: '主题', icon: ['fas', 'tags'] },
  { id: 2, name: '人物', icon: ['fas', 'users'] },
  { id: 3, name: '地点', icon: ['fas', 'map-marker-alt'] },
  { id: 4, name: '事件', icon: ['fas', 'calendar-alt'] }
]);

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

const diaryListCard = ref(null);
const diaryListCardPosition = ref({});
const diaryListLoading = ref(false);
const diaryListError = ref('');
const diaryList = ref([]);

const mapCardVisible = ref(false);
const mapCardLoading = ref(false);
const mapCardError = ref('');
const locationMarkers = ref([]);
const baiduMapInstance = ref(null);

const personDetailCard = ref(false);
const personDetailLoading = ref(false);
const personDetailError = ref('');
const currentPerson = ref(null);
const personEvents = ref([]);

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
      default:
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

const handleTagClick = async (tag, tagType = 'base') => {
  // 如果是人物标签，打开人物详情卡片
  if (tagType === 'person') {
    await openPersonDetailCard(tag);
  } else {
    // 其他标签打开日记列表卡片
    diaryListCard.value = { tag, tagType };
    calculateDiaryListCardPosition();
    await fetchDiaryListByTag(tag.id, tagType);
  }
};

const openPersonDetailCard = async (person) => {
  console.log('打开人物详情卡片:', person.name);
  personDetailCard.value = true;
  personDetailLoading.value = true;
  personDetailError.value = '';
  currentPerson.value = person;
  
  await fetchPersonEvents(person.id);
};

const fetchPersonEvents = async (personId) => {
  personDetailLoading.value = true;
  personDetailError.value = '';
  personEvents.value = [];
  
  try {
    console.log('正在获取人物事件...', personId);
    const response = await axios.get(`/diary/queryDiariesByPersonId?personId=${personId}`);
    console.log('人物事件数据:', response.data.data);
    
    if (response.data && response.data.data) {
      // 从日记中提取事件信息
      const eventsMap = new Map();
      response.data.data.forEach(diary => {
        if (diary.eventName && !eventsMap.has(diary.eventId)) {
          eventsMap.set(diary.eventId, {
            id: diary.eventId,
            name: diary.eventName,
            diaryCount: 1,
            firstDate: diary.diaryDate,
            lastDate: diary.diaryDate
          });
        } else if (diary.eventName && eventsMap.has(diary.eventId)) {
          const event = eventsMap.get(diary.eventId);
          event.diaryCount++;
          if (diary.diaryDate < event.firstDate) {
            event.firstDate = diary.diaryDate;
          }
          if (diary.diaryDate > event.lastDate) {
            event.lastDate = diary.diaryDate;
          }
        }
      });
      
      personEvents.value = Array.from(eventsMap.values());
      console.log(`成功获取 ${personEvents.value.length} 个事件`);
    }
  } catch (err) {
    console.error('获取人物事件失败:', err);
    personDetailError.value = '获取事件数据失败，请稍后重试';
  } finally {
    personDetailLoading.value = false;
  }
};

const closePersonDetailCard = () => {
  personDetailCard.value = false;
  currentPerson.value = null;
  personEvents.value = [];
};

const calculateDiaryListCardPosition = () => {
  if (sidebarRef.value) {
    const sidebarRect = sidebarRef.value.getBoundingClientRect();
    
    diaryListCardPosition.value = {
      top: '20px',
      left: `${sidebarRect.width + 20}px`
    };
  }
};

const fetchDiaryListByTag = async (tagId, tagType) => {
  diaryListLoading.value = true;
  diaryListError.value = '';
  diaryList.value = [];
  
  try {
    let response;
    if (tagType === 'base') {
      response = await axios.get(`/diary/queryDiariesByTagId?tagId=${tagId}`);
    } else if (tagType === 'person') {
      response = await axios.get(`/diary/queryDiariesByPersonId?personId=${tagId}`);
    } else if (tagType === 'location') {
      response = await axios.get(`/diary/queryDiariesByLocationId?locationId=${tagId}`);
    } else if (tagType === 'event') {
      response = await axios.get(`/diary/queryDiariesByEventId?eventId=${tagId}`);
    }
    
    if (response.data && response.data.data) {
      diaryList.value = response.data.data;
    }
  } catch (err) {
    diaryListError.value = '获取日记列表失败，请稍后重试';
  } finally {
    diaryListLoading.value = false;
  }
};

const closeDiaryListCard = () => {
  diaryListCard.value = null;
  diaryList.value = [];
};

const handleDiaryClick = (diary) => {
  emit('view-diary', diary);
};

const getWeatherIconClass = (diary) => {
  if (diary.weatherIcon) {
    return `qi-${diary.weatherIcon}`;
  }
  return 'qi-100';
};

const getMoodIcon = (emotionalLevel) => {
  const score = emotionalLevel || 0;
  if (score > 1) return '😊';
  if (score > 0) return '😐';
  if (score > -1) return '😕';
  return '😢';
};

const emit = defineEmits(['view-diary']);

const openMapCard = async () => {
  mapCardVisible.value = true;
  mapCardLoading.value = true;
  mapCardError.value = '';
  
  await loadBaiduMapScript();
  await fetchAllLocations();
};

const loadBaiduMapScript = () => {
  return new Promise((resolve, reject) => {
    // 检查是否已经加载
    if (window.BMapGL) {
      console.log('百度地图 GL 脚本已加载，直接使用');
      resolve();
      return;
    }
    
    console.log('开始加载百度地图 GL 脚本...');
    
    // 百度地图异步加载回调处理
    window.onBMapGLCallback = function () {
      console.log('百度地图 GL 脚本初始化成功...');
      console.log('window.BMapGL:', window.BMapGL);
      resolve();
    };
    
    const script = document.createElement('script');
    script.src = 'https://api.map.baidu.com/api?v=1.0&type=webgl&ak=RHiP4K23NHYuTEYOvRs7CGsYCqS2qufr&callback=onBMapGLCallback';
    script.type = 'text/javascript';
    
    script.onerror = (err) => {
      console.error('百度地图 GL 脚本加载失败:', err);
      mapCardError.value = '地图加载失败，请检查网络连接';
      reject(new Error('Failed to load Baidu Map GL script'));
    };
    
    document.body.appendChild(script);
    console.log('百度地图 GL 脚本已添加到页面');
    
    // 添加超时检测
    let timeout = 0;
    const interval = setInterval(() => {
      // 超时10秒加载失败
      if (timeout >= 20) {
        clearInterval(interval);
        console.error('百度地图 GL 脚本初始化失败...');
        mapCardError.value = '地图加载超时，请刷新页面重试';
        reject(new Error('Baidu Map GL script timeout'));
      }
      
      // 加载成功
      if (window.BMapGL) {
        clearInterval(interval);
        console.log('百度地图 GL 脚本通过轮询检测加载成功');
        resolve();
      }
      
      timeout += 1;
    }, 500);
  });
};

const fetchAllLocations = async () => {
  try {
    const response = await axios.get('/tag/location/queryAll');
    if (response.data && response.data.data) {
      locationMarkers.value = response.data.data;
      await nextTick();
      setTimeout(() => {
        initBaiduMap();
      }, 100);
    } else {
      mapCardLoading.value = false;
    }
  } catch (err) {
    mapCardError.value = '获取地点数据失败，请稍后重试';
    mapCardLoading.value = false;
  }
};

const initBaiduMap = () => {
  console.log('初始化百度地图 GL...');
  
  if (!window.BMapGL) {
    console.error('百度地图 GL 未加载，window.BMapGL 不存在');
    mapCardError.value = '百度地图 GL 加载失败，请检查网络';
    return;
  }
  
  console.log('百度地图 GL 已加载，BMapGL 对象:', window.BMapGL);
  
  const mapContainer = document.getElementById('baidu-map-container');
  if (!mapContainer) {
    console.error('地图容器不存在，DOM 元素未渲染');
    mapCardError.value = '地图容器未找到';
    return;
  }
  
  console.log('地图容器已找到:', mapContainer);
  
  try {
    // 设置 GCJ02 坐标系（中国标准坐标系）
    BMapGL.coordType = BMAP_COORD_GCJ02;
    
    // 创建地图实例
    const map = new BMapGL.Map('baidu-map-container', {
      coordType: BMAP_COORD_GCJ02,
      enableIconClick: true,
      enableRotate: false,
      enableTilt: false
    });
    
    baiduMapInstance.value = map;
    console.log('地图实例创建成功');
    
    // 设置中心点和缩放级别
    const point = new BMapGL.Point(116.404, 39.915);
    map.centerAndZoom(point, 5);
    map.enableScrollWheelZoom();
    console.log('地图中心点和缩放级别已设置');
    
    // 添加地点标记
    locationMarkers.value.forEach((location, index) => {
      if (location.longitude && location.latitude) {
        console.log(`添加标记 ${index + 1}: ${location.name} (${location.longitude}, ${location.latitude})`);
        
        // 创建标记点
        const marker = new BMapGL.Marker(new BMapGL.Point(location.longitude, location.latitude), {
          coordType: BMAP_COORD_GCJ02
        });
        
        map.addOverlay(marker);
        
        // 创建信息窗口
        const infoWindow = new BMapGL.InfoWindow(`
          <div style="padding: 10px;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; color: #333;">${location.name}</h3>
            <p style="margin: 0; font-size: 14px; color: #666;">${location.description || '暂无描述'}</p>
            <p style="margin: 8px 0 0 0; font-size: 12px; color: #999;">使用次数：${location.usageCount || 0}</p>
          </div>
        `, {
          coordType: BMAP_COORD_GCJ02
        });
        
        // 添加点击事件
        marker.addEventListener('click', () => {
          map.openInfoWindow(infoWindow, new BMapGL.Point(location.longitude, location.latitude), {
            coordType: BMAP_COORD_GCJ02
          });
        });
      } else {
        console.warn(`地点 ${location.name} 缺少经纬度信息`);
      }
    });
    
    // 自动调整视野
    if (locationMarkers.value.length > 0) {
      const points = locationMarkers.value
        .filter(loc => loc.longitude && loc.latitude)
        .map(loc => new BMapGL.Point(loc.longitude, loc.latitude));
      
      if (points.length > 0) {
        map.setViewport(points);
        console.log('地图视野已调整');
      }
    }
    
    // 隐藏加载状态
    mapCardLoading.value = false;
    console.log('地图 GL 初始化完成');
  } catch (err) {
    console.error('初始化地图 GL 失败:', err);
    mapCardError.value = '地图 GL 初始化失败：' + err.message;
    mapCardLoading.value = false;
  }
};

const closeMapCard = () => {
  mapCardVisible.value = false;
  locationMarkers.value = [];
  if (baiduMapInstance.value) {
    baiduMapInstance.value.destroy();
    baiduMapInstance.value = null;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
/* 保持原有样式不变 */
.sidebar {
  position: fixed;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
}

.sidebar-capsule {
  background: white;
  border-radius: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 30px 14px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 52px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.sidebar-capsule:hover {
  width: 150px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 10px;
  border-radius: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  position: relative;
}

.menu-item:hover {
  background-color: #f0f7f6;
  transform: translateX(4px);
}

.menu-item:active {
  transform: scale(0.95);
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.icon-wrapper svg {
  font-size: 18px;
  color: #555;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu-item:hover .icon-wrapper svg {
  color: #2A9D8F;
  transform: scale(1.1);
}

.item-text {
  font-size: 15px;
  color: #444;
  opacity: 0;
  width: 0;
  overflow: hidden;
  transition: opacity 0.3s ease, width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.sidebar-capsule:hover .item-text {
  opacity: 1;
  width: auto;
  margin-left: 12px;
  color: #2A9D8F;
}

.popup-card {
  position: absolute;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  min-width: 320px;
  max-width: 450px;
  max-height: 400px;
  overflow-y: auto;
  z-index: 101;
  animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 16px 16px 0 0;
}

.card-title {
  font-size: 18px;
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

.card-content {
  padding: 20px;
  max-height: 340px;
  overflow-y: auto;
}

.card-content::-webkit-scrollbar {
  width: 6px;
}

.card-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.card-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.card-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-content: flex-start;
}

.tag {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  display: inline-block;
  white-space: nowrap;
}

.tag:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  color: #999;
  font-size: 14px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-top: 8px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 3px solid #e0e0e0;
  border-top-color: #2A9D8F;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: 10px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.content-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100px;
}

.diary-list-card {
  position: absolute;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  min-width: 380px;
  max-width: 500px;
  max-height: 500px;
  overflow-y: auto;
  z-index: 102;
  animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.diary-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 16px 16px 0 0;
  position: sticky;
  top: 0;
  z-index: 1;
}

.diary-list-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  letter-spacing: 0.5px;
}

.diary-list-content {
  padding: 16px 20px;
}

.diary-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.diary-item {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid transparent;
}

.diary-item:hover {
  background: #f0f7f6;
  border-color: #2A9D8F;
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(42, 157, 143, 0.15);
}

.diary-item-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.diary-item-header i {
  font-size: 18px;
  color: #2A9D8F;
}

.diary-item-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.diary-item-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
}

.diary-item-date {
  font-size: 13px;
  color: #999;
}

.diary-item-summary {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.diary-item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #e0e0e0;
}

.diary-item-emotion {
  display: flex;
  align-items: center;
  gap: 6px;
}

.emotion-emoji {
  font-size: 16px;
}

.emotion-score {
  font-size: 13px;
  color: #666;
}

.diary-item-words {
  font-size: 13px;
  color: #999;
}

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

.map-card-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.map-loading,
.map-error {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 16px;
  color: #999;
}

.map-loading {
  gap: 12px;
}

.map-container-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.baidu-map {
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

.person-overlay {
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

.person-card {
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

.person-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

.person-card-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  letter-spacing: 0.5px;
}

.person-card-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.person-loading,
.person-error {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 16px;
  color: #999;
}

.person-loading {
  gap: 12px;
}

.person-events-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.person-events-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.events-count {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.person-events-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}

.event-item {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 16px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.event-item:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  transform: translateY(-2px);
}

.event-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.event-item-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  flex: 1;
}

.event-item-count {
  font-size: 13px;
  color: #fff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 4px 12px;
  border-radius: 12px;
  font-weight: 500;
}

.event-item-dates {
  display: flex;
  align-items: center;
  gap: 8px;
}

.event-date {
  font-size: 14px;
  color: #999;
}

.event-item:last-child {
  margin-bottom: 0;
}
</style>
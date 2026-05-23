<template>
  <div class="sidebar-layout-container" :class="{ 'calendar-mode': isCalendarMode }">
    <div class="sidebar" ref="sidebarRef">
      <div class="sidebar-capsule">
        <div v-for="(item, index) in menuItems" :key="item.id" class="menu-item" :ref="el => setMenuItemRef(el, index)"
          :style="{ animationDelay: `${index * 0.08}s` }" @click="handleItemClick(item, index)">
          <div class="icon-wrapper">
            <font-awesome-icon :icon="item.icon" />
          </div>
          <span class="item-text">{{ item.name }}</span>
        </div>
      </div>

      <div v-if="activeCard" class="popup-card" :style="cardPosition" @click.stop>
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
              <span v-for="tag in themeTags" :key="tag.id" class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }" :title="tag.description || tag.name"
                @click.stop="handleTagClick(tag)">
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
              <span v-for="tag in personTags" :key="tag.id" class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                @click.stop="handleTagClick(tag, 'person')">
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
              <span v-for="tag in locationTags" :key="tag.id" class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                @click.stop="handleTagClick(tag, 'location')">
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
              <span v-for="tag in eventTags" :key="tag.id" class="tag"
                :style="{ backgroundColor: tag.color || getRandomColor(tag.id) }"
                @click.stop="handleTagClick(tag, 'event')">
                {{ tag.name }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="diaryListCard" class="diary-list-card" :style="diaryListCardPosition" @click.stop>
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
            <div v-for="diary in diaryList" :key="diary.id" class="diary-item" @click.stop="handleDiaryClick(diary)">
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

    <MapCard :visible="mapCardVisible" @close="closeMapCard" @openDiary="handleDiaryClick" />

    <div v-if="personDetailCard" class="person-overlay" @click="closePersonDetailCard">
      <div class="person-card" @click.stop>
        <div class="person-card-header">
          <span class="person-card-title">{{ currentPerson?.name }}</span>
          <button class="close-btn" @click="closePersonDetailCard">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
        <div class="person-info-section">
          <div class="info-group">
            <span class="info-label">关系</span>
            <div class="info-capsules">
              <span v-for="(rel, index) in getRelationList(currentPerson?.relation)" :key="index"
                class="capsule relation-capsule">{{ rel }}</span>
            </div>
          </div>
          <div class="info-group">
            <span class="info-label">性别</span>
            <div class="info-capsules">
              <span class="capsule gender-capsule"
                :class="currentPerson?.gender === 1 ? 'male' : currentPerson?.gender === 2 ? 'female' : 'unknown'">{{
                  getGenderText(currentPerson?.gender) }}</span>
            </div>
          </div>
          <div class="info-group">
            <span class="info-label">性格</span>
            <div class="info-capsules">
              <span v-for="(trait, index) in getPersonalityList(currentPerson?.personality)" :key="index"
                class="capsule personality-capsule">{{ trait }}</span>
            </div>
          </div>
          <div class="info-group">
            <span class="info-label">最早出现</span>
            <div class="info-capsules">
              <span class="capsule date-capsule">{{ formatDate(currentPerson?.firstAppearance) }}</span>
            </div>
          </div>
          <div class="info-group">
            <span class="info-label">出现次数</span>
            <div class="info-capsules">
              <span class="capsule count-capsule">{{ currentPerson?.appearanceCount || 0 }} 次</span>
            </div>
          </div>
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
              <div v-for="event in personEvents" :key="event.eventId" class="event-item"
                @click="handleEventClick(event)">
                <div class="event-item-header">
                  <span class="event-item-name">{{ event.eventName }}</span>
                  <span class="event-item-count">{{ event.diaryCount }} 篇日记</span>
                </div>
                <div v-if="event.activities && event.activities.length > 0" class="activity-list">
                  <div v-for="activity in event.activities" :key="activity.activityId" class="activity-sub-item"
                    @click.stop="handlePersonActivityClick(activity)">
                    <span class="activity-name">{{ activity.activityName }}</span>
                    <span v-if="activity.role" class="activity-role">({{ activity.role }})</span>
                    <span class="activity-date">{{ formatDate(activity.activityDate) }}</span>
                  </div>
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

    <Teleport to="body">
      <div v-if="eventDetailCard" class="event-overlay" @click="closeEventDetailCard">
        <div class="event-card" @click.stop>
          <div class="event-card-header">
            <div class="header-left-placeholder"></div>
            <span class="event-card-title">{{ currentEvent?.name }}</span>
            <button class="close-btn" @click="closeEventDetailCard">
              <font-awesome-icon :icon="['fas', 'times']" />
            </button>
          </div>
          <div class="header-divider"></div>
          <div class="event-card-content">
            <div v-if="eventDetailLoading" class="event-loading">
              <span class="loading-spinner"></span>
              <span>正在加载活动...</span>
            </div>
            <div v-else-if="eventDetailError" class="event-error">
              <span>{{ eventDetailError }}</span>
            </div>
            <div v-else class="event-timeline-wrapper">
              <div class="timeline-container">
                <div v-for="(activity, index) in eventActivities" :key="activity.id" class="activity-node">
                  <div class="activity-detail-wrapper" :class="{ 'active': selectedActivity?.id === activity.id }">
                    <div v-if="selectedActivity?.id === activity.id && activityDetailLoading"
                      class="activity-detail-top">
                      <span class="loading-spinner small"></span>
                    </div>
                    <div v-else-if="selectedActivity?.id === activity.id && !activityDetailLoading"
                      class="activity-detail-top">
                      <div v-if="activityPersons.length > 0" class="detail-tags persons">
                        <font-awesome-icon :icon="['fas', 'user']" class="detail-icon" />
                        <span v-for="person in activityPersons" :key="person.id" class="detail-tag person-tag"
                          @click.stop="handlePersonTagClick(person)">{{ person.name }}</span>
                      </div>
                      <div v-if="activityLocations.length > 0" class="detail-tags locations">
                        <font-awesome-icon :icon="['fas', 'map-marker-alt']" class="detail-icon" />
                        <span v-for="location in activityLocations" :key="location.id"
                          class="detail-tag location-tag">{{ location.city || location.name }}</span>
                      </div>
                    </div>
                    <div class="activity-box" :class="{ 'selected': selectedActivity?.id === activity.id }"
                      :style="{ borderColor: activity.color || '#409eff' }" @click="handleActivityClick(activity)">
                      <div class="activity-name">{{ activity.name }}</div>
                      <div class="activity-time">{{ formatActivityTime(activity.activityDate) }}</div>
                    </div>
                    <div
                      v-if="selectedActivity?.id === activity.id && !activityDetailLoading && activityDiaries.length > 0"
                      class="activity-detail-bottom">
                      <div class="diary-capsules">
                        <div v-for="diary in activityDiaries" :key="diary.id" class="diary-capsule"
                          @click.stop="handleDiaryClick(diary)">
                          <div class="capsule-header">
                            <i :class="getWeatherIconClass(diary)"></i>
                            <span class="capsule-title">{{ diary.title || '无标题' }}</span>
                          </div>
                          <div class="capsule-meta">
                            <span class="capsule-date">{{ formatDate(diary.diaryDate) }}</span>
                            <span class="capsule-words">{{ diary.wordCount }}字</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-if="index < eventActivities.length - 1" class="connector-line"></div>
                </div>
                <div v-if="eventActivities.length === 0" class="empty-state">
                  <span>暂无活动</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import MapCard from './MapCard.vue';
import { useDiaryStore } from '../store/diary';

const menuItems = ref([
  { id: 1, name: '主题', icon: ['fas', 'tags'] },
  { id: 2, name: '人物', icon: ['fas', 'users'] },
  { id: 3, name: '地点', icon: ['fas', 'map-marker-alt'] },
  { id: 4, name: '事件', icon: ['fas', 'calendar-alt'] }
]);

const diaryStore = useDiaryStore();
const isCalendarMode = computed(() => diaryStore.viewMode === 'calendar');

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

const personDetailCard = ref(false);
const personDetailLoading = ref(false);
const personDetailError = ref('');
const currentPerson = ref(null);
const personEvents = ref([]);

const eventDetailCard = ref(false);
const eventDetailLoading = ref(false);
const eventDetailError = ref('');
const currentEvent = ref(null);
const eventActivities = ref([]);

const selectedActivity = ref(null);
const activityDetailLoading = ref(false);
const activityPersons = ref([]);
const activityLocations = ref([]);
const activityDiaries = ref([]);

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
    if (isCalendarMode.value) {
      cardPosition.value = {
        top: `${menuItem.offsetTop - 10}px`,
        right: `${sidebarRect.width + 10}px`,
        left: 'auto'
      };
    } else {
      cardPosition.value = {
        top: `${menuItem.offsetTop - 10}px`,
        left: `${sidebarRect.width + 10}px`,
        right: 'auto'
      };
    }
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
        response = await axios.get('/tag/event/queryAll');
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
  if (tagType === 'person') {
    await openPersonDetailCard(tag);
  } else if (tagType === 'event') {
    await openEventDetailCard(tag);
  } else {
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
    const response = await axios.get(`/diary/queryPersonEvents?personId=${personId}`);
    console.log('人物事件数据:', response.data.data);

    if (response.data && response.data.data) {
      personEvents.value = response.data.data;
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

const handleEventClick = async (event) => {
  if (!event.activities || event.activities.length === 0) return;
  for (const activity of event.activities) {
    if (activity.diaryIds && activity.diaryIds.length > 0) {
      await openDiaryById(activity.diaryIds[0]);
      return;
    }
  }
};

const handlePersonActivityClick = async (activity) => {
  if (!activity.diaryIds || activity.diaryIds.length === 0) return;
  await openDiaryById(activity.diaryIds[0]);
};

const openDiaryById = async (diaryId) => {
  try {
    const response = await axios.get(`/diary/queryDiary?diaryId=${diaryId}`);
    if (response.data && response.data.data) {
      const diary = response.data.data;
      personDetailCard.value = false;
      emit('view-diary', diary);
    }
  } catch (err) {
    console.error('获取日记详情失败:', err);
  }
};

const handlePersonTagClick = async (person) => {
  eventDetailCard.value = false;
  selectedActivity.value = null;
  await openPersonDetailCard(person);
};

const openEventDetailCard = async (event) => {
  console.log('打开事件详情卡片:', event.name);
  eventDetailCard.value = true;
  eventDetailLoading.value = true;
  eventDetailError.value = '';
  currentEvent.value = event;

  await fetchEventActivities(event.id);
};

const fetchEventActivities = async (eventId) => {
  eventDetailLoading.value = true;
  eventDetailError.value = '';
  eventActivities.value = [];

  try {
    console.log('正在获取事件活动...', eventId);
    const response = await axios.get(`/tag/event/activity/queryByEventId?eventId=${eventId}`);
    console.log('事件活动数据:', response.data.data);

    if (response.data && response.data.data) {
      eventActivities.value = response.data.data.sort((a, b) =>
        new Date(a.activityDate) - new Date(b.activityDate)
      );
      console.log(`成功获取 ${eventActivities.value.length} 个活动`);
    }
  } catch (err) {
    console.error('获取事件活动失败:', err);
    eventDetailError.value = '获取活动数据失败，请稍后重试';
  } finally {
    eventDetailLoading.value = false;
  }
};

const formatActivityTime = (activityDate) => {
  if (!activityDate) return '';
  const date = new Date(activityDate);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}-${day}`;
};

const closeEventDetailCard = () => {
  eventDetailCard.value = false;
  currentEvent.value = null;
  eventActivities.value = [];
  selectedActivity.value = null;
  activityPersons.value = [];
  activityLocations.value = [];
  activityDiaries.value = [];
};

const handleActivityClick = async (activity) => {
  if (selectedActivity.value?.id === activity.id) {
    selectedActivity.value = null;
    activityPersons.value = [];
    activityLocations.value = [];
    activityDiaries.value = [];
    return;
  }
  console.log('点击活动:', activity.name);
  selectedActivity.value = activity;
  activityDetailLoading.value = true;
  activityPersons.value = [];
  activityLocations.value = [];
  activityDiaries.value = [];

  try {
    const [personsRes, locationsRes, diariesRes] = await Promise.all([
      axios.get(`/tag/person/queryByActivityId?activityId=${activity.id}`).catch(() => ({ data: { data: [] } })),
      axios.get(`/tag/location/queryByActivityId?activityId=${activity.id}`).catch(() => ({ data: { data: [] } })),
      axios.get(`/diary/queryDiariesByActivityId?activityId=${activity.id}`).catch(() => ({ data: { data: [] } }))
    ]);

    if (personsRes.data?.data) activityPersons.value = personsRes.data.data;
    if (locationsRes.data?.data) activityLocations.value = locationsRes.data.data;
    if (diariesRes.data?.data) activityDiaries.value = diariesRes.data.data;

    console.log('活动关联数据:', {
      persons: activityPersons.value.length,
      locations: activityLocations.value.length,
      diaries: activityDiaries.value.length
    });
  } catch (err) {
    console.error('获取活动详情失败:', err);
  } finally {
    activityDetailLoading.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const getGenderText = (gender) => {
  if (gender === 1) return '男';
  if (gender === 2) return '女';
  return '未知';
};

const getRelationList = (relation) => {
  if (!relation) return ['未知'];
  return relation.split(',').map(r => r.trim()).filter(r => r);
};

const getPersonalityList = (personality) => {
  if (!personality) return ['未知'];
  return personality.split(',').map(p => p.trim()).filter(p => p);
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

const handleDiaryClick = async (diary) => {
  try {
    console.log('正在获取完整日记内容:', diary.id);
    const response = await axios.get(`/diary/queryDiary?diaryId=${diary.id}`);

    if (response.data && response.data.data) {
      const fullDiary = response.data.data;
      console.log('完整日记数据:', fullDiary);

      try {
        const [tagsRes, locationsRes] = await Promise.all([
          axios.get(`/tag/base/queryByDiaryId?diaryId=${fullDiary.id}`).catch(() => ({ data: { data: [] } })),
          axios.get(`/tag/location/queryByDiaryId?diaryId=${fullDiary.id}`).catch(() => ({ data: { data: [] } }))
        ]);

        if (tagsRes.data?.data) fullDiary.tags = tagsRes.data.data;
        if (locationsRes.data?.data) fullDiary.locations = locationsRes.data.data;

        console.log('补充标签和地点:', {
          tags: fullDiary.tags?.length || 0,
          locations: fullDiary.locations?.length || 0
        });
      } catch (err) {
        console.warn('获取标签或地点失败，使用基础数据:', err);
      }

      emit('view-diary', fullDiary);
    } else {
      emit('view-diary', diary);
    }
  } catch (err) {
    console.error('获取日记详情失败:', err);
    emit('view-diary', diary);
  }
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

const openMapCard = () => {
  mapCardVisible.value = true;
};
const closeMapCard = () => {
  mapCardVisible.value = false;
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.sidebar-layout-container {
  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.sidebar-layout-container.calendar-mode .sidebar-capsule {
  animation: capsulePulseToRight 0.6s ease-out;
}

.sidebar-layout-container:not(.calendar-mode) .sidebar-capsule {
  animation: capsulePulseToLeft 0.6s ease-out;
}

@keyframes capsulePulseToRight {
  0% {
    transform: scale(1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  50% {
    transform: scale(1.05);
    box-shadow: 0 8px 35px rgba(102, 126, 234, 0.25), 0 0 30px rgba(102, 126, 234, 0.15);
  }

  100% {
    transform: scale(1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }
}

@keyframes capsulePulseToLeft {
  0% {
    transform: scale(1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  50% {
    transform: scale(1.05);
    box-shadow: 0 8px 35px rgba(42, 157, 143, 0.25), 0 0 30px rgba(42, 157, 143, 0.15);
  }

  100% {
    transform: scale(1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }
}

/* 保持原有样式不变 */
.sidebar {
  position: fixed;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.calendar-mode .sidebar {
  left: auto;
  right: 20px;
}

.calendar-mode .sidebar-capsule:hover {
  transform: translateX(-4px) scale(1.02);
}

.calendar-mode .menu-item:hover {
  transform: translateX(-4px) scale(1.05);
}

.sidebar-capsule {
  background: white;
  border-radius: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(42, 157, 143, 0);
  padding: 30px 14px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 52px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.04);
  animation: capsuleFloat 3s ease-in-out infinite;
}

@keyframes capsuleFloat {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-6px);
  }
}

.calendar-mode .sidebar-capsule {
  animation: capsuleFloatRight 3s ease-in-out infinite;
}

@keyframes capsuleFloatRight {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-6px);
  }
}

.sidebar-capsule:hover {
  width: 150px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12), 0 0 20px rgba(42, 157, 143, 0.15);
  animation: none;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 10px;
  border-radius: 20px;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  position: relative;
  animation: menuItemIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes menuItemIn {
  from {
    opacity: 0;
    transform: translateY(15px) scale(0.8);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.menu-item:hover {
  background-color: #f0f7f6;
  transform: translateX(4px) scale(1.05);
}

.menu-item:active {
  transform: scale(0.92) translateX(2px);
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  transition: all 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.icon-wrapper svg {
  font-size: 18px;
  color: #555;
  transition: all 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.menu-item:hover .icon-wrapper svg {
  color: #2A9D8F;
  transform: scale(1.2) rotate(-8deg);
}

.item-text {
  font-size: 15px;
  color: #444;
  opacity: 0;
  width: 0;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  font-weight: 500;
  transform: translateX(-10px);
}

.sidebar-capsule:hover .item-text {
  opacity: 1;
  width: auto;
  margin-left: 12px;
  color: #2A9D8F;
  transform: translateX(0);
}

.popup-card {
  position: absolute;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(42, 157, 143, 0.08);
  min-width: 320px;
  max-width: 450px;
  max-height: 400px;
  overflow-y: auto;
  z-index: 101;
  animation: cardSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.calendar-mode .popup-card {
  animation: cardSlideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes cardSlideIn {
  0% {
    opacity: 0;
    transform: translateX(-20px) scale(0.95) rotateY(-5deg);
  }

  60% {
    opacity: 1;
    transform: translateX(5px) scale(1.02) rotateY(1deg);
  }

  100% {
    opacity: 1;
    transform: translateX(0) scale(1) rotateY(0);
  }
}

@keyframes cardSlideInRight {
  0% {
    opacity: 0;
    transform: translateX(20px) scale(0.95) rotateY(5deg);
  }

  60% {
    opacity: 1;
    transform: translateX(-5px) scale(1.02) rotateY(-1deg);
  }

  100% {
    opacity: 1;
    transform: translateX(0) scale(1) rotateY(0);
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
  transition: all 0.35s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.close-btn:hover {
  background: linear-gradient(135deg, #ff6b6b, #ee5a5a);
  color: white;
  transform: rotate(90deg) scale(1.15);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.35);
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

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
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

.person-info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 24px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.info-group {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
  white-space: nowrap;
  min-width: 70px;
  padding-top: 4px;
}

.info-capsules {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.capsule {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.relation-capsule {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.gender-capsule {
  color: #fff;
}

.gender-capsule.male {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.gender-capsule.female {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.gender-capsule.unknown {
  background: linear-gradient(135deg, #a8a8a8 0%, #888888 100%);
}

.personality-capsule {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: #fff;
}

.date-capsule {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  color: #fff;
}

.count-capsule {
  background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
  color: #fff;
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

.activity-list {
  margin-top: 12px;
  padding-left: 16px;
  border-left: 3px solid #409eff;
}

.activity-sub-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px dashed #eee;
  cursor: pointer;
  transition: all 0.2s ease;
}

.activity-sub-item:hover {
  background: rgba(64, 158, 255, 0.05);
  border-radius: 6px;
  padding-left: 8px;
  padding-right: 8px;
}

.activity-sub-item:last-child {
  border-bottom: none;
}

.activity-name {
  font-size: 14px;
  color: #555;
  font-weight: 500;
}

.activity-role {
  font-size: 13px;
  color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  padding: 2px 10px;
  border-radius: 10px;
}

.event-item:last-child {
  margin-bottom: 0;
}

.event-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.event-card {
  width: 90%;
  max-width: 900px;
  max-height: 80vh;
  background: #fafbfc;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.event-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28px 36px;
  background: transparent;
  color: #1a1a1a;
}

.close-btn-left {
  visibility: visible;
}

.header-left-placeholder {
  width: 38px;
}

.event-card-title {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-divider {
  height: 1px;
  background: linear-gradient(to right,
      transparent 0%,
      #e0e5ec 20%,
      #c9d1da 50%,
      #e0e5ec 80%,
      transparent 100%);
  margin: 0 40px;
}

.event-card-header .close-btn {
  background: #f0f2f5;
  border: none;
  color: #666;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.event-card-header .close-btn:hover {
  background: #e0e5ec;
  transform: rotate(90deg);
  color: #333;
}

.event-card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.event-loading,
.event-error {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 16px;
  color: #999;
}

.event-timeline-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  overflow-x: auto;
}

.timeline-container {
  display: flex;
  align-items: center;
  gap: 0;
  min-width: 100%;
}

.activity-node {
  display: flex;
  align-items: center;
  gap: 0;
}

.activity-box {
  min-width: 120px;
  max-width: 160px;
  padding: 12px 24px;
  background: white;
  border: 2px solid #e8ecf1;
  border-radius: 50px;
  box-shadow: 0 3px 12px rgba(102, 126, 234, 0.08);
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  position: relative;
}

.activity-box::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 52px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  opacity: 0;
  transition: opacity 0.35s ease;
  z-index: -1;
}

.activity-box:hover {
  transform: translateY(-4px) scale(1.03);
  border-color: transparent;
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.18);
}

.activity-box:hover::before {
  opacity: 1;
}

.activity-name {
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 4px;
  word-break: break-word;
  line-height: 1.2;
}

.activity-time {
  font-size: 12px;
  color: #8896a6;
  font-weight: 500;
  letter-spacing: 0.3px;
}

.connector-line {
  width: 70px;
  height: 2px;
  background: linear-gradient(90deg,
      #c9d1da 0%,
      #667eea 50%,
      #c9d1da 100%);
  position: relative;
  margin: 0 4px;
}

.connector-line::after {
  content: '';
  position: absolute;
  right: -8px;
  top: -4px;
  width: 0;
  height: 0;
  border-left: 10px solid #667eea;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  opacity: 0.6;
}

.activity-detail-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  transition: all 0.35s ease;
}

.activity-detail-wrapper.active {
  transform: translateY(-8px);
}

.activity-box.selected {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.08), rgba(118, 75, 162, 0.08));
  border-color: #667eea;
}

.activity-detail-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.detail-tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 280px;
}

.detail-icon {
  font-size: 13px;
  color: #8896a6;
  margin-right: 4px;
}

.detail-tag {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.person-tag {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15));
  color: #667eea;
  border: 1px solid rgba(102, 126, 234, 0.3);
  cursor: pointer;
  transition: all 0.2s ease;
}

.person-tag:hover {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  transform: scale(1.05);
}

.location-tag {
  background: linear-gradient(135deg, rgba(56, 178, 172, 0.15), rgba(38, 166, 154, 0.15));
  color: #38b2ac;
  border: 1px solid rgba(56, 178, 172, 0.3);
}

.activity-detail-bottom {
  display: flex;
  justify-content: center;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.diary-capsules {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 280px;
  max-height: 200px;
  overflow-y: auto;
  padding-right: 8px;
}

.diary-capsule {
  background: white;
  border: 1px solid #e8ecf1;
  border-radius: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.diary-capsule:hover {
  border-color: #667eea;
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.12);
  transform: translateX(4px);
}

.capsule-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.capsule-header i {
  font-size: 14px;
  color: #f59e0b;
}

.capsule-title {
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 180px;
}

.capsule-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: #8896a6;
}

.loading-spinner.small {
  width: 20px;
  height: 20px;
  border-width: 2px;
}
</style>
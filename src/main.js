import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';

// QWeather Icons 配置
import 'qweather-icons/font/qweather-icons.css';

// Font Awesome 配置
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {
  faSearch,
  faSun,
  faList,
  faCalendarAlt,
  faCog,
  faTrashAlt,
  faSyncAlt,
  faPlus,
  faTimes,
  faFileAlt,
  faBox,
  faEye,
  faEyeSlash,
  faTags,
  faUsers,
  faMapMarkerAlt,
  faImage,
  faVideo,
  faMusic,
  faCloudSun,
  faBold,
  faItalic,
  faHeading,
  faListUl,
  faListOl,
  faQuoteLeft,
  faEdit,
  faUpload,
  faUndo,
  faSpinner,
  faBook,
  faHourglassHalf
} from '@fortawesome/free-solid-svg-icons';

// 导入 regular 图标
import {
  faFileAlt as farFileAlt
} from '@fortawesome/free-regular-svg-icons';

// 注册所需的图标
library.add(
  faSearch,
  faSun,
  faList,
  faCalendarAlt,
  faCog,
  faTrashAlt,
  faSyncAlt,
  faPlus,
  faTimes,
  faFileAlt,
  faBox,
  faEye,
  faEyeSlash,
  faTags,
  faUsers,
  faMapMarkerAlt,
  faImage,
  faVideo,
  faMusic,
  faCloudSun,
  faBold,
  faItalic,
  faHeading,
  faListUl,
  faListOl,
  faQuoteLeft,
  faEdit,
  faUpload,
  faUndo,
  faSpinner,
  faBook,
  faHourglassHalf,
  farFileAlt
);

const app = createApp(App);

// 使用 Pinia 状态管理
app.use(createPinia());

// 使用 Vue Router
app.use(router);

// 全局注册 FontAwesomeIcon 组件
app.component('font-awesome-icon', FontAwesomeIcon);

app.mount('#app');

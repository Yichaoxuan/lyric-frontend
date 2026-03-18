import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';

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
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons';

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
  faEyeSlash
);

const app = createApp(App);

// 使用 Pinia 状态管理
app.use(createPinia());

// 使用 Vue Router
app.use(router);

// 全局注册 FontAwesomeIcon 组件
app.component('font-awesome-icon', FontAwesomeIcon);

app.mount('#app');

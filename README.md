# 逝流 - 智能日记前端

基于 Vue 3 + Vite 构建的现代化智能日记应用前端界面。

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | 3.5 | 核心框架 |
| Vite | 8.0 | 构建工具 |
| Vue Router | 4.6 | 路由管理 |
| Pinia | 3.0 | 状态管理 |
| Axios | 1.13 | HTTP 请求 |
| md-editor-v3 | 6.4 | Markdown 编辑器 |
| v-calendar | 3.1 | 日历组件 |
| @amap/amap-jsapi-loader | 1.0 | 高德地图集成 |
| lunar-javascript | 1.7 | 农历日期计算 |
| qweather-icons | 1.8 | 和风天气图标 |
| @fortawesome/vue-fontawesome | 3.1 | 图标库 |

## 功能特性

- 📝 **日记管理**：创建、编辑、删除日记，支持 Markdown 富文本编辑
- 🤖 **AI 智能分析**：对接后端 AI 大模型，对日记内容进行智能分析与反馈
- 🏷️ **标签分类**：自定义标签管理，便于日记归类与检索
- 🌤️ **天气记录**：集成和风天气，记录每日天气状况
- 📍 **地理位置**：集成高德地图，支持地点标记与地理信息展示
- 📅 **日历视图**：通过日历组件快速浏览历史日记
- ⏳ **时间线展示**：以时间线形式呈现日记流
- 📦 **草稿箱**：自动保存草稿，防止意外丢失
- 🗑️ **回收站**：误删日记可恢复
- 🖼️ **图片上传**：支持多图上传，自动生成缩略图
- 🌙 **农历显示**：支持农历日期转换与显示

## 项目结构
src/
├── api/              # API 接口封装
│   ├── diary.js      # 日记相关接口
│   ├── file.js       # 文件上传接口
│   ├── settings.js   # 设置接口
│   ├── tag.js        # 标签接口
│   └── weather.js    # 天气接口
├── components/       # 公共组件
│   ├── styles/       # 组件样式
│   └── scripts/      # 组件脚本
├── router/           # 路由配置
├── store/            # Pinia 状态管理
├── views/            # 页面视图
│   ├── HomeView.vue  # 主页
│   └── CalendarView.vue # 日历视图
├── App.vue           # 根组件
├── main.js           # 入口文件
└── style.css         # 全局样式


## 开发环境要求

- Node.js >= 18.x
- npm 或 pnpm

## 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器 (http://localhost:3000)
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 配置说明

开发服务器代理配置位于 `vite.config.js`，将 API 请求转发至后端 `http://localhost:8080`。

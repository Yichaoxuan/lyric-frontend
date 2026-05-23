<template>
  <div v-if="visible" class="settings-overlay" :class="{ 'closing': isClosing }" @click="close">
    <div class="settings-card" :class="{ 'closing': isClosing }" @click.stop>
      <div class="settings-header">
        <h3>⚙️ 设置</h3>
        <button class="close-btn" @click="close">
          <font-awesome-icon :icon="['fas', 'times']" />
        </button>
      </div>
      <div class="settings-content">
        <!-- 功能开关配置 -->
        <div class="settings-section">
          <h4>功能开关</h4>
          <div class="settings-group">
            <div class="setting-item ai-analysis-toggle">
              <label>AI 分析</label>
              <label class="switch">
                <input type="checkbox" v-model="settings.features.aiAnalytics" class="checkbox">
                <div class="slider"></div>
              </label>
            </div>
            <div class="ai-features-group">
              <div class="setting-item">
                <label>智能标签生成</label>
                <label class="switch">
                  <input type="checkbox" v-model="settings.features.smartLabelGeneration" class="checkbox"
                    :disabled="!settings.features.aiAnalytics">
                  <div class="slider"></div>
                </label>
              </div>
              <div class="setting-item">
                <label>实体标签生成</label>
                <label class="switch">
                  <input type="checkbox" v-model="settings.features.entityLabelGeneration" class="checkbox"
                    :disabled="!settings.features.aiAnalytics">
                  <div class="slider"></div>
                </label>
              </div>
              <div class="setting-item">
                <label>位置标记</label>
                <label class="switch">
                  <input type="checkbox" v-model="settings.features.locationMarking" class="checkbox"
                    :disabled="!settings.features.aiAnalytics">
                  <div class="slider"></div>
                </label>
              </div>
              <div class="setting-item">
                <label>天气识别</label>
                <label class="switch">
                  <input type="checkbox" v-model="settings.features.weatherIdentification" class="checkbox"
                    :disabled="!settings.features.aiAnalytics">
                  <div class="slider"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 文件存储配置 -->
        <div class="settings-section">
          <h4>文件存储</h4>
          <div class="settings-group">
            <div class="setting-item">
              <label>上传目录</label>
              <input type="text" v-model="settings.features.fileStorageConfig.uploadDir" placeholder="文件存储路径">
            </div>
            <div class="setting-item">
              <label>缩略图后缀</label>
              <input type="text" v-model="settings.features.fileStorageConfig.thumbnailSuffix" placeholder="缩略图前缀">
            </div>
          </div>
        </div>

        <!-- 用户信息 -->
        <div class="settings-section">
          <h4>用户信息</h4>
          <div class="settings-group">
            <div class="setting-item">
              <label>性别</label>
              <select v-model="genderDisplay">
                <option value="0">女</option>
                <option value="1">男</option>
                <option value="2">未知</option>
              </select>
            </div>
            <div class="setting-item">
              <label>年龄</label>
              <input type="number" v-model.number="settings.userInfo.age" min="1" max="150">
            </div>
            <div class="setting-item">
              <label>职业</label>
              <input type="text" v-model="settings.userInfo.occupation" placeholder="请输入职业">
            </div>
            <div class="setting-item">
              <label>默认国家</label>
              <input type="text" v-model="settings.userInfo.defaultCountry" placeholder="默认国家">
            </div>
            <div class="setting-item">
              <label>默认省份</label>
              <input type="text" v-model="settings.userInfo.defaultProvince" placeholder="默认省份">
            </div>
            <div class="setting-item">
              <label>默认城市</label>
              <input type="text" v-model="settings.userInfo.defaultCity" placeholder="默认城市">
            </div>
            <div class="setting-item">
              <label>默认区县</label>
              <input type="text" v-model="settings.userInfo.defaultDistrict" placeholder="默认区县">
            </div>
          </div>
        </div>

        <!-- 分析规则配置 -->
        <div class="settings-section">
          <h4>分析规则</h4>
          <div class="settings-group">
            <div class="setting-item">
              <label>标签分析规则</label>
              <textarea v-model="settings.rules.tagAnalysisRules" placeholder="日记内容分析流程、标签分类、实体提取、日期推断等完整规范"
                rows="3"></textarea>
            </div>
            <div class="setting-item">
              <label>响应消息生成规则</label>
              <textarea v-model="settings.rules.responseMessageGenerationRules"
                placeholder="根据角色设定转换消息风格，输出 JSON 格式的响应模板" rows="3"></textarea>
            </div>
            <div class="setting-item">
              <label>地点标签去重规则</label>
              <textarea v-model="settings.rules.placeLabelDeduplicationRules" placeholder="判断新地点与已有地点是否相同的逻辑"
                rows="3"></textarea>
            </div>
            <div class="setting-item">
              <label>人物标签去重规则</label>
              <textarea v-model="settings.rules.characterTagDeduplicationRules" placeholder="基于姓名、关系、性格等匹配人物，返回匹配索引"
                rows="3"></textarea>
            </div>
            <div class="setting-item">
              <label>事件标签去重规则</label>
              <textarea v-model="settings.rules.eventTagDeduplicationRules" placeholder="判断新活动是否属于已有事件的后续发展，返回事件ID和更新信息"
                rows="3"></textarea>
            </div>
          </div>
        </div>

        <!-- AI 角色配置 -->
        <div class="settings-section">
          <h4>AI 角色设定</h4>
          <div class="settings-group">
            <div class="setting-item full-width">
              <label>自定义角色风格</label>
              <textarea v-model="customRolePrompt" placeholder="描述你希望AI扮演的角色，例如：&#10;善于倾听，用温暖、鼓励的语气回复，偶尔带点幽默感..."
                rows="5" class="role-textarea"></textarea>
            </div>
            <div class="setting-item role-action">
              <button class="btn btn-role-apply" @click="applyRoleConfig" :disabled="isApplyingRole">
                <font-awesome-icon v-if="isApplyingRole" :icon="['fas', 'spinner']" class="spin-icon" />
                <span v-else>确定应用</span>
              </button>
            </div>
          </div>
        </div>

        <!-- API 配置 -->
        <div class="settings-section">
          <h4>API 配置</h4>
          <div class="settings-group">
            <div class="setting-item">
              <label>AI 大语言模型 API 密钥</label>
              <div class="password-input-wrapper">
                <input :type="showPassword.aiLLMApiKey ? 'text' : 'password'" v-model="settings.api.aiLLMApiKey"
                  placeholder="AI API Key">
                <button class="toggle-password-btn" @click="togglePassword('aiLLMApiKey')">
                  <font-awesome-icon :icon="['fas', showPassword.aiLLMApiKey ? 'eye-slash' : 'eye']" />
                </button>
              </div>
            </div>
            <div class="setting-item">
              <label>高德地图 Web 服务 Key</label>
              <div class="password-input-wrapper">
                <input :type="showPassword.mapWebServiceKey ? 'text' : 'password'"
                  v-model="settings.api.mapWebServiceKey" placeholder="高德地图 Web 服务 Key">
                <button class="toggle-password-btn" @click="togglePassword('mapWebServiceKey')">
                  <font-awesome-icon :icon="['fas', showPassword.mapWebServiceKey ? 'eye-slash' : 'eye']" />
                </button>
              </div>
            </div>
            <div class="setting-item">
              <label>高德地图 WebJS Key</label>
              <div class="password-input-wrapper">
                <input :type="showPassword.mapWebJSKey ? 'text' : 'password'" v-model="settings.api.mapWebJSKey"
                  placeholder="高德地图 WebJS Key">
                <button class="toggle-password-btn" @click="togglePassword('mapWebJSKey')">
                  <font-awesome-icon :icon="['fas', showPassword.mapWebJSKey ? 'eye-slash' : 'eye']" />
                </button>
              </div>
            </div>
            <div class="setting-item">
              <label>高德地图安全码</label>
              <div class="password-input-wrapper">
                <input :type="showPassword.mapSecurityCode ? 'text' : 'password'" v-model="settings.api.mapSecurityCode"
                  placeholder="高德地图安全码">
                <button class="toggle-password-btn" @click="togglePassword('mapSecurityCode')">
                  <font-awesome-icon :icon="['fas', showPassword.mapSecurityCode ? 'eye-slash' : 'eye']" />
                </button>
              </div>
            </div>
            <div class="setting-item">
              <label>QWeather API 密钥</label>
              <div class="password-input-wrapper">
                <input :type="showPassword.weatherApiKey ? 'text' : 'password'" v-model="settings.api.weatherApiKey"
                  placeholder="QWeather API Key">
                <button class="toggle-password-btn" @click="togglePassword('weatherApiKey')">
                  <font-awesome-icon :icon="['fas', showPassword.weatherApiKey ? 'eye-slash' : 'eye']" />
                </button>
              </div>
            </div>
            <div class="setting-item">
              <label>QWeather API 主机地址</label>
              <input type="text" v-model="settings.api.weatherApiHost" placeholder="QWeather API 主机地址">
            </div>
          </div>
        </div>

      </div>

      <!-- 操作按钮 -->
      <div class="settings-actions">
        <button class="btn btn-primary" @click="saveSettings">保存设置</button>
        <button class="btn btn-secondary" @click="close">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import axios from 'axios';

// 定义属性
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

// 定义事件
const emit = defineEmits(['close', 'show-toast']);

// 关闭动画状态
const isClosing = ref(false);

// 性别显示变量
const genderDisplay = ref('2'); // 默认未知

// 密码可见性状态
const showPassword = ref({
  aiLLMApiKey: false,
  mapWebServiceKey: false,
  mapWebJSKey: false,
  mapSecurityCode: false,
  weatherApiKey: false
});

// AI 角色配置
const customRolePrompt = ref('');
const isApplyingRole = ref(false);

// 切换密码可见性
const togglePassword = (key) => {
  showPassword.value[key] = !showPassword.value[key];
};

// 设置数据
const settings = ref({
  features: {
    fileStorageConfig: {
      uploadDir: '',
      thumbnailSuffix: ''
    },
    aiAnalytics: true,
    smartLabelGeneration: true,
    entityLabelGeneration: true,
    locationMarking: true,
    weatherIdentification: true
  },
  userInfo: {
    firstUseDate: '2026-03-18',
    defaultDistrict: '',
    defaultCity: '',
    defaultProvince: '',
    defaultCountry: '',
    gender: '',
    age: 1,
    occupation: ''
  },
  rules: {
    tagAnalysisRules: '',
    characterTagDeduplicationRules: '',
    placeLabelDeduplicationRules: '',
    eventTagDeduplicationRules: '',
    responseMessageGenerationRules: ''
  },
  api: {
    aiLLMApiKey: '',
    mapWebServiceKey: '',
    mapWebJSKey: '',
    mapSecurityCode: '',
    weatherApiKey: '',
    weatherApiHost: ''
  }
});

/**
 * 监听 visible 属性变化
 */
watch(() => props.visible, async (newValue) => {
  if (newValue) {
    isClosing.value = false;
    // 从 API 获取设置
    await fetchUserSettings();
  }
});

/**
 * 监听设置数据变化，更新性别显示
 */
watch(() => settings.value.userInfo.gender, (newValue) => {
  if (newValue !== undefined) {
    genderDisplay.value = String(newValue);
  }
});

/**
 * 监听性别显示变化，更新设置数据
 */
watch(genderDisplay, (newValue) => {
  settings.value.userInfo.gender = parseInt(newValue);
});

/**
 * 监听 AI 分析开关变化，控制其他子开关
 */
watch(() => settings.value.features.aiAnalytics, (newValue) => {
  if (!newValue) {
    // 关闭 AI 分析时，自动关闭所有相关功能
    settings.value.features.smartLabelGeneration = false;
    settings.value.features.entityLabelGeneration = false;
    settings.value.features.locationMarking = false;
    settings.value.features.weatherIdentification = false;
  }
});

/**
 * 从 API 获取用户设置
 */
const fetchUserSettings = async () => {
  try {
    console.log('开始获取用户设置...');
    const response = await axios.get('/settings/getUserSettings');
    console.log('获取用户设置成功:', response.data);

    if (response.data && response.data.data) {
      settings.value = response.data.data;
      console.log('设置已更新:', settings.value);
    } else {
      console.warn('API 返回数据格式不正确，使用默认设置');
    }
  } catch (error) {
    console.error('获取用户设置失败:', error);
    console.log('使用默认设置数据');
  }
};

const applyRoleConfig = async () => {
  isApplyingRole.value = true;
  emit('show-toast', '正在应用角色配置，请稍候...', 'success');
  try {
    const res = await axios.put('/messages/updateMessageConfig', null, {
      params: { responseStyleInstructions: customRolePrompt.value }
    });
    if (res.data?.code === '200') {
      emit('show-toast', res.data?.message || '角色配置已应用成功', 'success');
    } else {
      emit('show-toast', res.data?.message || '应用失败', 'error');
    }
  } catch (e) {
    console.error('应用角色配置失败:', e);
    emit('show-toast', e.response?.data?.message || '网络错误', 'error');
  } finally {
    isApplyingRole.value = false;
  }
};

/**
 * 保存设置
 */
const saveSettings = async () => {
  try {
    console.log('保存设置:', settings.value);
    const response = await axios.put('/settings/updateUserSettings', settings.value);
    console.log('保存设置响应:', response.data);

    // 检查响应状态
    if (response.data && response.data.code === '200') {
      // 保存成功
      emit('show-toast', response.data.message, 'success');
      close();
    } else {
      // 保存失败，显示错误信息
      emit('show-toast', response.data?.message, 'error');
    }
  } catch (error) {
    console.error('保存设置失败:', error);
    // 请求异常，显示错误信息
    emit('show-toast', error.response?.data?.message || error.message || '网络错误', 'error');
  }
};

/**
 * 关闭设置卡片
 */
const close = () => {
  if (isClosing.value) return;

  // 触发关闭动画
  isClosing.value = true;

  // 动画结束后发出关闭事件
  setTimeout(() => {
    emit('close');
  }, 300);
};
</script>

<style scoped>
.settings-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
  will-change: opacity;
}

.settings-overlay.closing {
  animation: fadeOut 0.15s ease-in forwards;
}

.settings-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 600px;
  max-height: 60vh;
  overflow: hidden;
  animation: slideIn 0.2s ease-out;
  display: flex;
  flex-direction: column;
  will-change: transform, opacity;
}

.settings-card.closing {
  animation: slideOut 0.15s ease-in forwards;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid #E0E0E0;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.settings-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-btn {
  border: none;
  background: none;
  font-size: 20px;
  color: #666;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #333;
}

.settings-content {
  padding: 24px;
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.settings-section {
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #F0F0F0;
}

.settings-section:last-child {
  border-bottom: none;
  margin-bottom: 32px;
  padding-bottom: 0;
}

.settings-section h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 6px;
}

.settings-section h4::before {
  content: '';
  width: 4px;
  height: 16px;
  background: #2A9D8F;
  border-radius: 2px;
}

.settings-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* AI 分析总开关样式 */
.ai-analysis-toggle {
  font-weight: 600;
  border-bottom: 1px solid #E0E0E0;
  padding-bottom: 12px;
  margin-bottom: 8px;
}

.ai-analysis-toggle label:first-child {
  color: #333;
  font-weight: 600;
}

/* AI 子功能组样式 */
.ai-features-group {
  margin-left: 20px;
  border-left: 3px solid #E0E0E0;
  padding-left: 16px;
  gap: 8px;
  display: flex;
  flex-direction: column;
}

/* 禁用状态的开关样式 */
.setting-item input:disabled~.slider {
  opacity: 0.5;
  cursor: not-allowed;
}

.setting-item input:disabled~.slider::before {
  background-color: #E0E0E0;
  box-shadow: 0 0 5px 1px rgba(0, 0, 0, 0.1);
}

.setting-item input:disabled~.slider:hover {
  border-color: transparent;
  background-color: lightgray;
}

.setting-item input:disabled~.slider:hover::before {
  transform: translateX(-30px);
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: space-between;
}

.setting-item label {
  font-size: 14px;
  color: #666;
  min-width: 120px;
}

.setting-item input,
.setting-item select {
  flex: 2;
  padding: 8px 12px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.setting-item input:focus,
.setting-item select:focus,
.setting-item textarea:focus {
  outline: none;
  border-color: #2A9D8F;
  box-shadow: 0 0 0 2px rgba(42, 157, 143, 0.1);
}

.setting-item textarea {
  flex: 2;
  padding: 8px 12px;
  border: 1px solid #E0E0E0;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
  resize: vertical;
  font-family: inherit;
  line-height: 1.5;
}

/* 密码输入框容器 */
.password-input-wrapper {
  flex: 2;
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-wrapper input {
  width: 100%;
  padding-right: 40px;
}

/* 切换密码可见性按钮 */
.toggle-password-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  color: #666;
  font-size: 14px;
  transition: all 0.2s ease;
  border-radius: 4px;
}

.toggle-password-btn:hover {
  color: #333;
  background: rgba(0, 0, 0, 0.05);
}

.toggle-password-btn:active {
  transform: translateY(-50%) scale(0.95);
}

/* 开关样式 */
.checkbox {
  display: none;
}

.slider {
  width: 60px;
  height: 30px;
  background-color: lightgray;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  border: 4px solid transparent;
  transition: .3s;
  box-shadow: 0 0 10px 0 rgb(0, 0, 0, 0.25) inset;
  cursor: pointer;
}

.slider::before {
  content: '';
  display: block;
  width: 100%;
  height: 100%;
  background-color: #fff;
  transform: translateX(-30px);
  border-radius: 20px;
  transition: .3s;
  box-shadow: 0 0 10px 3px rgb(0, 0, 0, 0.25);
}

.checkbox:checked~.slider::before {
  transform: translateX(30px);
  box-shadow: 0 0 10px 3px rgb(0, 0, 0, 0.25);
}

.checkbox:checked~.slider {
  background-color: #2196F3;
}

.checkbox:active~.slider::before {
  transform: translate(0);
}

/* 增加开关的交互反馈 */
.switch:hover .slider {
  border-color: rgba(0, 0, 0, 0.1);
}

.checkbox:checked~.slider:hover {
  background-color: #1976D2;
}

/* 操作按钮 */
.settings-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 20px 24px;
  border-top: 1px solid #F0F0F0;
  background: white;
  border-radius: 0 0 16px 16px;
  flex-shrink: 0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary {
  background: #2A9D8F;
  color: white;
}

.btn-primary:hover {
  background: #26A69A;
  box-shadow: 0 2px 8px rgba(42, 157, 143, 0.3);
}

.btn-secondary {
  background: #F0F0F0;
  color: #333;
}

.btn-secondary:hover {
  background: #E0E0E0;
}

/* 角色配置相关样式 */
.setting-item.full-width {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.setting-item.full-width label {
  min-width: auto;
  font-weight: 600;
  color: #333;
}

.role-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #E0E0E0;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  font-family: inherit;
  transition: all 0.2s ease;
}

.role-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.role-action {
  justify-content: flex-end;
  margin-top: 4px;
}

.btn-role-apply {
  background: linear-gradient(135deg, #8b7a66 0%, #6b5d4f 100%);
  color: white;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
  box-shadow:
    0 2px 8px rgba(139, 109, 71, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
}

.btn-role-apply:hover:not(:disabled) {
  transform: translateY(-1px);
  background: linear-gradient(135deg, #9b8a76 0%, #7b6d5f 100%);
  box-shadow:
    0 4px 15px rgba(139, 109, 71, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.btn-role-apply:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spin-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* 关闭动画 */
@keyframes fadeOut {
  from {
    opacity: 1;
  }

  to {
    opacity: 0;
  }
}

@keyframes slideOut {
  from {
    opacity: 1;
    transform: scale(1) translateY(0);
  }

  to {
    opacity: 0;
    transform: scale(0.95) translateY(-10px);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .settings-card {
    width: 95%;
    margin: 20px;
  }

  .settings-header {
    padding: 20px;
  }

  .settings-content {
    padding: 20px;
  }

  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .setting-item label {
    min-width: auto;
  }

  .setting-item input,
  .setting-item select {
    width: 100%;
  }

  .settings-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>

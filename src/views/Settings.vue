<template>
  <div class="settings-page">
    <h2 class="page-title">{{ t('settings.title') }}</h2>
    
    <div class="settings-card">
      <div class="form-group">
        <label>{{ t('settings.defaultWeight') }}</label>
        <input
          type="number"
          v-model.number="settingsStore.settings.defaultWeight"
          min="0.1"
          step="0.1"
          @change="saveSettings"
        />
        <p class="hint">导入新名单时的默认权重值</p>
      </div>

      <div class="form-group">
        <label>{{ t('settings.animationDuration') }}</label>
        <input
          type="number"
          v-model.number="settingsStore.settings.animationDuration"
          min="1"
          max="30"
          step="1"
          @change="saveSettings"
        />
      </div>

      <div class="form-group checkbox-group">
        <input
          type="checkbox"
          v-model="settingsStore.settings.showDepartment"
          id="showDept"
          @change="saveSettings"
        />
        <label for="showDept">{{ t('settings.showDepartment') }}</label>
      </div>

      <div class="form-group checkbox-group">
        <input
          type="checkbox"
          v-model="settingsStore.settings.fireworksEnabled"
          id="fireworks"
          @change="saveSettings"
        />
        <label for="fireworks">启用烟花背景效果</label>
      </div>

      <div class="form-group">
        <label>{{ t('settings.language') }}</label>
        <select
          v-model="settingsStore.settings.language"
          @change="changeLanguage"
        >
          <option value="zh-CN">简体中文</option>
        </select>
      </div>

      <div class="danger-zone">
        <h4>危险操作</h4>
        <button class="btn-danger reset-btn" @click="resetAllData">
          {{ t('settings.resetData') }}
        </button>
      </div>
    </div>

    <div class="about-card">
      <h3>关于</h3>
      <p>年会抽签系统 v1.0</p>
      <p class="about-desc">
        支持名单管理、权重配置、多种抽签算法、历史记录回放等功能。
        所有数据保存在浏览器本地，无需后端服务器。
      </p>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '../stores/settings'

const { t } = useI18n()
const settingsStore = useSettingsStore()

function saveSettings() {
  settingsStore.updateSettings({})
}

function changeLanguage() {
  settingsStore.updateSettings({})
}

function resetAllData() {
  if (confirm(t('settings.resetConfirm'))) {
    settingsStore.resetAll()
  }
}
</script>

<style scoped>
.settings-page {
  max-width: 600px;
  margin: 0 auto;
}

.page-title {
  color: #FFD700;
  font-size: 28px;
  margin-bottom: 24px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.settings-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
  margin-bottom: 24px;
}

.hint {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.checkbox-group input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.checkbox-group label {
  margin-bottom: 0;
  cursor: pointer;
}

.danger-zone {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.danger-zone h4 {
  color: #f44336;
  margin-bottom: 12px;
}

.reset-btn {
  width: 100%;
  padding: 12px;
  background: #f44336;
  color: white;
  font-size: 14px;
}

.about-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
}

.about-card h3 {
  color: #8B0000;
  margin-bottom: 12px;
}

.about-card p {
  color: #666;
  margin-bottom: 8px;
}

.about-desc {
  font-size: 13px;
  line-height: 1.6;
}
</style>

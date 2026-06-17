import { defineStore } from 'pinia'
import { ref } from 'vue'
import { safeParse } from '../utils/storage'

const defaultSettings = {
  defaultWeight: 1,
  animationDuration: 5,
  showDepartment: true,
  language: 'zh-CN',
  fireworksEnabled: true
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref(safeParse('lottery_settings', defaultSettings))

  function saveToStorage() {
    localStorage.setItem('lottery_settings', JSON.stringify(settings.value))
  }

  function updateSettings(updates) {
    Object.assign(settings.value, updates)
    saveToStorage()
  }

  function resetAll() {
    localStorage.removeItem('lottery_groups')
    localStorage.removeItem('lottery_current_group')
    localStorage.removeItem('lottery_config')
    localStorage.removeItem('lottery_history')
    localStorage.removeItem('lottery_settings')
    window.location.reload()
  }

  return {
    settings,
    updateSettings,
    resetAll
  }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { safeParse } from '../utils/storage'

export const useHistoryStore = defineStore('history', () => {
  const records = ref(safeParse('lottery_history', []))

  function saveToStorage() {
    localStorage.setItem('lottery_history', JSON.stringify(records.value))
  }

  function addRecord(record) {
    const newRecord = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      seed: record.seed,
      groupId: record.groupId,
      groupName: record.groupName,
      prizeId: record.prizeId,
      prizeName: record.prizeName,
      winners: record.winners,
      configSnapshot: record.configSnapshot,
      department: record.department || ''
    }
    records.value.unshift(newRecord)
    saveToStorage()
    return newRecord
  }

  function deleteRecord(id) {
    const index = records.value.findIndex(r => r.id === id)
    if (index > -1) {
      records.value.splice(index, 1)
      saveToStorage()
    }
  }

  function clearAll() {
    records.value = []
    saveToStorage()
  }

  const stats = computed(() => {
    const totalDraws = records.value.length
    const totalPrizes = records.value.reduce((sum, r) => sum + r.winners.length, 0)

    const deptStats = {}
    records.value.forEach(r => {
      r.winners.forEach(w => {
        const dept = w.department || '未分配'
        deptStats[dept] = (deptStats[dept] || 0) + 1
      })
    })

    const monthlyStats = {}
    records.value.forEach(r => {
      const date = new Date(r.timestamp)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      monthlyStats[monthKey] = (monthlyStats[monthKey] || 0) + 1
    })

    const yearlyStats = {}
    records.value.forEach(r => {
      const year = new Date(r.timestamp).getFullYear()
      yearlyStats[year] = (yearlyStats[year] || { draws: 0, prizes: 0 })
      yearlyStats[year].draws++
      yearlyStats[year].prizes += r.winners.length
    })

    return {
      totalDraws,
      totalPrizes,
      deptStats,
      monthlyStats,
      yearlyStats
    }
  })

  return {
    records,
    addRecord,
    deleteRecord,
    clearAll,
    stats
  }
})

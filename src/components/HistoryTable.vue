<template>
  <div class="history-table">
    <div class="history-header">
      <h3>{{ t('history.title') }}</h3>
      <button v-if="historyStore.records.length > 0" class="btn-danger" @click="clearAll">
        清空全部
      </button>
    </div>

    <div v-if="historyStore.records.length === 0" class="empty-state">
      {{ t('history.noHistory') }}
    </div>

    <div v-else class="record-list">
      <div v-for="record in historyStore.records" :key="record.id" class="record-item">
        <div class="record-header">
          <div class="record-info">
            <span class="record-prize">{{ record.prizeName }}</span>
            <span class="record-time">{{ formatTime(record.timestamp) }}</span>
            <span class="record-seed">种子: {{ record.seed }}</span>
          </div>
          <div class="record-actions">
            <button class="btn-action" @click="$emit('replay', record)">回放</button>
            <button class="btn-action" @click="exportImage(record)">导出图片</button>
            <button class="btn-action" @click="exportPdf(record)">导出PDF</button>
            <button class="btn-action delete" @click="deleteRecord(record.id)">删除</button>
          </div>
        </div>
        <div class="winners-grid">
          <div v-for="winner in record.winners" :key="winner.id" class="winner-card">
            <div class="winner-name">{{ winner.name }}</div>
            <div class="winner-dept">{{ winner.department }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useHistoryStore } from '../stores/history'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

const { t } = useI18n()
const historyStore = useHistoryStore()

defineEmits(['replay'])

function formatTime(timestamp) {
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function deleteRecord(id) {
  if (confirm('确定删除该记录吗？')) {
    historyStore.deleteRecord(id)
  }
}

function clearAll() {
  if (confirm('确定清空所有历史记录吗？此操作不可恢复！')) {
    historyStore.clearAll()
  }
}

function exportImage(record) {
  const tempDiv = document.createElement('div')
  tempDiv.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    width: 600px;
    padding: 40px;
    background: linear-gradient(135deg, #8B0000 0%, #DC143C 100%);
    color: #FFD700;
    font-family: inherit;
  `
  tempDiv.innerHTML = `
    <h1 style="text-align: center; margin-bottom: 30px; font-size: 32px;">🎊 ${record.prizeName} 🎊</h1>
    <p style="text-align: center; margin-bottom: 20px;">${record.groupName}</p>
    <div style="display: flex; flex-wrap: wrap; gap: 15px; justify-content: center;">
      ${record.winners.map(w => `
        <div style="background: rgba(255,215,0,0.2); padding: 15px 25px; border-radius: 10px; border: 2px solid #FFD700;">
          <div style="font-size: 20px; font-weight: bold;">${w.name}</div>
          <div style="font-size: 14px; opacity: 0.8;">${w.department || ''}</div>
        </div>
      `).join('')}
    </div>
    <p style="text-align: center; margin-top: 30px; font-size: 14px; opacity: 0.7;">
      种子: ${record.seed} | ${formatTime(record.timestamp)}
    </p>
  `
  document.body.appendChild(tempDiv)

  html2canvas(tempDiv, {
    backgroundColor: '#8B0000',
    scale: 2
  }).then(canvas => {
    const link = document.createElement('a')
    link.download = `${record.prizeName}_${record.seed}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    document.body.removeChild(tempDiv)
  })
}

function exportPdf(record) {
  const tempDiv = document.createElement('div')
  tempDiv.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    width: 600px;
    padding: 40px;
    background: linear-gradient(135deg, #8B0000 0%, #DC143C 100%);
    color: #FFD700;
    font-family: inherit;
  `
  tempDiv.innerHTML = `
    <h1 style="text-align: center; margin-bottom: 30px; font-size: 32px;">🎊 ${record.prizeName} 🎊</h1>
    <p style="text-align: center; margin-bottom: 20px;">${record.groupName}</p>
    <div style="display: flex; flex-wrap: wrap; gap: 15px; justify-content: center;">
      ${record.winners.map(w => `
        <div style="background: rgba(255,215,0,0.2); padding: 15px 25px; border-radius: 10px; border: 2px solid #FFD700;">
          <div style="font-size: 20px; font-weight: bold;">${w.name}</div>
          <div style="font-size: 14px; opacity: 0.8;">${w.department || ''}</div>
        </div>
      `).join('')}
    </div>
    <p style="text-align: center; margin-top: 30px; font-size: 14px; opacity: 0.7;">
      种子: ${record.seed} | ${formatTime(record.timestamp)}
    </p>
  `
  document.body.appendChild(tempDiv)

  html2canvas(tempDiv, {
    backgroundColor: '#8B0000',
    scale: 2
  }).then(canvas => {
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [canvas.width / 2, canvas.height / 2]
    })
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2)
    pdf.save(`${record.prizeName}_${record.seed}.pdf`)
    document.body.removeChild(tempDiv)
  })
}
</script>

<style scoped>
.history-table {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.history-header h3 {
  color: #8B0000;
  font-size: 20px;
}

.empty-state {
  padding: 60px;
  text-align: center;
  color: #999;
  font-size: 16px;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.record-item {
  border: 2px solid #f0f0f0;
  border-radius: 12px;
  padding: 16px;
  transition: all 0.3s ease;
}

.record-item:hover {
  border-color: #FFD700;
  box-shadow: 0 4px 16px rgba(255, 215, 0, 0.2);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.record-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-prize {
  font-size: 18px;
  font-weight: bold;
  color: #8B0000;
}

.record-time {
  font-size: 13px;
  color: #666;
}

.record-seed {
  font-size: 12px;
  color: #999;
  font-family: monospace;
}

.record-actions {
  display: flex;
  gap: 8px;
}

.btn-action {
  padding: 6px 14px;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
}

.btn-action:hover {
  background: #e8e8e8;
}

.btn-action.delete:hover {
  background: #ffeeee;
  color: #f44336;
}

.winners-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.winner-card {
  background: linear-gradient(135deg, #fff8dc 0%, #ffefd5 100%);
  padding: 10px 18px;
  border-radius: 8px;
  border: 1px solid #FFD700;
}

.winner-name {
  font-weight: 600;
  color: #8B0000;
}

.winner-dept {
  font-size: 12px;
  color: #666;
}
</style>

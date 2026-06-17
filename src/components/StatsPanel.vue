<template>
  <div class="stats-panel">
    <h3>{{ t('history.stats') }}</h3>
    
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-value">{{ historyStore.stats.totalDraws }}</div>
        <div class="stat-label">{{ t('history.totalDraws') }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ historyStore.stats.totalPrizes }}</div>
        <div class="stat-label">{{ t('history.totalPrizes') }}</div>
      </div>
    </div>

    <div class="charts-container">
      <div class="chart-card">
        <h4>{{ t('history.deptDistribution') }}</h4>
        <canvas ref="deptChartRef"></canvas>
      </div>
      <div class="chart-card">
        <h4>{{ t('history.monthlyStats') }}</h4>
        <canvas ref="monthlyChartRef"></canvas>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useHistoryStore } from '../stores/history'
import {
  Chart,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  PieController,
  BarController
} from 'chart.js'

Chart.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  PieController,
  BarController
)

const { t } = useI18n()
const historyStore = useHistoryStore()

const deptChartRef = ref(null)
const monthlyChartRef = ref(null)
let deptChart = null
let monthlyChart = null

const colors = [
  '#DC143C',
  '#FFD700',
  '#FF6B6B',
  '#4ECDC4',
  '#45B7D1',
  '#96CEB4',
  '#FFEAA7',
  '#DDA0DD',
  '#98D8C8',
  '#F7DC6F'
]

function initCharts() {
  nextTick(() => {
    initDeptChart()
    initMonthlyChart()
  })
}

function initDeptChart() {
  if (deptChart) {
    deptChart.destroy()
  }

  const ctx = deptChartRef.value?.getContext('2d')
  if (!ctx) return

  const deptStats = historyStore.stats.deptStats
  const labels = Object.keys(deptStats)
  const data = Object.values(deptStats)

  if (labels.length === 0) return

  deptChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            padding: 15,
            usePointStyle: true
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0)
              const percentage = ((context.raw / total) * 100).toFixed(1)
              return `${context.label}: ${context.raw}人 (${percentage}%)`
            }
          }
        }
      }
    }
  })
}

function initMonthlyChart() {
  if (monthlyChart) {
    monthlyChart.destroy()
  }

  const ctx = monthlyChartRef.value?.getContext('2d')
  if (!ctx) return

  const monthlyStats = historyStore.stats.monthlyStats
  const labels = Object.keys(monthlyStats).sort()
  const data = labels.map(m => monthlyStats[m])

  if (labels.length === 0) return

  monthlyChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: '抽签次数',
        data: data,
        backgroundColor: 'rgba(220, 20, 60, 0.7)',
        borderColor: '#8B0000',
        borderWidth: 1,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  })
}

watch(() => historyStore.records, () => {
  initCharts()
}, { deep: true })

onMounted(() => {
  initCharts()
})
</script>

<style scoped>
.stats-panel {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
}

.stats-panel h3 {
  color: #8B0000;
  font-size: 20px;
  margin-bottom: 20px;
}

.stats-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  flex: 1;
  background: linear-gradient(135deg, #8B0000 0%, #DC143C 100%);
  padding: 24px;
  border-radius: 12px;
  text-align: center;
  color: #FFD700;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.charts-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.chart-card {
  background: #fafafa;
  border-radius: 12px;
  padding: 20px;
}

.chart-card h4 {
  color: #555;
  margin-bottom: 16px;
  font-size: 16px;
}

.chart-card canvas {
  max-height: 300px;
}

@media (max-width: 900px) {
  .charts-container {
    grid-template-columns: 1fr;
  }

  .stats-cards {
    flex-direction: column;
  }

  .stat-card {
    padding: 16px;
  }

  .stat-value {
    font-size: 28px;
  }
}
</style>

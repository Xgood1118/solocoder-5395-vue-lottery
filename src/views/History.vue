<template>
  <div class="history-page">
    <h2 class="page-title">{{ t('history.title') }}</h2>
    <div class="history-layout">
      <div class="stats-section">
        <StatsPanel />
      </div>
      <div class="records-section">
        <HistoryTable @replay="handleReplay" />
      </div>
    </div>

    <div v-if="showReplayModal" class="modal-overlay" @click.self="showReplayModal = false">
      <div class="modal-content replay-modal">
        <h3>抽签回放</h3>
        <p class="replay-info">
          {{ replayRecord?.prizeName }} | 种子: {{ replayRecord?.seed }}
        </p>
        <div class="replay-winners">
          <div
            v-for="(winner, index) in replayRecord?.winners || []"
            :key="winner.id + '-' + index"
            class="replay-winner"
          >
            <span class="winner-idx">{{ index + 1 }}</span>
            <span class="winner-name">{{ winner.name }}</span>
            <span class="winner-dept">{{ winner.department }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-primary" @click="showReplayModal = false">{{ t('common.close') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import HistoryTable from '../components/HistoryTable.vue'
import StatsPanel from '../components/StatsPanel.vue'

const { t } = useI18n()

const showReplayModal = ref(false)
const replayRecord = ref(null)

function handleReplay(record) {
  replayRecord.value = record
  showReplayModal.value = true
}
</script>

<style scoped>
.history-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-title {
  color: #FFD700;
  font-size: 28px;
  margin-bottom: 24px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.history-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.replay-modal {
  text-align: center;
}

.replay-info {
  color: #666;
  margin-bottom: 20px;
  font-family: monospace;
}

.replay-winners {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
}

.replay-winner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px;
  background: linear-gradient(135deg, #fff8dc 0%, #ffefd5 100%);
  border-radius: 8px;
  border: 1px solid #FFD700;
}

.winner-idx {
  width: 24px;
  height: 24px;
  background: #DC143C;
  color: #FFD700;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.winner-name {
  font-weight: bold;
  color: #8B0000;
  font-size: 18px;
}

.winner-dept {
  color: #666;
  font-size: 14px;
}

@media (max-width: 900px) {
  .history-layout {
    grid-template-columns: 1fr;
  }

  .page-title {
    font-size: 22px;
  }

  .replay-winner {
    padding: 10px;
  }

  .winner-name {
    font-size: 16px;
  }
}
</style>

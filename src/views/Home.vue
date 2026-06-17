<template>
  <div class="home-page">
    <div class="lottery-section">
      <div class="current-group-info">
        <span class="label">{{ t('home.currentGroup') }}：</span>
        <span class="value">{{ nameListStore.currentGroup?.name }}</span>
        <span class="count">({{ nameListStore.activePeople.length }}人可抽)</span>
      </div>

      <div class="algorithm-banner">
        <span class="algo-name">{{ algorithmName }}</span>
        <span class="algo-desc">{{ algorithmDesc }}</span>
        <button class="info-btn" @click="showProbabilityModal = true">
          📊 概率详情
        </button>
      </div>

      <div class="seed-info">
        <span>{{ t('home.seed') }}：</span>
        <span class="seed-value">{{ currentSeed }}</span>
        <button class="btn-small" @click="generateNewSeed">🎲 换一个</button>
      </div>

      <div class="wheel-wrapper">
        <LotteryWheel
          :people="displayPool"
          :is-spinning="isSpinning"
          :speed="spinSpeed"
          :winners="currentWinners"
        />
      </div>

      <div class="winners-display" v-if="showResults">
        <h3 class="winners-title">🎉 {{ currentPrizeName }} 🎉</h3>
        <div class="winners-list">
          <div
            v-for="(winner, index) in currentWinners"
            :key="winner.id + '-' + index"
            class="winner-item"
            :style="{ animationDelay: (index * 0.2) + 's' }"
          >
            <div class="winner-name">{{ winner.name }}</div>
            <div class="winner-dept">{{ winner.department }}</div>
          </div>
        </div>
      </div>

      <div class="control-buttons">
        <button
          v-if="!isRunning"
          class="btn-primary start-btn"
          @click="startLottery"
          :disabled="nameListStore.activePeople.length === 0"
        >
          {{ t('home.startLottery') }}
        </button>
        <button
          v-else-if="isSpinning"
          class="btn-secondary"
          @click="stopSpinning"
        >
          {{ t('home.stopLottery') }} / 立即揭晓
        </button>
        <button
          v-else
          class="btn-primary"
          @click="revealAll"
        >
          {{ t('home.revealNow') }}
        </button>
      </div>

      <div class="shortcuts-hint">
        <span>⌨️ {{ t('shortcuts.space') }} | {{ t('shortcuts.enter') }} | {{ t('shortcuts.esc') }} | {{ t('shortcuts.fullscreen') }}</span>
      </div>
    </div>

    <div class="config-section">
      <ConfigPanel />
    </div>

    <div v-if="showResultModal" class="modal-overlay" @click.self="closeResultModal">
      <div class="modal-content result-modal">
        <div class="confetti">🎊🎊🎊</div>
        <h2 class="congrats-title">{{ t('home.congrats') }}</h2>
        <h3 class="prize-name">{{ currentPrizeName }}</h3>
        <div class="modal-winners">
          <div
            v-for="(winner, index) in currentWinners"
            :key="winner.id + '-' + index"
            class="modal-winner"
          >
            <span class="winner-index">{{ index + 1 }}</span>
            <span class="winner-full-name">{{ winner.name }}</span>
            <span class="winner-full-dept">{{ winner.department }}</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-primary" @click="closeResultModal">{{ t('common.confirm') }}</button>
        </div>
      </div>
    </div>

    <div v-if="showProbabilityModal" class="modal-overlay" @click.self="showProbabilityModal = false">
      <div class="modal-content modal-large">
        <h3>{{ t('home.probabilityExplain') }}</h3>
        <p class="algo-full-desc">{{ algorithmFullDesc }}</p>
        
        <div class="probability-list">
          <div v-for="item in probabilities" :key="item.id" class="prob-row">
            <span class="prob-name">{{ item.name }}</span>
            <span class="prob-dept">{{ item.department }}</span>
            <div class="prob-bar-container">
              <div class="prob-bar" :style="{ width: item.probability + '%' }"></div>
            </div>
            <span class="prob-value">{{ item.probability.toFixed(2) }}%</span>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn-primary" @click="showProbabilityModal = false">{{ t('common.close') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNameListStore } from '../stores/nameList'
import { useLotteryStore } from '../stores/lottery'
import { useHistoryStore } from '../stores/history'
import LotteryWheel from '../components/LotteryWheel.vue'
import ConfigPanel from '../components/ConfigPanel.vue'

const { t } = useI18n()
const nameListStore = useNameListStore()
const lotteryStore = useLotteryStore()
const historyStore = useHistoryStore()

const isSpinning = ref(false)
const isRunning = ref(false)
const showResults = ref(false)
const showResultModal = ref(false)
const showProbabilityModal = ref(false)
const currentWinners = ref([])
const currentSeed = ref(Date.now())
const spinSpeed = ref(3)
const revealIndex = ref(0)

const displayPool = computed(() => {
  if (!lotteryStore.config.removeWinners) {
    return nameListStore.activePeople
  }
  return nameListStore.activePeople.filter(p => p.winCount === 0)
})

const currentPrizeName = computed(() => {
  return lotteryStore.currentPrize?.name || '抽奖'
})

const algorithmName = computed(() => {
  const map = {
    equal: '等概率算法',
    weighted_linear: '权重线性算法',
    normalized: '归一化权重算法',
    roulette: '轮盘赌算法'
  }
  return map[lotteryStore.config.algorithm] || ''
})

const algorithmDesc = computed(() => {
  const descs = {
    equal: '每人概率相同',
    weighted_linear: '权重越高概率越大',
    normalized: '归一化后计算概率',
    roulette: '经典轮盘赌算法'
  }
  return descs[lotteryStore.config.algorithm] || ''
})

const algorithmFullDesc = computed(() => {
  const descs = {
    equal: '等概率算法：所有参与抽签的人员中奖概率完全相同，每人中奖概率为 1/总人数。这是最公平的算法，权重不生效。',
    weighted_linear: '权重线性算法：按照权重线性分配中奖概率。例如，权重为2的人中奖概率是权重为1的人的2倍。公式：个人权重 / 总权重 * 100%',
    normalized: '归一化权重算法：先将所有权重除以最大权重进行归一化，再计算概率。可以避免极端大权重值导致概率差距过大。',
    roulette: '轮盘赌算法：最经典的权重概率算法。每个人在轮盘中占据的扇形角度与其权重成正比，旋转指针落到谁的区域谁中奖。'
  }
  return descs[lotteryStore.config.algorithm] || ''
})

const probabilities = computed(() => {
  return lotteryStore.calculateProbabilities(
    displayPool.value,
    lotteryStore.config.algorithm,
    lotteryStore.currentPrize?.department || ''
  )
})

function generateNewSeed() {
  currentSeed.value = Date.now()
}

function startLottery() {
  if (nameListStore.activePeople.length === 0) {
    alert('请先添加名单')
    return
  }
  
  if (displayPool.value.length === 0) {
    alert('当前没有可抽取的人员')
    return
  }

  isRunning.value = true
  isSpinning.value = true
  showResults.value = false
  currentWinners.value = []
  revealIndex.value = 0
  spinSpeed.value = 5
}

function stopSpinning() {
  spinSpeed.value = 1
  
  setTimeout(() => {
    isSpinning.value = false
    revealResults()
  }, 1000)
}

function revealAll() {
  isSpinning.value = false
  revealResults()
}

function revealResults() {
  const config = lotteryStore.config
  const prize = lotteryStore.currentPrize
  const count = prize ? prize.count : config.drawCount
  const dept = prize ? prize.department : ''

  const winners = lotteryStore.drawWinners(
    displayPool.value,
    count,
    config.algorithm,
    currentSeed.value,
    config.allowRepeat,
    dept
  )

  if (config.drawMode === 'oneByOne') {
    currentWinners.value = []
    showResults.value = true
    revealOneByOne(winners, 0)
  } else {
    currentWinners.value = winners
    showResults.value = true
    
    setTimeout(() => {
      showResultModal.value = true
    }, 500)
    
    saveWinners(winners)
  }

  isRunning.value = false
}

function revealOneByOne(winners, index) {
  if (index >= winners.length) {
    setTimeout(() => {
      showResultModal.value = true
    }, 300)
    return
  }

  currentWinners.value = [...currentWinners.value, winners[index]]
  
  setTimeout(() => {
    revealOneByOne(winners, index + 1)
  }, 800)

  if (index === winners.length - 1) {
    saveWinners(winners)
  }
}

function saveWinners(winners) {
  winners.forEach(w => {
    nameListStore.incrementWinCount(w.id)
  })

  historyStore.addRecord({
    seed: currentSeed.value,
    groupId: nameListStore.currentGroupId,
    groupName: nameListStore.currentGroup?.name,
    prizeId: lotteryStore.currentPrize?.id,
    prizeName: lotteryStore.currentPrize?.name || '抽奖',
    winners: winners,
    department: lotteryStore.currentPrize?.department || '',
    configSnapshot: JSON.parse(JSON.stringify(lotteryStore.config))
  })
}

function closeResultModal() {
  showResultModal.value = false
  generateNewSeed()
}

function handleKeydown(e) {
  if (e.code === 'Space') {
    e.preventDefault()
    if (!isRunning.value && !showResults.value) {
      startLottery()
    } else if (isSpinning.value) {
      stopSpinning()
    }
  } else if (e.code === 'Enter') {
    if (showResultModal.value) {
      closeResultModal()
    }
  } else if (e.code === 'Escape') {
    if (showResultModal.value) {
      closeResultModal()
    }
    if (showProbabilityModal.value) {
      showProbabilityModal.value = false
    }
  } else if (e.code === 'KeyF') {
    e.preventDefault()
    toggleFullscreen()
  }
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.home-page {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 30px;
}

.lottery-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
  text-align: center;
}

.current-group-info {
  margin-bottom: 16px;
  color: #666;
  font-size: 15px;
}

.current-group-info .label {
  font-weight: 500;
}

.current-group-info .value {
  color: #8B0000;
  font-weight: bold;
}

.current-group-info .count {
  color: #999;
  margin-left: 8px;
}

.algorithm-banner {
  background: linear-gradient(135deg, #fff8dc 0%, #ffefd5 100%);
  padding: 12px 20px;
  border-radius: 10px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.algo-name {
  font-weight: bold;
  color: #8B0000;
}

.algo-desc {
  color: #666;
  font-size: 13px;
}

.info-btn {
  padding: 4px 12px;
  background: #FFD700;
  border: none;
  border-radius: 6px;
  color: #8B0000;
  cursor: pointer;
  font-size: 12px;
}

.seed-info {
  margin-bottom: 20px;
  color: #666;
  font-size: 14px;
}

.seed-value {
  font-family: monospace;
  background: #f5f5f5;
  padding: 2px 8px;
  border-radius: 4px;
  margin-right: 8px;
}

.btn-small {
  padding: 4px 10px;
  background: #f0f0f0;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.wheel-wrapper {
  margin-bottom: 24px;
}

.winners-display {
  margin-bottom: 24px;
}

.winners-title {
  color: #8B0000;
  font-size: 24px;
  margin-bottom: 16px;
}

.winners-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
}

.winner-item {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  padding: 16px 28px;
  border-radius: 12px;
  animation: winnerAppear 0.5s ease both;
  box-shadow: 0 4px 16px rgba(255, 215, 0, 0.4);
}

.winner-name {
  font-size: 22px;
  font-weight: bold;
  color: #8B0000;
}

.winner-dept {
  font-size: 13px;
  color: #B22222;
  margin-top: 4px;
}

@keyframes winnerAppear {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.control-buttons {
  margin-bottom: 20px;
}

.start-btn {
  font-size: 20px;
  padding: 16px 60px;
}

.shortcuts-hint {
  color: #999;
  font-size: 12px;
  margin-top: 16px;
}

.config-section {
}

.result-modal {
  text-align: center;
  background: linear-gradient(135deg, #fff9e6 0%, #fff5d6 100%);
  border: 4px solid #FFD700;
}

.confetti {
  font-size: 48px;
  margin-bottom: 16px;
  animation: bounce 1s ease infinite;
}

.congrats-title {
  color: #DC143C;
  font-size: 36px;
  margin-bottom: 8px;
}

.prize-name {
  color: #8B0000;
  font-size: 28px;
  margin-bottom: 24px;
}

.modal-winners {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.modal-winner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 12px;
  background: rgba(255, 215, 0, 0.3);
  border-radius: 10px;
}

.winner-index {
  width: 28px;
  height: 28px;
  background: #DC143C;
  color: #FFD700;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

.winner-full-name {
  font-size: 20px;
  font-weight: bold;
  color: #8B0000;
}

.winner-full-dept {
  color: #666;
  font-size: 14px;
}

.modal-large {
  max-width: 700px !important;
}

.algo-full-desc {
  background: #f5f5f5;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  color: #555;
  line-height: 1.6;
}

.probability-list {
  max-height: 400px;
  overflow-y: auto;
}

.prob-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  padding: 8px;
  background: #fafafa;
  border-radius: 6px;
}

.prob-name {
  width: 100px;
  font-weight: 500;
  flex-shrink: 0;
}

.prob-dept {
  width: 100px;
  color: #999;
  font-size: 13px;
  flex-shrink: 0;
}

.prob-bar-container {
  flex: 1;
  height: 24px;
  background: #eee;
  border-radius: 12px;
  overflow: hidden;
}

.prob-bar {
  height: 100%;
  background: linear-gradient(90deg, #DC143C, #FFD700);
  border-radius: 12px;
  transition: width 0.5s ease;
}

.prob-value {
  width: 70px;
  text-align: right;
  font-weight: bold;
  color: #8B0000;
  flex-shrink: 0;
}

@media (max-width: 900px) {
  .home-page {
    grid-template-columns: 1fr;
  }

  .lottery-section {
    padding: 16px;
  }

  .algorithm-banner {
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px;
  }

  .start-btn {
    font-size: 18px;
    padding: 14px 40px;
  }

  .winner-item {
    padding: 10px 16px;
  }

  .winner-name {
    font-size: 18px;
  }

  .congrats-title {
    font-size: 24px;
  }

  .prize-name {
    font-size: 20px;
  }

  .prob-row {
    flex-wrap: wrap;
  }

  .prob-name,
  .prob-dept {
    width: auto;
    flex: 0 0 auto;
  }

  .prob-bar-container {
    min-width: 60px;
  }

  .shortcuts-hint {
    font-size: 11px;
  }
}
</style>

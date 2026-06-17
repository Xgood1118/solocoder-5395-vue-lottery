<template>
  <div class="config-panel">
    <h3>{{ t('home.algorithm') }}</h3>
    
    <div class="algorithm-explain">
      <p><strong>{{ algorithmName }}</strong></p>
      <p class="desc">{{ algorithmDesc }}</p>
    </div>

    <div class="form-group">
      <label>{{ t('home.algorithm') }}</label>
      <select v-model="localConfig.algorithm" @change="updateConfig">
        <option value="equal">{{ t('home.algorithmEqual') }}</option>
        <option value="weighted_linear">{{ t('home.algorithmWeighted') }}</option>
        <option value="normalized">{{ t('home.algorithmNormalized') }}</option>
        <option value="roulette">{{ t('home.algorithmRoulette') }}</option>
      </select>
    </div>

    <div class="form-group">
      <label>{{ t('home.prizeTier') }}</label>
      <select v-model="localConfig.currentPrizeId" @change="updateConfig">
        <option v-for="prize in lotteryStore.config.prizeTiers" :key="prize.id" :value="prize.id">
          {{ prize.name }} ({{ prize.count }}名)
          <span v-if="prize.department"> - {{ prize.department }}</span>
        </option>
      </select>
    </div>

    <div class="prize-config">
      <h4>奖项管理</h4>
      <div class="prize-list">
        <div v-for="prize in lotteryStore.config.prizeTiers" :key="prize.id" class="prize-item">
          <input
            type="text"
            v-model="prize.name"
            @change="updatePrize(prize.id, { name: prize.name })"
            class="prize-name-input"
          />
          <input
            type="number"
            v-model.number="prize.count"
            min="1"
            @change="updatePrize(prize.id, { count: prize.count })"
            class="prize-count-input"
          />
          <input
            type="text"
            v-model="prize.department"
            placeholder="限定部门(可选)"
            @change="updatePrize(prize.id, { department: prize.department })"
            class="prize-dept-input"
          />
          <button class="btn-delete" @click="deletePrize(prize.id)">×</button>
        </div>
      </div>
      <button class="btn-secondary add-prize-btn" @click="addPrize">+ 添加奖项</button>
    </div>

    <div class="form-group">
      <label>{{ t('home.drawMode') }}</label>
      <select v-model="localConfig.drawMode" @change="updateConfig">
        <option value="all">{{ t('home.drawAll') }}</option>
        <option value="oneByOne">{{ t('home.drawOneByOne') }}</option>
      </select>
    </div>

    <div class="form-group checkbox-group">
      <input type="checkbox" v-model="localConfig.allowRepeat" id="allowRepeat" @change="updateConfig" />
      <label for="allowRepeat">{{ t('home.allowRepeat') }}</label>
    </div>

    <div class="form-group checkbox-group">
      <input type="checkbox" v-model="localConfig.removeWinners" id="removeWinners" @change="updateConfig" />
      <label for="removeWinners">{{ t('home.removeWinners') }}</label>
    </div>

    <div class="probability-demo">
      <button class="btn-secondary demo-btn" @click="runDemo">{{ t('home.demo') }} (1000次模拟)</button>
      
      <div v-if="demoResults.length > 0" class="demo-results">
        <h5>{{ t('home.demoResult') }}</h5>
        <div class="demo-table">
          <div v-for="result in demoResults.slice(0, 10)" :key="result.id" class="demo-row">
            <span class="demo-name">{{ result.name }}</span>
            <div class="demo-bar-container">
              <div class="demo-bar" :style="{ width: result.winRate + '%' }"></div>
            </div>
            <span class="demo-count">{{ result.winCount }}次 ({{ result.winRate }}%)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLotteryStore } from '../stores/lottery'
import { useNameListStore } from '../stores/nameList'

const { t } = useI18n()
const lotteryStore = useLotteryStore()
const nameListStore = useNameListStore()

const localConfig = reactive({
  algorithm: lotteryStore.config.algorithm,
  drawMode: lotteryStore.config.drawMode,
  allowRepeat: lotteryStore.config.allowRepeat,
  removeWinners: lotteryStore.config.removeWinners,
  currentPrizeId: lotteryStore.config.currentPrizeId
})

const demoResults = ref([])

const algorithmName = computed(() => {
  const map = {
    equal: t('home.algorithmEqual'),
    weighted_linear: t('home.algorithmWeighted'),
    normalized: t('home.algorithmNormalized'),
    roulette: t('home.algorithmRoulette')
  }
  return map[localConfig.algorithm] || ''
})

const algorithmDesc = computed(() => {
  const descs = {
    equal: '所有人中奖概率完全相同，每人概率为 1/总人数',
    weighted_linear: '按权重线性分配概率，权重为2的人中奖概率是权重为1的人的2倍',
    normalized: '将权重归一化后计算概率，避免极端权重值影响过大',
    roulette: '轮盘赌算法，权重越大在轮盘中占比越大，经典概率算法'
  }
  return descs[localConfig.algorithm] || ''
})

function updateConfig() {
  lotteryStore.updateConfig(localConfig)
}

function addPrize() {
  lotteryStore.addPrizeTier({
    name: '新奖项',
    count: 1,
    department: ''
  })
}

function updatePrize(id, updates) {
  lotteryStore.updatePrizeTier(id, updates)
}

function deletePrize(id) {
  if (confirm('确定删除该奖项吗？')) {
    lotteryStore.deletePrizeTier(id)
  }
}

function runDemo() {
  const people = nameListStore.activePeople
  if (people.length === 0) {
    alert('名单为空，请先添加人员')
    return
  }
  const currentPrize = lotteryStore.currentPrize
  const count = currentPrize ? currentPrize.count : 1
  const dept = currentPrize ? currentPrize.department : ''
  
  demoResults.value = lotteryStore.simulateDraws(
    people,
    count,
    localConfig.algorithm,
    1000,
    localConfig.allowRepeat,
    dept
  )
}
</script>

<style scoped>
.config-panel {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
}

.config-panel h3 {
  color: #8B0000;
  margin-bottom: 16px;
  font-size: 20px;
}

.config-panel h4 {
  color: #B22222;
  margin: 16px 0 12px;
  font-size: 16px;
}

.algorithm-explain {
  background: linear-gradient(135deg, #fff8dc 0%, #ffefd5 100%);
  border-left: 4px solid #FFD700;
  padding: 12px 16px;
  margin-bottom: 20px;
  border-radius: 0 8px 8px 0;
}

.algorithm-explain .desc {
  color: #666;
  font-size: 13px;
  margin-top: 4px;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.checkbox-group input[type="checkbox"] {
  width: auto;
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.checkbox-group label {
  margin-bottom: 0;
  cursor: pointer;
}

.prize-config {
  margin: 20px 0;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}

.prize-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.prize-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.prize-name-input {
  flex: 2;
  padding: 8px 10px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 13px;
}

.prize-count-input {
  width: 70px;
  padding: 8px 10px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 13px;
}

.prize-dept-input {
  flex: 1;
  padding: 8px 10px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 13px;
}

.btn-delete {
  width: 28px;
  height: 28px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-prize-btn {
  width: 100%;
  padding: 8px;
  font-size: 14px;
}

.probability-demo {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.demo-btn {
  width: 100%;
}

.demo-results {
  margin-top: 16px;
}

.demo-results h5 {
  color: #555;
  margin-bottom: 12px;
}

.demo-table {
  max-height: 300px;
  overflow-y: auto;
}

.demo-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.demo-name {
  width: 80px;
  font-size: 13px;
  flex-shrink: 0;
}

.demo-bar-container {
  flex: 1;
  height: 20px;
  background: #f0f0f0;
  border-radius: 10px;
  overflow: hidden;
}

.demo-bar {
  height: 100%;
  background: linear-gradient(90deg, #DC143C, #FFD700);
  border-radius: 10px;
  transition: width 0.3s ease;
}

.demo-count {
  width: 100px;
  text-align: right;
  font-size: 12px;
  color: #666;
  flex-shrink: 0;
}

@media (max-width: 900px) {
  .config-panel {
    padding: 16px;
  }

  .prize-item {
    flex-wrap: wrap;
    gap: 6px;
  }

  .prize-name-input {
    flex: 1 1 100px;
    min-width: 80px;
  }

  .prize-count-input {
    width: 60px;
  }

  .prize-dept-input {
    flex: 1 1 80px;
    min-width: 60px;
  }

  .demo-row {
    flex-wrap: wrap;
  }

  .demo-name {
    width: auto;
    flex: 0 0 auto;
  }

  .demo-bar-container {
    min-width: 50px;
  }

  .demo-count {
    width: auto;
  }
}
</style>

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { safeParse } from '../utils/storage'

const defaultConfig = {
  drawCount: 1,
  allowRepeat: false,
  removeWinners: true,
  algorithm: 'roulette',
  drawMode: 'all',
  animationDuration: 5,
  prizeTiers: [
    { id: '1', name: '一等奖', count: 1, department: '' },
    { id: '2', name: '二等奖', count: 3, department: '' },
    { id: '3', name: '三等奖', count: 5, department: '' }
  ],
  currentPrizeId: '1'
}

export const useLotteryStore = defineStore('lottery', () => {
  const config = ref(safeParse('lottery_config', defaultConfig))

  function saveConfig() {
    localStorage.setItem('lottery_config', JSON.stringify(config.value))
  }

  function updateConfig(updates) {
    Object.assign(config.value, updates)
    saveConfig()
  }

  function addPrizeTier(prize) {
    config.value.prizeTiers.push({
      id: Date.now().toString(),
      name: prize.name || '新奖项',
      count: prize.count || 1,
      department: prize.department || ''
    })
    saveConfig()
  }

  function updatePrizeTier(id, updates) {
    const prize = config.value.prizeTiers.find(p => p.id === id)
    if (prize) {
      Object.assign(prize, updates)
      saveConfig()
    }
  }

  function deletePrizeTier(id) {
    const index = config.value.prizeTiers.findIndex(p => p.id === id)
    if (index > -1) {
      config.value.prizeTiers.splice(index, 1)
      if (config.value.currentPrizeId === id && config.value.prizeTiers.length > 0) {
        config.value.currentPrizeId = config.value.prizeTiers[0].id
      }
      saveConfig()
    }
  }

  const currentPrize = computed(() => {
    return config.value.prizeTiers.find(p => p.id === config.value.currentPrizeId) || null
  })

  function safeWeight(w) {
    const n = Number(w)
    return Number.isFinite(n) && n > 0 ? n : 1
  }

  function seededRandom(seed) {
    let s = seed
    return function() {
      s = (s * 9301 + 49297) % 233280
      return s / 233280
    }
  }

  function drawWinners(people, count, algorithm, seed, allowRepeat, departmentFilter = '') {
    const random = seededRandom(seed)
    let pool = [...people]

    if (departmentFilter) {
      pool = pool.filter(p => p.department === departmentFilter)
    }

    if (pool.length === 0) return []

    const winners = []
    const actualCount = Math.min(count, allowRepeat ? count : pool.length)

    for (let i = 0; i < actualCount; i++) {
      let winnerIndex = 0

      switch (algorithm) {
        case 'equal':
          winnerIndex = Math.floor(random() * pool.length)
          break
        case 'weighted_linear':
          const totalWeight = pool.reduce((sum, p) => sum + safeWeight(p.weight), 0)
          let rand = random() * totalWeight
          for (let j = 0; j < pool.length; j++) {
            rand -= safeWeight(pool[j].weight)
            if (rand <= 0) {
              winnerIndex = j
              break
            }
          }
          break
        case 'normalized':
          const maxWeight = Math.max(...pool.map(p => safeWeight(p.weight)))
          const normalizedWeights = pool.map(p => safeWeight(p.weight) / maxWeight)
          const totalNorm = normalizedWeights.reduce((a, b) => a + b, 0)
          let randNorm = random() * totalNorm
          for (let j = 0; j < normalizedWeights.length; j++) {
            randNorm -= normalizedWeights[j]
            if (randNorm <= 0) {
              winnerIndex = j
              break
            }
          }
          break
        case 'roulette':
        default:
          const total = pool.reduce((sum, p) => sum + safeWeight(p.weight), 0)
          let r = random() * total
          for (let j = 0; j < pool.length; j++) {
            r -= safeWeight(pool[j].weight)
            if (r <= 0) {
              winnerIndex = j
              break
            }
          }
          break
      }

      const winner = pool[winnerIndex]
      winners.push(winner)

      if (!allowRepeat) {
        pool.splice(winnerIndex, 1)
      }
    }

    return winners
  }

  function calculateProbabilities(people, algorithm, departmentFilter = '') {
    let pool = [...people]

    if (departmentFilter) {
      pool = pool.filter(p => p.department === departmentFilter)
    }

    if (pool.length === 0) return []

    const probabilities = []

    switch (algorithm) {
      case 'equal':
        const equalProb = (1 / pool.length * 100).toFixed(2)
        pool.forEach(p => {
          probabilities.push({ ...p, probability: parseFloat(equalProb) })
        })
        break
      case 'weighted_linear':
      case 'roulette':
        const totalWeight = pool.reduce((sum, p) => sum + safeWeight(p.weight), 0)
        pool.forEach(p => {
          const prob = (safeWeight(p.weight) / totalWeight * 100).toFixed(2)
          probabilities.push({ ...p, probability: parseFloat(prob) })
        })
        break
      case 'normalized':
        const maxWeight = Math.max(...pool.map(p => safeWeight(p.weight)))
        const normalizedWeights = pool.map(p => safeWeight(p.weight) / maxWeight)
        const totalNorm = normalizedWeights.reduce((a, b) => a + b, 0)
        pool.forEach((p, i) => {
          const prob = (normalizedWeights[i] / totalNorm * 100).toFixed(2)
          probabilities.push({ ...p, probability: parseFloat(prob) })
        })
        break
    }

    return probabilities.sort((a, b) => b.probability - a.probability)
  }

  function simulateDraws(people, count, algorithm, simulations, allowRepeat, departmentFilter = '') {
    const results = {}
    people.forEach(p => {
      results[p.id] = 0
    })

    for (let i = 0; i < simulations; i++) {
      const seed = Date.now() + i
      const winners = drawWinners(people, count, algorithm, seed, allowRepeat, departmentFilter)
      winners.forEach(w => {
        if (results[w.id] !== undefined) {
          results[w.id]++
        }
      })
    }

    return people.map(p => ({
      ...p,
      winCount: results[p.id] || 0,
      winRate: ((results[p.id] || 0) / simulations * 100).toFixed(2)
    })).sort((a, b) => b.winCount - a.winCount)
  }

  return {
    config,
    currentPrize,
    updateConfig,
    addPrizeTier,
    updatePrizeTier,
    deletePrizeTier,
    drawWinners,
    calculateProbabilities,
    simulateDraws,
    seededRandom
  }
})

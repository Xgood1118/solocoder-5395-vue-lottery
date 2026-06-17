<template>
  <div class="lottery-wheel">
    <div class="wheel-container" :class="{ spinning: isSpinning }">
      <div class="names-track" :style="trackStyle">
        <div
          v-for="(person, index) in displayNames"
          :key="person.id + '-' + index"
          class="name-item"
          :class="{ winner: isWinner(person), highlighted: isHighlighted(index) }"
        >
          <div class="name-text">{{ person.name }}</div>
          <div v-if="showDept" class="dept-text">{{ person.department }}</div>
          <div v-if="person.winCount > 0" class="win-badge">{{ person.winCount }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useSettingsStore } from '../stores/settings'

const props = defineProps({
  people: {
    type: Array,
    default: () => []
  },
  isSpinning: {
    type: Boolean,
    default: false
  },
  speed: {
    type: Number,
    default: 50
  },
  winners: {
    type: Array,
    default: () => []
  },
  highlightIndex: {
    type: Number,
    default: -1
  }
})

const settingsStore = useSettingsStore()
const showDept = computed(() => settingsStore.settings.showDepartment)

const currentOffset = ref(0)
let animationId = null
let lastTime = 0

const displayNames = computed(() => {
  if (props.people.length === 0) {
    return [{ id: 'empty', name: '暂无名单', department: '', weight: 1, winCount: 0 }]
  }
  return [...props.people, ...props.people, ...props.people]
})

const trackStyle = computed(() => {
  return {
    transform: `translateY(${currentOffset.value}px)`
  }
})

function isWinner(person) {
  return props.winners.some(w => w.id === person.id)
}

function isHighlighted(index) {
  return index === props.highlightIndex
}

function animate(timestamp) {
  if (!lastTime) lastTime = timestamp
  const delta = timestamp - lastTime

  if (delta > 16) {
    currentOffset.value -= props.speed * (delta / 1000) * 60
    const itemHeight = 80
    const totalHeight = props.people.length * itemHeight
    if (Math.abs(currentOffset.value) >= totalHeight) {
      currentOffset.value += totalHeight
    }
    lastTime = timestamp
  }

  if (props.isSpinning) {
    animationId = requestAnimationFrame(animate)
  }
}

watch(() => props.isSpinning, (spinning) => {
  if (spinning) {
    lastTime = 0
    animationId = requestAnimationFrame(animate)
  } else {
    if (animationId) {
      cancelAnimationFrame(animationId)
      animationId = null
    }
  }
})

onMounted(() => {
  if (props.isSpinning) {
    animationId = requestAnimationFrame(animate)
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<style scoped>
.lottery-wheel {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.wheel-container {
  height: 400px;
  overflow: hidden;
  background: linear-gradient(180deg,
    rgba(139, 0, 0, 0.3) 0%,
    rgba(255, 255, 255, 0.95) 20%,
    rgba(255, 255, 255, 0.95) 80%,
    rgba(139, 0, 0, 0.3) 100%
  );
  border: 4px solid #FFD700;
  border-radius: 16px;
  position: relative;
  box-shadow: 0 0 30px rgba(255, 215, 0, 0.3), inset 0 0 20px rgba(139, 0, 0, 0.1);
}

.wheel-container::before,
.wheel-container::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 60px;
  z-index: 10;
  pointer-events: none;
}

.wheel-container::before {
  top: 0;
  background: linear-gradient(180deg, rgba(255,255,255,0.9) 0%, transparent 100%);
}

.wheel-container::after {
  bottom: 0;
  background: linear-gradient(0deg, rgba(255,255,255,0.9) 0%, transparent 100%);
}

.names-track {
  transition: transform 0.05s linear;
}

.name-item {
  height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 10px;
  position: relative;
  transition: all 0.3s ease;
}

.name-item.winner {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  transform: scale(1.1);
  animation: winnerPulse 0.6s ease infinite;
}

.name-item.highlighted {
  background: rgba(220, 20, 60, 0.1);
  border-top: 2px solid #DC143C;
  border-bottom: 2px solid #DC143C;
}

.name-text {
  font-size: 28px;
  font-weight: 700;
  color: #8B0000;
}

.winner .name-text {
  color: #8B0000;
  font-size: 32px;
}

.dept-text {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.winner .dept-text {
  color: #B22222;
}

.win-badge {
  position: absolute;
  top: 10px;
  right: 20px;
  background: #DC143C;
  color: #FFD700;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

@keyframes winnerPulse {
  0%, 100% { transform: scale(1.1); }
  50% { transform: scale(1.15); }
}

@media (max-width: 900px) {
  .lottery-wheel {
    max-width: 100%;
  }

  .wheel-container {
    height: 300px;
  }

  .name-item {
    height: 60px;
  }

  .name-text {
    font-size: 22px;
  }

  .winner .name-text {
    font-size: 26px;
  }

  .win-badge {
    width: 20px;
    height: 20px;
    font-size: 10px;
    top: 8px;
    right: 12px;
  }
}
</style>

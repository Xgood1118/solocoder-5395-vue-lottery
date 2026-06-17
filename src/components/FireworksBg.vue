<template>
  <div class="fireworks-container" v-if="settingsStore.settings.fireworksEnabled">
    <div v-for="i in 30" :key="i" class="firework" :style="getFireworkStyle(i)">
      <div v-for="j in 8" :key="j" class="particle" :style="getParticleStyle(j)"></div>
    </div>
  </div>
</template>

<script setup>
import { useSettingsStore } from '../stores/settings'

const settingsStore = useSettingsStore()

function getFireworkStyle(i) {
  const left = Math.random() * 100
  const delay = Math.random() * 8
  const duration = 3 + Math.random() * 2
  return {
    left: `${left}%`,
    top: `${Math.random() * 60 + 10}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`
  }
}

function getParticleStyle(j) {
  const angle = (j / 8) * 360
  const color = ['#FFD700', '#FF6B6B', '#FF8C00', '#FF69B4', '#00CED1'][j % 5]
  return {
    transform: `rotate(${angle}deg)`,
    backgroundColor: color,
    boxShadow: `0 0 6px ${color}, 0 0 12px ${color}`
  }
}
</script>

<style scoped>
.fireworks-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  z-index: 1;
}

.firework {
  position: absolute;
  width: 4px;
  height: 4px;
  animation: explode 4s ease-out infinite;
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  top: 0;
  left: 0;
  transform-origin: center center;
}

.particle::before {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  animation: particleMove 2s ease-out infinite;
  background: inherit;
  box-shadow: inherit;
}

@keyframes explode {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  10% {
    opacity: 1;
    transform: scale(1);
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: scale(1.5);
  }
}

@keyframes particleMove {
  0% {
    transform: translateX(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translateX(60px) scale(0);
    opacity: 0;
  }
}
</style>

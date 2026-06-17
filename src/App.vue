<template>
  <div class="app-container">
    <FireworksBg />
    <nav class="nav-bar">
      <router-link to="/" class="nav-logo">
        🎊 年会抽签系统
      </router-link>
      <div class="nav-links">
        <router-link to="/">{{ $t('nav.home') }}</router-link>
        <router-link to="/manage">{{ $t('nav.manage') }}</router-link>
        <router-link to="/history">{{ $t('nav.history') }}</router-link>
        <router-link to="/settings">{{ $t('nav.settings') }}</router-link>
      </div>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import FireworksBg from './components/FireworksBg.vue'
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  position: relative;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 40px;
  background: linear-gradient(135deg, #8B0000 0%, #DC143C 50%, #B22222 100%);
  box-shadow: 0 4px 20px rgba(139, 0, 0, 0.4);
  position: relative;
  z-index: 100;
}

.nav-logo {
  font-size: 24px;
  font-weight: 900;
  color: #FFD700;
  text-decoration: none;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.nav-links {
  display: flex;
  gap: 24px;
}

.nav-links a {
  color: #FFE4B5;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  background: rgba(255, 215, 0, 0.2);
  color: #FFD700;
}

.main-content {
  padding: 30px 40px;
  position: relative;
  z-index: 10;
}

@media (max-width: 900px) {
  .nav-bar {
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px;
  }

  .nav-logo {
    font-size: 20px;
  }

  .nav-links {
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .nav-links a {
    padding: 6px 12px;
    font-size: 14px;
  }

  .main-content {
    padding: 16px 12px;
  }
}
</style>

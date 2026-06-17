<template>
  <div class="manage-page">
    <h2 class="page-title">{{ t('manage.title') }}</h2>
    <NameListManager />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import NameListManager from '../components/NameListManager.vue'

const { t } = useI18n()
</script>

<style scoped>
.manage-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  color: #FFD700;
  font-size: 28px;
  margin-bottom: 24px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}
</style>

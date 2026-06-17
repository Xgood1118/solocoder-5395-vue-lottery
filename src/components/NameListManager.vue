<template>
  <div class="name-list-manager">
    <div class="toolbar">
      <div class="group-selector">
        <label>{{ t('manage.groupName') }}：</label>
        <select v-model="selectedGroupId" @change="onGroupChange">
          <option v-for="g in nameListStore.groups" :key="g.id" :value="g.id">
            {{ g.name }}
          </option>
        </select>
        <button class="btn-secondary" @click="showNewGroup = true">{{ t('manage.newGroup') }}</button>
        <button class="btn-danger" @click="deleteCurrentGroup" :disabled="nameListStore.groups.length <= 1">
          {{ t('manage.deleteGroup') }}
        </button>
      </div>
      <div class="actions">
        <button class="btn-secondary" @click="triggerFileImport">{{ t('manage.importCsv') }}</button>
        <button class="btn-secondary" @click="exportCsv">{{ t('manage.exportCsv') }}</button>
        <button class="btn-secondary" @click="showPasteModal = true">{{ t('manage.pasteExcel') }}</button>
        <button class="btn-primary" @click="showAddModal = true">{{ t('common.add') }}</button>
      </div>
    </div>

    <div class="list-header">
      <span>{{ t('common.total') }} {{ nameListStore.people.length }} {{ t('common.people') }}</span>
      <input
        type="text"
        v-model="searchKeyword"
        :placeholder="t('common.search')"
        class="search-input"
      />
    </div>

    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>{{ t('manage.id') }}</th>
            <th>{{ t('manage.name') }}</th>
            <th>{{ t('manage.department') }}</th>
            <th>{{ t('manage.weight') }}</th>
            <th>{{ t('manage.winCount') }}</th>
            <th>{{ t('manage.excluded') }}</th>
            <th>{{ t('manage.action') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="person in filteredPeople" :key="person.id" :class="{ excluded: person.excluded }">
            <td>{{ person.id }}</td>
            <td>{{ person.name }}</td>
            <td>{{ person.department }}</td>
            <td>{{ person.weight }}</td>
            <td>
              <span v-if="person.winCount > 0" class="win-count-badge">{{ person.winCount }}</span>
              <span v-else>0</span>
            </td>
            <td>
              <button
                class="toggle-btn"
                :class="{ active: person.excluded }"
                @click="nameListStore.toggleExcluded(person.id)"
              >
                {{ person.excluded ? '是' : '否' }}
              </button>
            </td>
            <td class="action-col">
              <button class="btn-edit" @click="editPerson(person)">{{ t('common.edit') }}</button>
              <button class="btn-delete" @click="deletePerson(person.id)">{{ t('common.delete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="filteredPeople.length === 0" class="empty-state">
        {{ t('manage.emptyList') }}
      </div>
    </div>

    <input
      type="file"
      ref="fileInput"
      accept=".csv"
      style="display: none"
      @change="handleFileImport"
    />

    <div v-if="showAddModal || showEditModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-content">
        <h3>{{ showEditModal ? t('common.edit') : t('common.add') }}</h3>
        <div class="form-group">
          <label>{{ t('manage.id') }}</label>
          <input type="text" v-model="formData.id" />
        </div>
        <div class="form-group">
          <label>{{ t('manage.name') }}</label>
          <input type="text" v-model="formData.name" />
        </div>
        <div class="form-group">
          <label>{{ t('manage.department') }}</label>
          <input type="text" v-model="formData.department" />
        </div>
        <div class="form-group">
          <label>{{ t('manage.weight') }}</label>
          <input type="number" v-model.number="formData.weight" min="0.1" step="0.1" />
        </div>
        <div class="form-group">
          <label>{{ t('manage.excluded') }}</label>
          <input type="checkbox" v-model="formData.excluded" />
        </div>
        <div class="modal-actions">
          <button class="btn-primary" @click="savePerson">{{ t('common.save') }}</button>
          <button class="btn-danger" @click="closeModals">{{ t('common.cancel') }}</button>
        </div>
      </div>
    </div>

    <div v-if="showNewGroup" class="modal-overlay" @click.self="showNewGroup = false">
      <div class="modal-content">
        <h3>{{ t('manage.newGroup') }}</h3>
        <div class="form-group">
          <label>{{ t('manage.groupName') }}</label>
          <input type="text" v-model="newGroupName" />
        </div>
        <div class="modal-actions">
          <button class="btn-primary" @click="createGroup">{{ t('common.confirm') }}</button>
          <button class="btn-danger" @click="showNewGroup = false">{{ t('common.cancel') }}</button>
        </div>
      </div>
    </div>

    <div v-if="showPasteModal" class="modal-overlay" @click.self="showPasteModal = false">
      <div class="modal-content modal-large">
        <h3>{{ t('manage.pasteExcel') }}</h3>
        <p class="hint">从 Excel 复制粘贴，格式：工号、姓名、部门、权重（制表符分隔）</p>
        <textarea v-model="pasteData" class="paste-area" rows="10"></textarea>
        <div class="modal-actions">
          <button class="btn-primary" @click="importFromPaste">{{ t('common.import') }}</button>
          <button class="btn-danger" @click="showPasteModal = false">{{ t('common.cancel') }}</button>
        </div>
      </div>
    </div>

    <div v-if="showDuplicateWarning" class="modal-overlay">
      <div class="modal-content">
        <h3>{{ t('manage.duplicateId') }}</h3>
        <p>{{ t('manage.duplicateTip') }}</p>
        <div class="duplicate-list">
          <div v-for="id in duplicateIds" :key="id" class="duplicate-item">
            工号：{{ id }}
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-primary" @click="handleDuplicateKeepAll">{{ t('manage.keepAll') }}</button>
          <button class="btn-secondary" @click="handleDuplicateKeepFirst">{{ t('manage.keepFirst') }}</button>
          <button class="btn-danger" @click="cancelImport">{{ t('common.cancel') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNameListStore } from '../stores/nameList'
import Papa from 'papaparse'
import { useSettingsStore } from '../stores/settings'

const { t } = useI18n()
const nameListStore = useNameListStore()
const settingsStore = useSettingsStore()

const fileInput = ref(null)
const searchKeyword = ref('')
const showAddModal = ref(false)
const showEditModal = ref(false)
const showNewGroup = ref(false)
const showPasteModal = ref(false)
const showDuplicateWarning = ref(false)
const newGroupName = ref('')
const pasteData = ref('')
const duplicateIds = ref([])
const pendingImportData = ref(null)

const selectedGroupId = computed(() => nameListStore.currentGroupId)

const formData = ref({
  id: '',
  name: '',
  department: '',
  weight: 1,
  excluded: false
})

const editingId = ref(null)

const filteredPeople = computed(() => {
  if (!searchKeyword.value) return nameListStore.people
  const keyword = searchKeyword.value.toLowerCase()
  return nameListStore.people.filter(p =>
    p.name.toLowerCase().includes(keyword) ||
    p.id.toLowerCase().includes(keyword) ||
    p.department.toLowerCase().includes(keyword)
  )
})

function onGroupChange() {
  nameListStore.setCurrentGroup(selectedGroupId.value)
}

function createGroup() {
  if (newGroupName.value.trim()) {
    nameListStore.addGroup(newGroupName.value.trim())
    showNewGroup.value = false
    newGroupName.value = ''
  }
}

function deleteCurrentGroup() {
  if (nameListStore.groups.length <= 1) return
  if (confirm('确定删除该名单组吗？')) {
    nameListStore.deleteGroup(nameListStore.currentGroupId)
  }
}

function triggerFileImport() {
  fileInput.value.click()
}

function handleFileImport(event) {
  const file = event.target.files[0]
  if (!file) return

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      const people = results.data.map(row => ({
        id: row['工号'] || row['id'] || row['Id'] || '',
        name: row['姓名'] || row['name'] || row['Name'] || '',
        department: row['部门'] || row['department'] || row['Department'] || '',
        weight: parseFloat(row['权重'] || row['weight'] || row['Weight']) || settingsStore.settings.defaultWeight
      })).filter(p => p.name && p.name.trim())

      checkAndImport(people)
    }
  })
  event.target.value = ''
}

function importFromPaste() {
  const lines = pasteData.value.trim().split('\n')
  const people = []

  lines.forEach(line => {
    const parts = line.split(/[\t,]/).map(p => p.trim())
    if (parts.length >= 2 && parts[1]) {
      people.push({
        id: parts[0] || '',
        name: parts[1] || '',
        department: parts[2] || '',
        weight: parseFloat(parts[3]) || settingsStore.settings.defaultWeight
      })
    }
  })

  if (people.length === 0) {
    alert(t('manage.importError'))
    return
  }

  checkAndImport(people)
  showPasteModal.value = false
  pasteData.value = ''
}

function checkAndImport(people) {
  const idMap = new Map()
  const duplicates = []

  people.forEach(p => {
    if (p.id && idMap.has(p.id)) {
      if (!duplicates.includes(p.id)) {
        duplicates.push(p.id)
      }
    } else if (p.id) {
      idMap.set(p.id, true)
    }
  })

  if (duplicates.length > 0) {
    duplicateIds.value = duplicates
    pendingImportData.value = people
    showDuplicateWarning.value = true
  } else {
    nameListStore.bulkImport(people)
    alert(t('manage.importSuccess'))
  }
}

function handleDuplicateKeepAll() {
  if (pendingImportData.value) {
    nameListStore.bulkImport(pendingImportData.value)
  }
  showDuplicateWarning.value = false
  pendingImportData.value = null
}

function handleDuplicateKeepFirst() {
  if (pendingImportData.value) {
    const seen = new Set()
    const unique = pendingImportData.value.filter(p => {
      if (!p.id || !seen.has(p.id)) {
        seen.add(p.id)
        return true
      }
      return false
    })
    nameListStore.bulkImport(unique)
  }
  showDuplicateWarning.value = false
  pendingImportData.value = null
}

function cancelImport() {
  showDuplicateWarning.value = false
  pendingImportData.value = null
}

function exportCsv() {
  const data = nameListStore.people.map(p => ({
    工号: p.id,
    姓名: p.name,
    部门: p.department,
    权重: p.weight
  }))

  const csv = Papa.unparse(data, { header: true })
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${nameListStore.currentGroup?.name || '名单'}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

function editPerson(person) {
  editingId.value = person.id
  formData.value = { ...person }
  showEditModal.value = true
}

function savePerson() {
  if (!formData.value.name.trim()) {
    alert('请输入姓名')
    return
  }

  if (showEditModal.value && editingId.value) {
    nameListStore.updatePerson(editingId.value, formData.value)
  } else {
    nameListStore.addPerson(formData.value)
  }

  closeModals()
}

function deletePerson(id) {
  if (confirm('确定删除该人员吗？')) {
    nameListStore.deletePerson(id)
  }
}

function closeModals() {
  showAddModal.value = false
  showEditModal.value = false
  editingId.value = null
  formData.value = {
    id: '',
    name: '',
    department: '',
    weight: 1,
    excluded: false
  }
}
</script>

<style scoped>
.name-list-manager {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(139, 0, 0, 0.2);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.group-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.group-selector select {
  padding: 8px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  font-weight: 500;
  color: #555;
}

.search-input {
  padding: 8px 14px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  width: 200px;
}

.table-container {
  max-height: 500px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background: linear-gradient(135deg, #8B0000 0%, #DC143C 100%);
  color: #FFD700;
  position: sticky;
  top: 0;
  z-index: 10;
}

.data-table tr:hover {
  background: #fff5f5;
}

.data-table tr.excluded {
  opacity: 0.5;
  background: #f5f5f5;
}

.win-count-badge {
  background: #DC143C;
  color: #FFD700;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: bold;
}

.toggle-btn {
  padding: 4px 12px;
  border-radius: 6px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}

.toggle-btn.active {
  background: #f44336;
  color: white;
  border-color: #f44336;
}

.action-col {
  display: flex;
  gap: 8px;
}

.btn-edit {
  padding: 4px 12px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.btn-delete {
  padding: 4px 12px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.empty-state {
  padding: 40px;
  text-align: center;
  color: #999;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.modal-large {
  max-width: 700px !important;
}

.hint {
  color: #666;
  font-size: 13px;
  margin-bottom: 12px;
}

.paste-area {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-family: monospace;
  font-size: 13px;
  resize: vertical;
}

.duplicate-list {
  max-height: 200px;
  overflow-y: auto;
  margin: 16px 0;
  padding: 12px;
  background: #fff5f5;
  border-radius: 8px;
}

.duplicate-item {
  padding: 6px 0;
  color: #DC143C;
}

@media (max-width: 900px) {
  .name-list-manager {
    padding: 16px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .group-selector {
    flex-wrap: wrap;
  }

  .group-selector select {
    flex: 1;
    min-width: 100px;
  }

  .actions {
    justify-content: flex-start;
  }

  .actions .btn-secondary,
  .actions .btn-primary {
    padding: 8px 14px;
    font-size: 13px;
  }

  .list-header {
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
  }

  .search-input {
    width: 100%;
  }

  .table-container {
    max-height: none;
    overflow-x: auto;
  }

  .data-table th,
  .data-table td {
    padding: 8px 6px;
    font-size: 13px;
    white-space: nowrap;
  }

  .btn-edit,
  .btn-delete {
    padding: 4px 8px;
    font-size: 12px;
  }

  .toggle-btn {
    padding: 3px 8px;
    font-size: 12px;
  }
}
</style>

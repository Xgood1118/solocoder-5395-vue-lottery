import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { safeParse } from '../utils/storage'

export const useNameListStore = defineStore('nameList', () => {
  const groups = ref(safeParse('lottery_groups', []))
  const currentGroupId = ref(localStorage.getItem('lottery_current_group') || '')

  if (groups.value.length === 0) {
    const defaultGroup = {
      id: Date.now().toString(),
      name: '默认名单',
      people: [],
      createdAt: Date.now()
    }
    groups.value.push(defaultGroup)
    currentGroupId.value = defaultGroup.id
    saveToStorage()
  }

  if (!currentGroupId.value && groups.value.length > 0) {
    currentGroupId.value = groups.value[0].id
  }

  const currentGroup = computed(() => {
    return groups.value.find(g => g.id === currentGroupId.value) || null
  })

  const people = computed(() => {
    return currentGroup.value ? currentGroup.value.people : []
  })

  const activePeople = computed(() => {
    return people.value.filter(p => !p.excluded)
  })

  function saveToStorage() {
    localStorage.setItem('lottery_groups', JSON.stringify(groups.value))
    localStorage.setItem('lottery_current_group', currentGroupId.value)
  }

  function addGroup(name) {
    const newGroup = {
      id: Date.now().toString(),
      name: name || '新名单组',
      people: [],
      createdAt: Date.now()
    }
    groups.value.push(newGroup)
    currentGroupId.value = newGroup.id
    saveToStorage()
    return newGroup
  }

  function deleteGroup(id) {
    const index = groups.value.findIndex(g => g.id === id)
    if (index > -1) {
      groups.value.splice(index, 1)
      if (currentGroupId.value === id && groups.value.length > 0) {
        currentGroupId.value = groups.value[0].id
      }
      saveToStorage()
    }
  }

  function setCurrentGroup(id) {
    if (groups.value.find(g => g.id === id)) {
      currentGroupId.value = id
      saveToStorage()
    }
  }

  function addPerson(person) {
    if (!currentGroup.value) return
    const newPerson = {
      id: person.id || Date.now().toString(),
      name: person.name,
      department: person.department || '',
      weight: typeof person.weight === 'number' && person.weight > 0 ? person.weight : 1,
      excluded: person.excluded || false,
      winCount: person.winCount || 0
    }
    currentGroup.value.people.push(newPerson)
    saveToStorage()
    return newPerson
  }

  function updatePerson(id, updates) {
    if (!currentGroup.value) return
    const person = currentGroup.value.people.find(p => p.id === id)
    if (person) {
      Object.assign(person, updates)
      saveToStorage()
    }
  }

  function deletePerson(id) {
    if (!currentGroup.value) return
    const index = currentGroup.value.people.findIndex(p => p.id === id)
    if (index > -1) {
      currentGroup.value.people.splice(index, 1)
      saveToStorage()
    }
  }

  function toggleExcluded(id) {
    if (!currentGroup.value) return
    const person = currentGroup.value.people.find(p => p.id === id)
    if (person) {
      person.excluded = !person.excluded
      saveToStorage()
    }
  }

  function bulkImport(peopleList) {
    if (!currentGroup.value) return
    currentGroup.value.people = peopleList.map(p => ({
      id: p.id || Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: p.name,
      department: p.department || '',
      weight: (() => { const n = parseFloat(p.weight); return Number.isFinite(n) && n > 0 ? n : 1; })(),
      excluded: p.excluded || false,
      winCount: p.winCount || 0
    }))
    saveToStorage()
  }

  function findDuplicateIds() {
    if (!currentGroup.value) return []
    const idMap = new Map()
    const duplicates = []
    currentGroup.value.people.forEach(p => {
      if (idMap.has(p.id)) {
        if (!duplicates.includes(p.id)) {
          duplicates.push(p.id)
        }
      } else {
        idMap.set(p.id, true)
      }
    })
    return duplicates
  }

  function resetWinCounts() {
    if (!currentGroup.value) return
    currentGroup.value.people.forEach(p => {
      p.winCount = 0
    })
    saveToStorage()
  }

  function incrementWinCount(personId) {
    if (!currentGroup.value) return
    const person = currentGroup.value.people.find(p => p.id === personId)
    if (person) {
      person.winCount++
      saveToStorage()
    }
  }

  return {
    groups,
    currentGroupId,
    currentGroup,
    people,
    activePeople,
    addGroup,
    deleteGroup,
    setCurrentGroup,
    addPerson,
    updatePerson,
    deletePerson,
    toggleExcluded,
    bulkImport,
    findDuplicateIds,
    resetWinCounts,
    incrementWinCount
  }
})

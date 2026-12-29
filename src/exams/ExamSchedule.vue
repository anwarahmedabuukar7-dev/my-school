<script setup>
import { computed, ref } from 'vue'
import { db, CLASSES, nextId, today } from '../shared/store'
import FormModal from '../shared/FormModal.vue'

const adding = ref(false)
const list = computed(() => [...db.exams].sort((a, b) => a.date.localeCompare(b.date)))
const fields = [
  { key: 'name', label: 'Exam name' },
  { key: 'className', label: 'Class', options: CLASSES },
  { key: 'date', label: 'Date', type: 'date' },
]
function save(d) { db.exams.push({ ...d, id: nextId(db.exams) }); adding.value = false }
function remove(id) { if (confirm('Delete this exam?')) db.exams = db.exams.filter((e) => e.id !== id) }
</script>

<template>
  <div class="card">
    <div class="mb-3 flex items-center justify-between">
      <h3 class="font-medium">Exam schedule</h3>
      <button class="btn" @click="adding = true">+ Add exam</button>
    </div>
    <ul class="divide-y divide-neutral-100 text-sm">
      <li v-for="e in list" :key="e.id" class="flex items-center justify-between gap-3 py-2">
        <div>{{ e.name }}<div class="text-xs text-neutral-500">{{ e.className }} · {{ e.date }}</div></div>
        <button class="link text-red-600!" @click="remove(e.id)">Delete</button>
      </li>
    </ul>
    <FormModal v-if="adding" title="Add exam" :fields="fields" :initial="{ name: '', className: CLASSES[0], date: today() }" @close="adding = false" @save="save" />
  </div>
</template>
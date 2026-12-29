<script setup>
import { computed, ref, watch } from 'vue'
import { db, ui, CLASSES, nextId, removeStudent } from '../shared/store'
import { usePaged } from '../shared/usePaged'
import FormModal from '../shared/FormModal.vue'
import Pager from '../shared/Pager.vue'

const cls = ref('')
const editing = ref(null)
const list = computed(() => {
  const q = ui.search.toLowerCase()
  return db.students
    .filter((s) => (!cls.value || s.className === cls.value) && (s.name.toLowerCase().includes(q) || s.phone.includes(q)))
    .slice().reverse()
})
const { page, pages, rows } = usePaged(list)
watch([cls, () => ui.search], () => { page.value = 1 })

const fields = [
  { key: 'name', label: 'Full name' },
  { key: 'className', label: 'Class', options: CLASSES },
  { key: 'gender', label: 'Gender', options: ['Female', 'Male'] },
  { key: 'phone', label: 'Parent phone', type: 'tel' },
]
function add() { editing.value = { name: '', className: CLASSES[0], gender: 'Female', phone: '' } }
function save(data) {
  if (data.id) Object.assign(db.students.find((s) => s.id === data.id), data)
  else db.students.push({ ...data, id: nextId(db.students) })
  editing.value = null
}
function remove(s) { if (confirm(`Delete ${s.name}? Results and payments will also be deleted.`)) removeStudent(s.id) }
</script>

<template>
  <div class="card">
    <div class="mb-4 flex flex-wrap gap-2">
      <input v-model="ui.search" class="input sm:max-w-xs" placeholder="Search name or phone…" />
      <select v-model="cls" class="input w-auto!">
        <option value="">All classes</option>
        <option v-for="c in CLASSES" :key="c">{{ c }}</option>
      </select>
      <button class="btn btn-gold sm:ml-auto" @click="add">+ Enroll student</button>
    </div>
    <div class="overflow-x-auto">
      <table class="tbl">
        <thead><tr><th>ID</th><th>Name</th><th>Class</th><th>Gender</th><th>Parent phone</th><th></th></tr></thead>
        <tbody>
          <tr v-for="s in rows" :key="s.id">
            <td>{{ s.id }}</td><td>{{ s.name }}</td><td>{{ s.className }}</td><td>{{ s.gender }}</td><td>{{ s.phone }}</td>
            <td class="space-x-3 text-right">
              <button class="link" @click="editing = { ...s }">Edit</button>
              <button class="link text-red-600!" @click="remove(s)">Delete</button>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="6" class="text-center text-neutral-400">No students found</td></tr>
        </tbody>
      </table>
    </div>
    <Pager v-model="page" :pages="pages" :total="list.length" />
    <FormModal v-if="editing" :title="editing.id ? 'Edit student' : 'Enroll student'" :fields="fields" :initial="editing" @close="editing = null" @save="save" />
  </div>
</template>
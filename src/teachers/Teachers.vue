<script setup>
import { computed, ref, watch } from 'vue'
import { db, nextId, SUBJECTS } from '../shared/store'
import { usePaged } from '../shared/usePaged'
import FormModal from '../shared/FormModal.vue'
import Pager from '../shared/Pager.vue'

const q = ref('')
const editing = ref(null)
const list = computed(() => db.teachers.filter((t) => t.name.toLowerCase().includes(q.value.toLowerCase())).reverse())
const { page, pages, rows } = usePaged(list)
watch(q, () => { page.value = 1 })

const fields = [
  { key: 'name', label: 'Full name' },
  { key: 'type', label: 'Staff type', options: ['Teaching', 'Non-Teaching', 'Support'] },
  { key: 'subject', label: 'Subject', options: [{ value: '-', label: 'None' }, ...SUBJECTS] },
  { key: 'phone', label: 'Phone', type: 'tel' },
]
function save(d) {
  if (d.id) Object.assign(db.teachers.find((t) => t.id === d.id), d)
  else db.teachers.push({ ...d, id: nextId(db.teachers) })
  editing.value = null
}
function remove(t) { if (confirm(`Delete ${t.name}?`)) db.teachers = db.teachers.filter((x) => x.id !== t.id) }
</script>

<template>
  <div class="card">
    <div class="mb-4 flex flex-wrap gap-2">
      <input v-model="q" class="input sm:max-w-xs" placeholder="Search staff…" />
      <button class="btn btn-gold sm:ml-auto" @click="editing = { name: '', type: 'Teaching', subject: SUBJECTS[0], phone: '' }">+ Add staff</button>
    </div>
    <div class="overflow-x-auto">
      <table class="tbl">
        <thead><tr><th>Name</th><th>Type</th><th>Subject</th><th>Phone</th><th></th></tr></thead>
        <tbody>
          <tr v-for="t in rows" :key="t.id">
            <td>{{ t.name }}</td><td>{{ t.type }}</td><td>{{ t.subject && t.subject !== '-' ? t.subject : '—' }}</td><td>{{ t.phone }}</td>
            <td class="space-x-3 text-right">
              <button class="link" @click="editing = { ...t, subject: t.subject || '-' }">Edit</button>
              <button class="link text-red-600!" @click="remove(t)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <Pager v-model="page" :pages="pages" :total="list.length" />
    <FormModal v-if="editing" :title="editing.id ? 'Edit staff' : 'Add staff'" :fields="fields" :initial="editing" @close="editing = null" @save="save" />
  </div>
</template>
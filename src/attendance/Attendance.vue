<script setup>
import { computed, ref } from 'vue'
import { db, CLASSES, today, tally } from '../shared/store'

const cls = ref(CLASSES[0])
const date = ref(today())
const students = computed(() => db.students.filter((s) => s.className === cls.value))
const summary = computed(() => tally(students.value, [date.value]))
const styles = { present: 'bg-green-500 text-white', late: 'bg-amber-400 text-white', absent: 'bg-red-500 text-white' }

function mark(id, status) {
  if (!date.value) return
  db.attendance[date.value] ??= {}
  db.attendance[date.value][id] = status
}
function allPresent() { students.value.forEach((s) => mark(s.id, 'present')) }
</script>

<template>
  <div class="card">
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <select v-model="cls" class="input w-auto!"><option v-for="c in CLASSES" :key="c">{{ c }}</option></select>
      <input v-model="date" type="date" class="input w-auto!" :max="today()" />
      <button class="btn btn-gold sm:ml-auto" @click="allPresent">Mark all present</button>
    </div>
    <p class="mb-3 text-sm text-neutral-500">
      Present {{ summary.present }} · Late {{ summary.late }} · Absent {{ summary.absent }} · Not marked {{ students.length - summary.total }}
    </p>
    <ul class="divide-y divide-neutral-100">
      <li v-for="s in students" :key="s.id" class="flex flex-wrap items-center justify-between gap-2 py-2">
        <span class="text-sm">{{ s.name }} <span class="text-neutral-400">#{{ s.id }}</span></span>
        <div class="flex gap-1">
          <button v-for="st in ['present', 'late', 'absent']" :key="st" class="cursor-pointer rounded-md px-3 py-1 text-xs capitalize"
            :class="db.attendance[date]?.[s.id] === st ? styles[st] : 'bg-neutral-100 text-neutral-500'" @click="mark(s.id, st)">{{ st }}</button>
        </div>
      </li>
    </ul>
  </div>
</template>
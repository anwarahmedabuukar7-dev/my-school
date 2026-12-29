<script setup>
import { computed, ref } from 'vue'
import { db, CLASSES, SUBJECTS, grade, nextId } from '../shared/store'
import ExamSchedule from './ExamSchedule.vue'

const TERMS = ['First Term', 'Second Term', 'Third Term']
const cls = ref(CLASSES[0])
const subject = ref(SUBJECTS[0])
const term = ref(TERMS[0])
const students = computed(() => db.students.filter((s) => s.className === cls.value))
const scores = computed(() => new Map(db.results.filter((r) => r.subject === subject.value && r.term === term.value).map((r) => [r.studentId, r])))
const average = computed(() => {
  const v = students.value.map((s) => scores.value.get(s.id)?.score).filter((x) => x != null)
  return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '—'
})

function setScore(id, event) {
  const raw = event.target.value
  const old = scores.value.get(id)
  if (raw === '') { if (old) db.results = db.results.filter((r) => r.id !== old.id); return }
  const score = Math.min(100, Math.max(0, Number(raw)))
  event.target.value = score
  if (old) db.results.find((r) => r.id === old.id).score = score
  else db.results.push({ id: nextId(db.results), studentId: id, subject: subject.value, term: term.value, score })
}
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-3">
    <div class="card xl:col-span-2">
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <select v-model="cls" class="input w-auto!"><option v-for="c in CLASSES" :key="c">{{ c }}</option></select>
        <select v-model="subject" class="input w-auto!"><option v-for="c in SUBJECTS" :key="c">{{ c }}</option></select>
        <select v-model="term" class="input w-auto!"><option v-for="c in TERMS" :key="c">{{ c }}</option></select>
        <span class="text-sm text-neutral-500 sm:ml-auto">Class average: {{ average }}</span>
      </div>
      <div class="max-h-[65vh] overflow-auto">
        <table class="tbl">
          <thead><tr><th>Student</th><th>Score (0–100)</th><th>Grade</th></tr></thead>
          <tbody>
            <tr v-for="s in students" :key="`${s.id}-${subject}-${term}`">
              <td>{{ s.name }} <span class="text-neutral-400">#{{ s.id }}</span></td>
              <td><input type="number" min="0" max="100" class="input w-24!" :value="scores.get(s.id)?.score ?? ''" @change="setScore(s.id, $event)" /></td>
              <td class="font-medium">{{ scores.has(s.id) ? grade(scores.get(s.id).score) : '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <ExamSchedule class="self-start" />
  </div>
</template>
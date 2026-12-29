<script setup>
import { computed, ref } from 'vue'
import { db, ui, go, CLASSES, money, tally, weekDays, today, feeRows, downloadCsv } from '../shared/store'
import Icon from '../shared/Icon.vue'
import Donut from '../shared/Donut.vue'

const week = ref(0)
const days = computed(() => weekDays(week.value))
const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const byClass = computed(() => CLASSES.map((name) => {
  const students = db.students.filter((s) => s.className === name)
  const cells = days.value.map((d) => {
    const t = tally(students, [d])
    if (!t.total) return 'bg-neutral-100'
    if (t.absent / t.total > 0.05) return 'bg-[#e8948a]'
    if (t.late / t.total > 0.07) return 'bg-[#e9c97b]'
    return 'bg-[#a3d0a3]'
  })
  const latest = [...days.value].reverse().find((d) => tally(students, [d]).total)
  return { name, cells, last: latest ? tally(students, [latest]) : null, all: tally(students, days.value) }
}))

const overall = computed(() => tally(db.students, days.value).rate)
const fees = computed(feeRows)
const collected = computed(() => fees.value.reduce((a, x) => a + x.paid, 0))
const balance = computed(() => fees.value.reduce((a, x) => a + x.balance, 0))
const expected = computed(() => fees.value.reduce((a, x) => a + x.due, 0))
const feePct = computed(() => (expected.value ? Math.round(((expected.value - balance.value) / expected.value) * 100) : 0))
const feeGroups = computed(() => [['paid', 'Fully paid', 'text-green-600'], ['partial', 'Partly paid', 'text-amber-600'], ['unpaid', 'Not paid', 'text-red-600']]
  .map(([key, label, tone]) => ({ key, label, tone, count: fees.value.filter((x) => x.status === key).length })))
function openFees(status) { ui.search = ''; ui.feeStatus = status; go('fees') }
function report() {
  downloadCsv('fee-report.csv', [['ID', 'Name', 'Class', 'Parent phone', 'Required', 'Paid', 'Balance', 'Status'],
    ...fees.value.map((s) => [s.id, s.name, s.className, s.phone, s.due, s.paid, s.balance, s.status])])
}
const short = (n) => (n >= 1e6 ? money(0).slice(0, 1) + (n / 1e6).toFixed(1) + 'M' : money(n))
const newStudents = computed(() => db.students.filter((x) => x.enrolledAt).length)
const incomplete = computed(() => db.teachers.filter((t) => !t.phone).length)
const atRisk = computed(() => db.students.filter((s) => {
  const t = tally([s], days.value)
  return t.total && t.rate < 75
}).length)

const stats = computed(() => [
  { label: 'Total Students', value: db.students.length.toLocaleString(), note: `↑ ${newStudents.value} new this term`, icon: 'students', tone: 'bg-amber-50 text-amber-700', page: 'students' },
  { label: 'Attendance Rate', value: overall.value == null ? '—' : overall.value.toFixed(1) + '%', note: 'Selected week', icon: 'attendance', tone: 'bg-green-50 text-green-700', page: 'attendance' },
  { label: 'Fee Collection', value: feePct.value + '%', note: `${short(collected.value)} of ${short(expected.value)}`, icon: 'fees', tone: 'bg-amber-50 text-amber-700', page: 'fees', bar: feePct.value },
  { label: 'Total Staff', value: db.teachers.length, note: `${db.teachers.filter((t) => t.type === 'Teaching').length} teaching`, icon: 'teachers', tone: 'bg-blue-50 text-blue-700', page: 'teachers' },
  { label: 'Active Classes', value: CLASSES.length, note: 'Across all levels', icon: 'classes', tone: 'bg-purple-50 text-purple-700', page: 'attendance' },
])

const upcoming = computed(() => [...db.events, ...db.exams].filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
  .map((e) => ({ ...e, month: new Date(e.date + 'T00:00').toLocaleString('en', { month: 'short' }).toUpperCase(), day: e.date.slice(8) })))
const nextExam = computed(() => db.exams.filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0])
const daysTo = (d) => Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 86400000)

const insights = computed(() => [
  { title: `${atRisk.value} students are at risk`, text: 'Attendance below 75% this week', page: 'attendance', icon: 'attendance' },
  { title: `${feeGroups.value[1].count + feeGroups.value[2].count} students still owe fees`, text: `${money(balance.value)} outstanding`, page: 'fees', icon: 'fees' },
  { title: `${incomplete.value} teachers have incomplete records`, text: 'Phone number is missing', page: 'teachers', icon: 'teachers' },
  { title: nextExam.value ? `Exams start in ${daysTo(nextExam.value.date)} days` : 'No upcoming exams', text: nextExam.value?.name || 'Add one in Examinations', page: 'exams', icon: 'exams' },
])

const bands = computed(() => {
  const def = [['Excellent', 80, '#86c58b'], ['Good', 70, '#6aa86f'], ['Average', 55, '#e8c468'], ['Below Average', 40, '#e07a5f'], ['Poor', 0, '#c94b3f']]
  const counts = def.map(() => 0)
  db.results.forEach((r) => counts[def.findIndex((b) => r.score >= b[1])]++)
  const total = db.results.length || 1
  return def.map(([name, , color], i) => ({ name, color, value: counts[i], pct: Math.round((counts[i] / total) * 100) }))
})
const average = computed(() => db.results.length ? Math.round(db.results.reduce((a, r) => a + r.score, 0) / db.results.length) : 0)

const staff = computed(() => [['Teaching', '#3f5fa8'], ['Non-Teaching', '#86c58b'], ['Support', '#a684c4']]
  .map(([name, color]) => ({ name, color, value: db.teachers.filter((t) => t.type === name).length })))

const weeks = computed(() => {
  const month = today().slice(0, 7)
  const v = [0, 0, 0, 0]
  db.payments.filter((p) => p.date.startsWith(month)).forEach((p) => { v[Math.min(3, Math.floor((+p.date.slice(8) - 1) / 7))] += p.amount })
  const max = Math.max(Math.ceil(Math.max(...v) / 5e6) * 5e6, 5e6)
  return { max, bars: v.map((amount, i) => ({ label: `Week ${i + 1}`, amount, h: (amount / max) * 100 })) }
})
</script>

<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <button v-for="s in stats" :key="s.label" class="card flex cursor-pointer gap-3 p-4! text-left hover:border-gold/50" @click="go(s.page)">
        <span class="grid size-11 shrink-0 place-items-center rounded-lg" :class="s.tone"><Icon :name="s.icon" /></span>
        <div class="min-w-0 flex-1">
          <div class="text-sm text-neutral-500">{{ s.label }}</div>
          <div class="my-1 text-3xl font-medium">{{ s.value }}</div>
          <div class="text-xs text-neutral-500">{{ s.note }}</div>
          <div v-if="s.bar != null" class="mt-2 h-1 rounded bg-neutral-100"><div class="h-1 rounded bg-gold" :style="{ width: s.bar + '%' }" /></div>
        </div>
      </button>
    </div>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
      <div class="card min-w-0">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-medium">Attendance Overview</h3>
          <div class="flex gap-2">
            <select v-model.number="week" class="input w-auto!"><option :value="0">This Week</option><option :value="-1">Last Week</option></select>
            <button class="btn" @click="go('attendance')">Mark attendance</button>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="tbl text-center [&_td]:px-1.5! [&_th]:px-1.5!">
            <thead><tr><th class="text-left">Class / Day</th><th v-for="d in dayNames" :key="d">{{ d }}</th><th>Present</th><th class="text-amber-600!">Late</th><th class="text-red-600!">Absent</th><th>Rate</th></tr></thead>
            <tbody>
              <tr v-for="c in byClass" :key="c.name">
                <td class="text-left">{{ c.name }}</td>
                <td v-for="(color, i) in c.cells" :key="i"><div class="mx-auto h-5 w-8 rounded 2xl:w-10" :class="color" /></td>
                <td>{{ c.last?.present ?? '—' }}</td><td class="text-amber-600">{{ c.last?.late ?? '—' }}</td><td class="text-red-600">{{ c.last?.absent ?? '—' }}</td>
                <td>{{ c.all.rate == null ? '—' : Math.round(c.all.rate) + '%' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="mt-3 flex flex-wrap gap-4 text-xs text-neutral-500">
          <span v-for="[n, c] in [['Present', 'bg-[#a3d0a3]'], ['Late', 'bg-[#e9c97b]'], ['Absent', 'bg-[#e8948a]'], ['No Data', 'bg-neutral-200']]" :key="n" class="flex items-center gap-1.5"><i class="size-2.5 rounded-sm" :class="c" />{{ n }}</span>
        </div>
      </div>

      <div class="card">
        <h3 class="flex items-center gap-2 font-medium"><Icon name="spark" class="text-gold" />Soma AI Assistant <span class="ml-auto rounded-full bg-purple-50 px-2 py-0.5 text-[10px] text-purple-700">BETA</span></h3>
        <p class="my-3 text-sm text-neutral-500">Here are key insights for today</p>
        <div class="divide-y divide-neutral-100 rounded-lg border border-neutral-200">
          <button v-for="x in insights" :key="x.title" class="flex w-full cursor-pointer items-center gap-3 p-3 text-left hover:bg-neutral-50" @click="go(x.page)">
            <Icon :name="x.icon" class="text-gold-dark" />
            <span class="flex-1 text-sm">{{ x.title }}<span class="block text-xs text-neutral-500">{{ x.text }}</span></span>
            <span class="text-neutral-400">›</span>
          </button>
        </div>
        <button class="btn btn-gold mt-4 w-full" @click="report"><Icon name="spark" />Generate Report →</button>
      </div>
    </div>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div class="card flex flex-col">
        <h3 class="mb-3 font-medium">Fee Collection Summary</h3>
        <div class="flex items-start justify-between gap-2">
          <div><div class="text-2xl">{{ money(collected) }}</div><div class="text-xs text-neutral-500">of {{ money(expected) }} collected</div></div>
          <Donut class="size-16! [&_b]:text-xs!" :segments="[{ value: feePct, color: '#c59d4f' }, { value: 100 - feePct, color: '#eee' }]" :label="feePct + '%'" />
        </div>
        <div class="my-4 flex gap-2 text-[10px] text-neutral-500">
          <div class="flex h-28 flex-col justify-between"><span>{{ short(weeks.max) }}</span><span>{{ short(weeks.max / 2) }}</span><span>0</span></div>
          <div v-for="w in weeks.bars" :key="w.label" class="flex-1 text-center" :title="money(w.amount)">
            <div class="flex h-28 items-end justify-center border-b border-neutral-200"><div class="w-3 rounded-t bg-gold" :style="{ height: w.h + '%' }" /></div>
            {{ w.label }}
          </div>
        </div>
        <div class="mb-3 divide-y divide-neutral-100 text-sm">
          <button v-for="g in feeGroups" :key="g.key" class="flex w-full cursor-pointer justify-between py-1.5 hover:bg-neutral-50" @click="openFees(g.key)">
            <span>{{ g.label }}</span><b class="font-medium" :class="g.tone">{{ g.count }} students ›</b>
          </button>
          <div class="flex justify-between py-1.5"><span>Balance</span><b class="font-medium">{{ money(balance) }}</b></div>
        </div>
        <button class="link mt-auto self-start" @click="openFees('all')">View finance report →</button>
      </div>

      <div class="card flex flex-col">
        <h3 class="mb-4 font-medium">Student Performance</h3>
        <div class="flex flex-wrap items-center gap-4">
          <Donut :segments="bands" :label="average + '%'" caption="Average" />
          <ul class="min-w-32 flex-1 space-y-2 text-xs">
            <li v-for="b in bands" :key="b.name" class="flex items-center gap-2"><i class="size-2 rounded-full" :style="{ background: b.color }" /><span class="flex-1">{{ b.name }}</span>{{ b.pct }}%</li>
          </ul>
        </div>
        <button class="link mt-auto self-start pt-3" @click="go('exams')">View academic report →</button>
      </div>

      <div class="card flex flex-col">
        <h3 class="mb-3 font-medium">Upcoming Events</h3>
        <ul class="space-y-3">
          <li v-for="e in upcoming" :key="e.name + e.date" class="flex gap-3 text-sm">
            <div class="w-12 rounded-lg bg-neutral-50 py-1 text-center"><div class="text-[10px]">{{ e.month }}</div><div class="text-lg leading-none">{{ e.day }}</div></div>
            <div>{{ e.name }}<div class="text-xs text-neutral-500">{{ e.className || e.note }}</div></div>
          </li>
        </ul>
        <button class="link mt-auto self-start pt-3" @click="go('exams')">View all →</button>
      </div>

      <div class="card flex flex-col">
        <h3 class="mb-4 font-medium">Staff Overview</h3>
        <div class="flex flex-wrap items-center gap-4">
          <Donut :segments="staff" :label="String(db.teachers.length)" caption="Total Staff" />
          <ul class="space-y-2 text-xs">
            <li v-for="s in staff" :key="s.name" class="flex items-center gap-2"><i class="size-2 rounded-full" :style="{ background: s.color }" />{{ s.name }}<br />{{ s.value }} ({{ db.teachers.length ? Math.round((s.value / db.teachers.length) * 100) : 0 }}%)</li>
          </ul>
        </div>
        <button class="link mt-auto self-start pt-3" @click="go('teachers')">View staff directory →</button>
      </div>
    </div>
  </div>
</template>
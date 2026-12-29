<script setup>
import { computed, ref } from 'vue'
import { db, ui, go, today } from './shared/store'
import Logo from './shared/Logo.vue'
import Icon from './shared/Icon.vue'
import Dashboard from './dashboard/Dashboard.vue'
import Students from './students/Students.vue'
import Attendance from './attendance/Attendance.vue'
import Exams from './exams/Exams.vue'
import Teachers from './teachers/Teachers.vue'
import Fees from './fees/Fees.vue'

const menu = [
  { key: 'dashboard', label: 'Dashboard', title: 'School Overview', view: Dashboard },
  { key: 'students', label: 'Students', title: 'Student Enrollment', view: Students },
  { key: 'attendance', label: 'Attendance', title: 'Attendance Tracking', view: Attendance },
  { key: 'exams', label: 'Examinations', title: 'Exam Results', view: Exams },
  { key: 'teachers', label: 'Teachers', title: 'Teacher Management', view: Teachers },
  { key: 'fees', label: 'Finance', title: 'School Fee Collection', view: Fees },
]
const open = ref(false)
const bell = ref(false)
const current = computed(() => menu.find((m) => m.key === ui.page) || menu[0])
const notices = computed(() => [...db.events, ...db.exams].filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3))
function select(key) { ui.search = ''; ui.feeStatus = 'all'; go(key); open.value = false }
function search() { if (!['students', 'fees'].includes(ui.page)) go('students') }
</script>

<template>
  <div class="flex min-h-screen">
    <div v-if="open" class="fixed inset-0 z-30 bg-black/30 lg:hidden" @click="open = false" />
    <aside class="fixed inset-y-0 left-0 z-40 flex w-60 flex-col overflow-y-auto border-r border-neutral-200 bg-white p-3 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0"
      :class="open ? 'translate-x-0' : '-translate-x-full'">
      <div class="flex items-center gap-2 px-3 py-4"><Logo /><div><div class="font-serif text-3xl leading-none">Soma</div><div class="text-[10px] tracking-widest text-neutral-500">SCHOOL OS</div></div></div>
      <nav class="space-y-1">
        <button v-for="m in menu" :key="m.key" class="flex w-full cursor-pointer items-center gap-3 rounded-md border-l-2 px-3 py-2.5 text-sm"
          :class="ui.page === m.key ? 'border-gold bg-gold-soft text-gold-dark' : 'border-transparent hover:bg-neutral-50'" @click="select(m.key)">
          <Icon :name="m.key" />{{ m.label }}
        </button>
      </nav>
      <div class="mt-auto flex items-center gap-2 rounded-lg border border-neutral-200 p-3 text-sm"><Logo class="h-8! w-7!" /><div class="min-w-0">{{ db.school }}<div class="text-[11px] text-neutral-500">2026/2027 Academic Session</div></div></div>
    </aside>

    <main class="min-w-0 flex-1 p-4 sm:p-6">
      <header class="mb-5 flex flex-wrap items-center gap-3">
        <button class="btn lg:hidden" aria-label="Menu" @click="open = true"><Icon name="menu" /></button>
        <div class="mr-auto">
          <h1 class="font-serif text-2xl sm:text-3xl">{{ current.title }}</h1>
          <p class="text-sm text-neutral-500">Welcome back, Admin 👋</p>
        </div>
        <label class="relative order-last w-full md:order-0 md:w-80">
          <Icon name="search" class="absolute top-2 left-3 text-neutral-400" />
          <input v-model="ui.search" class="input pl-10!" placeholder="Search students…" @input="search" />
        </label>
        <div class="relative">
          <button class="btn relative rounded-full! p-2.5!" aria-label="Notifications" @click="bell = !bell">
            <Icon name="bell" /><span v-if="notices.length" class="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-gold text-[10px] text-white">{{ notices.length }}</span>
          </button>
          <ul v-if="bell" class="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-neutral-200 bg-white p-2 text-sm shadow-lg">
            <li v-for="n in notices" :key="n.name + n.date" class="p-2">{{ n.name }}<span class="block text-xs text-neutral-500">{{ n.date }}</span></li>
          </ul>
        </div>
        <div class="flex items-center gap-2 text-sm"><span class="grid size-10 place-items-center rounded-full bg-neutral-100">A</span><span class="hidden sm:block">Admin User<span class="block text-xs text-neutral-500">Super Admin</span></span></div>
      </header>
      <p v-if="ui.saveError" class="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">Xogta lama kaydin karo (browser storage wuu buuxaa ama waa xiran yahay).</p>
      <component :is="current.view" />
    </main>
  </div>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { db, ui, CLASSES, money, nextId, today, feeRows, downloadCsv, studentById } from '../shared/store'
import { usePaged } from '../shared/usePaged'
import FormModal from '../shared/FormModal.vue'
import Modal from '../shared/Modal.vue'
import Pager from '../shared/Pager.vue'

const TABS = [['all', 'All students'], ['paid', 'Fully paid'], ['partial', 'Partly paid'], ['unpaid', 'Not paid']]
const BADGE = { paid: 'bg-green-100 text-green-700', partial: 'bg-amber-100 text-amber-700', unpaid: 'bg-red-100 text-red-700' }
const LABEL = { paid: 'Paid', partial: 'Partial', unpaid: 'Not paid' }

const cls = ref('')
const paying = ref(null)
const setting = ref(null)
const history = ref(null)

const all = computed(feeRows)
const scoped = computed(() => all.value.filter((s) => !cls.value || s.className === cls.value))
const count = (k) => (k === 'all' ? scoped.value.length : scoped.value.filter((s) => s.status === k).length)
const sum = (k) => scoped.value.reduce((a, s) => a + s[k], 0)
const list = computed(() => {
  const q = ui.search.toLowerCase()
  return scoped.value.filter((s) => (ui.feeStatus === 'all' || s.status === ui.feeStatus) && (s.name.toLowerCase().includes(q) || s.phone.includes(q)))
})
const { page, pages, rows } = usePaged(list)
watch([cls, () => ui.feeStatus, () => ui.search], () => { page.value = 1 })

const payFields = computed(() => [
  { key: 'amount', label: `Amount (max ${money(paying.value.student.balance)})`, type: 'number', min: 1, max: paying.value.student.balance },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'method', label: 'Method', options: ['Cash', 'Bank', 'Mobile money'] },
])
function pay(s) { paying.value = { student: s, form: { amount: s.balance, date: today(), method: 'Cash' } } }
function savePayment(d) {
  db.payments.push({ ...d, id: nextId(db.payments), studentId: paying.value.student.id })
  paying.value = null
}
function saveFee(d) {
  studentById(setting.value.id).fee = d.fee
  setting.value = null
}
const paymentsOf = computed(() => db.payments.filter((p) => p.studentId === history.value?.id))
function removePayment(id) { if (confirm('Delete this payment?')) db.payments = db.payments.filter((p) => p.id !== id) }
function exportList() {
  downloadCsv(`fees-${ui.feeStatus}.csv`, [['ID', 'Name', 'Class', 'Parent phone', 'Required', 'Paid', 'Balance', 'Status'],
    ...list.value.map((s) => [s.id, s.name, s.className, s.phone, s.due, s.paid, s.balance, LABEL[s.status]])])
}
</script>

<template>
  <div class="space-y-4">
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="card"><span class="label">Required</span><b class="text-2xl font-medium">{{ money(sum('due')) }}</b></div>
      <div class="card"><span class="label">Collected</span><b class="text-2xl font-medium text-green-600">{{ money(sum('paid')) }}</b></div>
      <div class="card"><span class="label">Still owed</span><b class="text-2xl font-medium text-red-600">{{ money(sum('balance')) }}</b></div>
    </div>

    <div class="card">
      <div class="mb-4 flex flex-wrap gap-2">
        <button v-for="[k, name] in TABS" :key="k" class="btn" :class="{ 'btn-gold': ui.feeStatus === k }" @click="ui.feeStatus = k">{{ name }} ({{ count(k) }})</button>
      </div>
      <div class="mb-4 flex flex-wrap items-center gap-2">
        <input v-model="ui.search" class="input sm:max-w-xs" placeholder="Search name or phone…" />
        <select v-model="cls" class="input w-auto!"><option value="">All classes</option><option v-for="c in CLASSES" :key="c">{{ c }}</option></select>
        <button class="btn sm:ml-auto" @click="exportList">Download list</button>
      </div>
      <div class="overflow-x-auto">
        <table class="tbl">
          <thead><tr><th>Student</th><th>Class</th><th>Parent phone</th><th>Required</th><th>Paid</th><th>Balance</th><th>Status</th><th></th></tr></thead>
          <tbody>
            <tr v-for="s in rows" :key="s.id">
              <td>{{ s.name }} <span class="text-neutral-400">#{{ s.id }}</span></td>
              <td>{{ s.className }}</td><td>{{ s.phone }}</td><td>{{ money(s.due) }}</td><td>{{ money(s.paid) }}</td>
              <td :class="s.balance ? 'text-red-600' : 'text-green-600'">{{ money(s.balance) }}</td>
              <td><span class="rounded-full px-2 py-0.5 text-xs" :class="BADGE[s.status]">{{ LABEL[s.status] }}</span></td>
              <td class="space-x-3 text-right">
                <button v-if="s.balance" class="link" @click="pay(s)">Pay</button>
                <button class="link" @click="setting = s">Set fee</button>
                <button class="link" @click="history = s">History</button>
              </td>
            </tr>
            <tr v-if="!rows.length"><td colspan="8" class="text-center text-neutral-400">No students found</td></tr>
          </tbody>
        </table>
      </div>
      <Pager v-model="page" :pages="pages" :total="list.length" />
    </div>

    <FormModal v-if="paying" :title="`Payment — ${paying.student.name}`" :fields="payFields" :initial="paying.form" @close="paying = null" @save="savePayment" />
    <FormModal v-if="setting" :title="`Required fee — ${setting.name}`" :fields="[{ key: 'fee', label: 'Required amount', type: 'number', min: 0 }]" :initial="{ fee: setting.due }" @close="setting = null" @save="saveFee" />
    <Modal v-if="history" :title="`Payments — ${history.name}`" @close="history = null">
      <ul class="divide-y divide-neutral-100 text-sm">
        <li v-for="p in paymentsOf" :key="p.id" class="flex justify-between gap-2 py-2">
          <span>{{ p.date }} · {{ p.method }}</span><span>{{ money(p.amount) }} <button class="link ml-2 text-red-600!" @click="removePayment(p.id)">Delete</button></span>
        </li>
      </ul>
      <p v-if="!paymentsOf.length" class="text-sm text-neutral-500">No payments yet.</p>
    </Modal>
  </div>
</template>
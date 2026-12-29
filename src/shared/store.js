import { reactive, watch } from 'vue'

export const CURRENCY = '₦' // beddel haddii aad lacag kale isticmaasho
export const DEFAULT_FEE = 11500
export const CLASSES = ['JSS 1A', 'JSS 1B', 'JSS 2A', 'JSS 2B', 'SSS 1A', 'SSS 1B', 'SSS 2A', 'SSS 3A']
export const SUBJECTS = ['Mathematics', 'English', 'Science', 'Somali', 'Arabic', 'Social Studies']

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => iso(new Date())
export function weekDays(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + offset * 7) // Isniin
  return Array.from({ length: 6 }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    return iso(x)
  })
}

// Xog tijaabo ah (demo)
function seed() {
  const first = ['Amina', 'Hodan', 'Ayaan', 'Sahra', 'Fadumo', 'Ahmed', 'Mohamed', 'Abdi', 'Yusuf', 'Hassan']
  const last = ['Ali', 'Omar', 'Warsame', 'Farah', 'Jama', 'Nur', 'Aden', 'Ismail', 'Hersi', 'Elmi', 'Duale']
  const students = Array.from({ length: 1284 }, (_, i) => ({
    id: i + 1,
    name: `${first[i % 10]} ${last[(i * 7 + Math.floor(i / 10)) % 11]}`,
    className: CLASSES[i % 8],
    gender: i % 10 < 5 ? 'Female' : 'Male',
    phone: `061${String(1000000 + i * 37).slice(-7)}`,
  }))

  const attendance = {}
  weekDays().slice(0, 5).forEach((date, day) => {
    attendance[date] = {}
    students.forEach((s) => {
      const n = (s.id * 31 + day * 17) % 100
      attendance[date][s.id] = n < 3 ? 'absent' : n < 8 ? 'late' : 'present'
    })
  })

  // Qaar way wada bixiyeen, qaar qayb, qaar waxba ma bixin
  const rank = [...students].sort((x, y) => ((x.id * 619) % 1284) - ((y.id * 619) % 1284))
  const full = 990, partial = 176
  let left = 12400000 - full * DEFAULT_FEE
  const now = new Date()
  const payments = rank.slice(0, full + partial).map((s, i) => {
    let amount = DEFAULT_FEE
    if (i >= full) {
      const rest = full + partial - i
      amount = rest === 1 ? left : Math.round(left / rest / 100) * 100 + (i % 2 ? 500 : -500)
      left -= amount
    }
    const w = i % 10
    const day = Math.min(now.getDate(), w < 1 ? 3 : w < 3 ? 10 : w < 6 ? 17 : 24)
    return { id: i + 1, studentId: s.id, amount, date: iso(new Date(now.getFullYear(), now.getMonth(), day)), method: ['Cash', 'Bank', 'Mobile money'][i % 3] }
  })
  students.slice(-12).forEach((s) => { s.enrolledAt = iso(now) })

  const results = students.slice(0, 120).map((s, i) => ({
    id: i + 1, studentId: s.id, subject: SUBJECTS[i % 6], term: 'First Term', score: 38 + ((i * 37) % 61),
  }))

  const teachers = Array.from({ length: 86 }, (_, i) => ({
    id: i + 1,
    name: `${first[(i + 3) % 10]} ${last[(i * 3) % 11]}`,
    type: i < 58 ? 'Teaching' : i < 78 ? 'Non-Teaching' : 'Support',
    subject: i < 58 ? SUBJECTS[i % 6] : '',
    phone: i % 14 === 5 && i < 58 ? '' : `063${String(2000000 + i * 53).slice(-7)}`,
  }))

  const later = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d) }
  const exams = [
    { id: 1, name: 'SSS 3 First Term Examination', className: 'SSS 3A', date: later(18) },
    { id: 2, name: 'JSS 2 Mock Examination', className: 'JSS 2A', date: later(30) },
  ]
  const events = [
    { id: 1, name: 'PTA Meeting', date: later(8), note: '10:00 AM' },
    { id: 2, name: "Children's Day Celebration", date: later(13), note: 'School hall' },
    { id: 3, name: 'Second Term Begins', date: later(21), note: 'All classes' },
  ]
  const classFees = Object.fromEntries(CLASSES.map((c) => [c, DEFAULT_FEE]))
  return { students, attendance, payments, results, teachers, exams, events, classFees, announcements: [], school: 'Greenfield High School' }
}

const KEY = 'soma-school-v2'
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.students) return saved
  } catch { /* xog kharribantay: dib u bilow */ }
  return seed()
}

export const db = reactive(load())
export const ui = reactive({ page: 'dashboard', search: '', action: '', feeStatus: 'all', saveError: false })

watch(db, () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)); ui.saveError = false }
  catch { ui.saveError = true }
}, { deep: true })

export const go = (page) => { ui.page = page }
export const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1
export const money = (n) => CURRENCY + Math.round(n).toLocaleString('en-US')
export const studentById = (id) => db.students.find((s) => s.id === id)
export const feeOf = (s) => s.fee ?? db.classFees[s.className] ?? DEFAULT_FEE
export const paidMap = () => db.payments.reduce((m, p) => m.set(p.studentId, (m.get(p.studentId) || 0) + p.amount), new Map())
export const grade = (s) => (s >= 80 ? 'A' : s >= 70 ? 'B' : s >= 55 ? 'C' : s >= 40 ? 'D' : 'F')

export function removeStudent(id) {
  db.students = db.students.filter((s) => s.id !== id)
  db.results = db.results.filter((r) => r.studentId !== id)
  db.payments = db.payments.filter((p) => p.studentId !== id)
  Object.values(db.attendance).forEach((day) => delete day[id])
}

// Tirakoobka maqnaanshaha ee liis maalmo ah
export function tally(students, dates) {
  const t = { present: 0, late: 0, absent: 0 }
  for (const d of dates) for (const s of students) {
    const v = db.attendance[d]?.[s.id]
    if (v) t[v]++
  }
  const total = t.present + t.late + t.absent
  return { ...t, total, rate: total ? ((t.present + t.late) / total) * 100 : null }
}

// Xaaladda lacagta arday kasta: paid | partial | unpaid
export function feeRows() {
  const paid = paidMap()
  return db.students.map((s) => {
    const due = feeOf(s)
    const got = paid.get(s.id) || 0
    const balance = Math.max(0, due - got)
    return { ...s, due, paid: got, balance, status: !balance ? 'paid' : got ? 'partial' : 'unpaid' }
  })
}

export function downloadCsv(name, rows) {
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
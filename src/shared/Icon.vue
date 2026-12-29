<script setup>
defineProps({ name: String })
const paths = {
  dashboard: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  students: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 3.5a4 4 0 010 7.5M18 15a6 6 0 014 6',
  attendance: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15l3 3 5-5',
  exams: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3',
  fees: 'M3 7h18v13H3zM3 7l12-4v4M16 13h2',
  teachers: 'M12 4L2 9l10 5 10-5zM6 11v5c3 3 9 3 12 0v-5',
  classes: 'M4 4h6a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z',
  bell: 'M6 9a6 6 0 0112 0c0 7 3 7 3 9H3c0-2 3-2 3-9M10 21h4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  academics: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  communication: 'M4 5h16v11H9l-5 4z',
  transport: 'M5 17V6a2 2 0 012-2h10a2 2 0 012 2v11zM5 11h14M8 17v3M16 17v3M8.5 14h.01M15.5 14h.01',
  library: 'M5 4h4v16H5zM10 4h4v16h-4zM15 5l4-1 2 16-4 .5z',
  reports: 'M5 3h14v18H5zM9 16v-4M12 16V8M15 16v-6',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  add: 'M10 11a4 4 0 100-8 4 4 0 000 8zM3 21a7 7 0 0114 0M19 8v6M16 11h6',
  megaphone: 'M4 10v4h3l9 5V5l-9 5zM19 9a4 4 0 010 6',
  spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
}
</script>

<template>
  <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]" />
  </svg>
</template>
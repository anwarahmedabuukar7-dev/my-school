<script setup>
import { computed } from 'vue'
const props = defineProps({
  segments: { type: Array, required: true }, // [{ value, color }]
  label: { type: String, default: '' },
  caption: { type: String, default: '' },
})
const arcs = computed(() => {
  const total = props.segments.reduce((a, s) => a + s.value, 0) || 1
  let start = 0
  return props.segments.map((s) => {
    const len = (s.value / total) * 100
    const arc = { len, offset: -start, color: s.color }
    start += len
    return arc
  })
})
</script>

<template>
  <div class="relative size-32 shrink-0">
    <svg viewBox="0 0 36 36" class="size-full -rotate-90">
      <circle cx="18" cy="18" r="15.915" fill="none" stroke="#eee" stroke-width="3.5" />
      <circle v-for="(a, i) in arcs" :key="i" cx="18" cy="18" r="15.915" fill="none" stroke-width="3.5"
        :stroke="a.color" :stroke-dasharray="`${a.len} ${100 - a.len}`" :stroke-dashoffset="a.offset" />
    </svg>
    <div class="absolute inset-0 grid place-content-center text-center">
      <b class="text-2xl font-medium">{{ label }}</b>
      <span class="text-[10px] text-neutral-500">{{ caption }}</span>
    </div>
  </div>
</template>
<script setup>
const page = defineModel({ type: Number })
defineProps({ pages: Number, total: Number })
</script>

<template>
  <div class="mt-3 flex items-center justify-between text-sm text-neutral-500">
    <span>{{ total }} records</span>
    <div class="flex items-center gap-2">
      <button class="btn disabled:opacity-40" :disabled="page <= 1" @click="page--">Prev</button>
      <span>{{ page }} / {{ pages }}</span>
      <button class="btn disabled:opacity-40" :disabled="page >= pages" @click="page++">Next</button>
    </div>
  </div>
</template>
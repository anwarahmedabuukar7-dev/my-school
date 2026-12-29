<script setup>
defineProps({ title: { type: String, default: '' } })
const emit = defineEmits(['close'])
</script>

<template>
  <div class="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div class="max-h-[90vh] w-full max-w-md overflow-auto rounded-xl bg-white p-5 shadow-xl">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="font-serif text-xl">{{ title }}</h2>
        <button type="button" class="cursor-pointer text-2xl text-neutral-400" aria-label="Close" @click="emit('close')">×</button>
      </div>
      <slot />
    </div>
  </div>
</template>
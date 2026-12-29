import { computed, ref, watch } from 'vue'

export function usePaged(list, size = 10) {
  const page = ref(1)
  const pages = computed(() => Math.max(1, Math.ceil(list.value.length / size)))
  watch(pages, (n) => { if (page.value > n) page.value = n })
  const rows = computed(() => list.value.slice((page.value - 1) * size, page.value * size))
  return { page, pages, rows }
}
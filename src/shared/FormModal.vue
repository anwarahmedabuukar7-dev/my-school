<script setup>
import { reactive } from 'vue'
import Modal from './Modal.vue'

const props = defineProps({
  title: String,
  fields: { type: Array, required: true }, // { key, label, type, options, min, max }
  initial: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['close', 'save'])
const form = reactive({ ...props.initial })
</script>

<template>
  <Modal :title="title" @close="emit('close')">
    <form class="space-y-3" @submit.prevent="emit('save', { ...form })">
      <label v-for="f in fields" :key="f.key" class="block">
        <span class="label">{{ f.label }}</span>
        <select v-if="f.options" v-model="form[f.key]" class="input" required>
          <option v-for="o in f.options" :key="o.value ?? o" :value="o.value ?? o">{{ o.label ?? o }}</option>
        </select>
        <input v-else-if="f.type === 'number'" v-model.number="form[f.key]" type="number" class="input" :min="f.min" :max="f.max" required />
        <input v-else v-model.trim="form[f.key]" :type="f.type || 'text'" class="input" :required="!f.optional" />
      </label>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" class="btn" @click="emit('close')">Cancel</button>
        <button type="submit" class="btn btn-gold">Save</button>
      </div>
    </form>
  </Modal>
</template>
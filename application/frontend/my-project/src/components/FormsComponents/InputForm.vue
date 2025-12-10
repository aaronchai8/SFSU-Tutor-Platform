<template>
  <div class="field">
    <label :for="id" class="label">Notes</label>
    <textarea
      :id="id"
      class="notes-input"
      :placeholder="placeholder"
      :rows="rows"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
    ></textarea>
  </div>
</template>

<script setup>
defineProps({
  id: {
    type: String,
    default: 'notes'
  },
  placeholder: {
    type: String,
    default: 'Add any additional details...'
  },
  rows: {
    type: Number,
    default: 3
  },
  modelValue: {
    type: String,
    default: ''
  }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
    .field {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    label {
        font-weight: 600;
        color: #253D2C;
        font-size: 20px;
    }

    .notes-input {
        width: 420px;
        padding: 10px;
        border: 1px solid #ccc;
        border-radius: 8px;
        resize: vertical;
        font-size: 15px;
    }
</style>

<template>
  <div class="field">
    <input
      :id="id"
      type="text"
      :placeholder="placeholder"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>

<script setup>
defineProps({
  id: {
    type: String,
    required: true
  },
  placeholder: {
    type: String,
    default: ''
  },
  modelValue: {
    type: String,
    default: ''
  }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
    .field input {
        width: 400px;
        padding: 12px 20px;
        border: 1px solid #ddd;
        border-radius: 6px;
        font-size: 14px;
    }
</style>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tutors: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:selected'])

const professors = computed(() => {
  return [...new Set(props.tutors.map(t => t.professor))]
})

const onSelect = (event) => {
  emit('update:selected', event.target.value)
}
</script>

<template>
  <div class="dropdown">
    <select @change="onSelect">
      <option value="" hidden>Professor</option>
      <option v-for="prof in professors" :key="prof" :value="prof">
        {{ prof }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.dropdown {
  width: 200px;
}

select {
  width: 100%;
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
  font-size: 16px;
}
.dropdown :hover {
  cursor: pointer;
}
</style>

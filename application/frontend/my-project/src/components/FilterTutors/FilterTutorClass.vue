<script setup>
import { computed } from 'vue'

const props = defineProps({
  tutors: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:selected'])

const classes = computed(() => {
  return [...new Set(props.tutors.map(t => t.subject))]
})

const onSelect = (event) => {
  emit('update:selected', event.target.value)
}
</script>

<template>
  <div class="dropdown">
    <select @change="onSelect">
      <option value="" hidden>Class</option>
      <option v-for="cls in classes" :key="cls" :value="cls">
        {{ cls }}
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

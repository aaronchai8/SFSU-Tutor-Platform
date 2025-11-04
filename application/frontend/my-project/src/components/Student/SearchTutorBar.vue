<script setup>
import { ref } from 'vue'

const searchQuery = ref('')
</script>

<template>
  <div class="search-box">
    <input
      type="text"
      v-model="searchQuery"
      placeholder="Search Tutor Assistant"
    />
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 20px;
  width: 250px;
}

input {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 14px;
}
</style>

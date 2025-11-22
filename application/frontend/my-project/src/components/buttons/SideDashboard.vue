<script setup>
// Define the props for the image source and active state
defineProps({
  imageSrc: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: false
  }
});
</script>

<template>
  <button class="btn" :class="{ active: isActive }">
    <img :src="imageSrc" />
    <slot/>
  </button>
</template>

<style scoped>
.btn {
  height: 120px;
  width: 120px;
  background-color: #F5F9F1;
  color: #253D2C;
  cursor: pointer;
  border: none;
  font-weight: 600;
  font-size: 17px;
  text-align: center;
  align-items: center;
  padding: 10px 0px;
  display: flex;
  flex-direction: column;
}

.btn:hover {
  background-color: #E6EEDF;
}

/* Active state styles */
.btn.active {
  background-color: white;
}

/* Disable hover effect when active */
.btn.active:hover {
  background-color: white;
}

.btn img {
  width: 60px;
  height: 60px;
}
</style>
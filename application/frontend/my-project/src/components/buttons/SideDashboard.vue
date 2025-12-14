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
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s ease;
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

/* Tablet styles */
@media (max-width: 1024px) {
  .btn {
    height: 100px;
    width: 100px;
    font-size: 14px;
    padding: 8px 0;
  }

  .btn img {
    width: 45px;
    height: 45px;
  }
}

/* Mobile styles - horizontal compact layout */
@media (max-width: 768px) {
  .btn {
    height: auto;
    width: auto;
    min-width: 70px;
    padding: 10px 8px;
    font-size: 11px;
    gap: 4px;
    flex: 1;
    background-color: transparent;
    border-radius: 8px;
  }

  .btn:hover {
    background-color: rgba(37, 61, 44, 0.1);
  }

  .btn.active {
    background-color: rgba(37, 61, 44, 0.15);
  }

  .btn.active:hover {
    background-color: rgba(37, 61, 44, 0.15);
  }

  .btn img {
    width: 28px;
    height: 28px;
  }
}

@media (max-width: 480px) {
  .btn {
    min-width: 60px;
    padding: 8px 4px;
    font-size: 10px;
  }

  .btn img {
    width: 24px;
    height: 24px;
  }
}
</style>
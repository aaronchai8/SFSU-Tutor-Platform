<template>
  <button
    class="select-btn"
    :class="{ selected: isSelected }"
    @click="$emit('click', $event)"
  >
    <slot/>
  </button>
</template>

<script setup>
    defineProps({
    isSelected: {
        type: Boolean,
        default: false
    }
    })

    defineEmits(['click'])
</script>

<style scoped>
    .select-btn {
        height: 40px;
        background-color: #F5F9F1;
        color: #253D2C;
        border: 2px solid #253D2C;
        width: auto;
        border-radius: 6px;
        text-decoration: none;
        cursor: pointer;
        font-weight: 600;
        text-align: center;
        font-size: 17px;
    }

    .select-btn.selected {
        background-color: #253D2C;
        color: white;
        border: none;
        width: auto;
        border-radius: 6px;
        text-decoration: none;
        cursor: pointer;
        font-weight: 600;
        text-align: center;
        font-size: 17px;
    }
</style>

<template>
  <div class="dash-board-tutor">
    <TutorCard v-for="tutor in tutors" :key="tutor.id" :tutor="tutor" />
  </div>
</template>

<script setup>
import TutorCard from './TutorCard.vue';
const props = defineProps({
  tutors: Array
});
</script>
<script setup>
const props = defineProps({
  tutor: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <div class="tutor-card">
    <h2>{{ tutor.name }}</h2>
    <p>Class: {{ tutor.subject }}</p>
    <p>Schedule: {{ tutor.schedule }}</p>
    <p>Professor: {{ tutor.professor }}</p>
  </div>
</template>

<style scoped>
.tutor-card {
  background-color: #253D2C;
  width: 300px;
  border-radius: 6px;
  text-align: left;
  margin-bottom: 16px;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  color: #68BA7F;
}

.tutor-card h2 {
  font-size: 24px;
  color: #CFFFDC;
  font-weight: 700;
}

.tutor-card p {
  font-size: 18px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .tutor-card {
    width: 100%;
    padding: 16px;
  }

  .tutor-card h2 {
    font-size: 20px;
  }

  .tutor-card p {
    font-size: 16px;
  }
}

</style>

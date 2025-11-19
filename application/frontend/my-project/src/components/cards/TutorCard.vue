<script setup>
const props = defineProps({
  tutor: {
    type: Object,
    default: () => ({
      name: "Bob",
      subject: "Math",
      schedule: "MWF 2–4 PM",
      professor: "Dr. Smith",
      location: "Zoom",
      image: "/public/boy2.png"
    })
  }
})
</script>

<template>
  <div class="tutor-card">
    <!-- TOP ROW: Image + Name + Schedule -->
    <div class="top-row">
      <img class="profile-img" :src="props.tutor.image" alt="Tutor photo" />

      <div class="top-text">
        <h2>{{ props.tutor.name }}</h2>
        <p class="schedule">Schedule: {{ props.tutor.schedule }}</p>
      </div>
    </div>

    <!-- BOTTOM INFO -->
    <div class="bottom-info">
      <p>Class: {{ props.tutor.subject }}</p>
      <p>Professor: {{ props.tutor.professor }}</p>
      <p>Location: {{ props.tutor.location }}</p>
    </div>
  </div>
</template>

<style scoped>
.tutor-card {
  background-color: #253D2C;
  width: 250px;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  height: 200px;
  flex-direction: column;
  color: white;
  gap: 10px;
}

/* Top layout */
.top-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20px;
}

.profile-img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.top-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
}

.top-text h2 {
  font-size: 25px;
  font-weight: 700;
  margin: 0;
}

.top-text p {
  margin: 0;
}

.schedule {
  font-size: 16px;
  font-weight: 600;
}

.bottom-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
}

.bottom-info p {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .tutor-card {
    width: 100%;
  }

  .profile-img {
    width: 50px;
    height: 50px;
  }

  .top-text h2 {
    font-size: 18px;
  }

  .bottom-info p {
    font-size: 14px;
  }
}
</style>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  tutor: {
    type: Object,
    default: () => ({
      tutor_name: "Bob",
      subject: "Math 101",
      schedule: ["Mon 2:00–4:00 PM", "Fri 7:00–10:00 AM"],
      professor: "Dr. Smith",
      location: "Zoom",
      image: "/public/boy2.png",
      date_range: "2025-11-01 – 2025-11-10"
    })
  }
});

const displaySchedule = computed(() => {
  if (Array.isArray(props.tutor.schedule)) {
    return props.tutor.schedule.join(", ");
  }
  return props.tutor.schedule || "";
});
</script>

<template>
  <div class="tutor-card">
    <!-- TOP ROW: Image + Name + Schedule -->
    <div class="top-row">
      <img class="profile-img" :src="props.tutor.image" alt="Tutor photo" />

      <div class="top-text">
        <h2>{{ props.tutor.tutor_name }}</h2>
        <p class="schedule">Schedule: {{ displaySchedule }}</p>
        <p class="dates">Dates: {{ props.tutor.date_range }}</p>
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
  gap: 5px;
}

.top-text h2 {
  font-size: 25px;
  font-weight: 700;
  margin: 0;
}

.top-text p {
  margin: 0;
}

.schedule,
.dates {
  font-size: 14px;
  font-weight: 600;
}

.bottom-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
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
    height: auto;
  }

  .profile-img {
    width: 50px;
    height: 50px;
  }

  .top-text h2 {
    font-size: 18px;
  }

  .bottom-info p,
  .schedule,
  .dates {
    font-size: 14px;
  }
}
</style>


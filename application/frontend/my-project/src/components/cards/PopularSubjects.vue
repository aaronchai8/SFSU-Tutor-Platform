<template>
  <section id="popular-subjects" class="subjects-container">
    <div class="content-wrapper">
      <div class="subjects-header">
        <h2>Popular Tutors</h2>
        <p class="subtitle">Browse tutors by subjects students search for the most.</p>
      </div>

      <div class="chip-row">
        <router-link to="/find-tutor?subject=Math" class="chip">Browse</router-link>
      </div>
    </div>
  </section>
</template>

<script setup></script>

<style scoped>
.subjects-container {
  height: 60vh;
  overflow: hidden;
  background-image: url('/bg.jpg');
  background-size: cover;
  background-position: right center;
  display: flex;
  justify-content: center;
  align-items: center;

}

.subjects-header h2 {
  font-size: 40px;
  font-weight: 800;
  color: #253d2c;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #4c7156;
  font-size: 20px;
  margin-bottom: 2rem;
}

.content-wrapper {
  text-align: center;
  border: #253d2c 2px solid;
  border-radius: 20px;
  background-color: white;
  width: 50vw;
  height: 32vh;
}

.chip-row {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
}

.chip {
  display: inline-block;
  padding: 18px 40px;
  background: #253d2c;
  border-radius: 999px;
  font-size: 18px;
  color: white;
  text-decoration: none;
}

.chip:hover {
  background: #2e6f40;
}
</style>

<template>
  <section id="popular-subjects" class="subjects-container">
    <div class="bg-overlay"></div>
    <div class="content-wrapper">
      <div class="subjects-header">
        <h2>Popular subjects</h2>
        <p class="subtitle">Browse tutors by subjects students search for the most.</p>
      </div>

      <div class="chip-row">
        <router-link to="/find-tutor?subject=Math" class="chip">Math</router-link>
        <router-link to="/find-tutor?subject=Computer%20Science" class="chip">Computer Science</router-link>
        <router-link to="/find-tutor?subject=Writing" class="chip">Writing</router-link>
        <router-link to="/find-tutor?subject=Statistics" class="chip">Statistics</router-link>
        <router-link to="/find-tutor?subject=Physics" class="chip">Physics</router-link>
      </div>
    </div>
  </section>
</template>

<script setup></script>

<style scoped>
.subjects-container {
  position: relative;
  padding: 3rem 5vw;
  background: #f3f8f0;
  text-align: center;
  overflow: hidden;
}

.bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 35%;
  height: 100%;
  background-image: url('/book.png');
  background-size: contain;
  background-position: left center;
  background-repeat: no-repeat;
  opacity: 0.08;
  pointer-events: none;
}

.content-wrapper {
  position: relative;
  z-index: 1;
}

.subjects-header h2 {
  font-size: 28px;
  font-weight: 800;
  color: #253d2c;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #4c7156;
  font-size: 16px;
  margin-bottom: 2rem;
}

.chip-row {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.chip {
  display: inline-block;
  padding: 10px 22px;
  background: #ffffff;
  border-radius: 999px;
  border: 1px solid #d1e8d3;
  font-size: 15px;
  color: #2e6f40;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.chip:hover {
  background: #2e6f40;
  color: #ffffff;
}
</style>

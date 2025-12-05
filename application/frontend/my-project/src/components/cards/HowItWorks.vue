<template>
  <section id="how-it-works" class="how-container">
    <div class="bg-overlay"></div>
    <div class="content-wrapper">
      <div class="how-header">
        <h2>How it works</h2>
        <p class="subtitle">Get matched with an SFSU tutor in three simple steps.</p>
      </div>

      <div class="how-grid">
        <div class="how-card">
          <div class="icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </div>
          <h3>Search</h3>
          <p>Find tutors by class, subject, or topic like "CS 210" or "Calculus".</p>
        </div>

        <div class="how-card">
          <div class="icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h3>Choose</h3>
          <p>Compare tutor profiles, experience, and availability to find a great fit.</p>
        </div>

        <div class="how-card">
          <div class="icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
              <path d="M9 16l2 2 4-4"/>
            </svg>
          </div>
          <h3>Book</h3>
          <p>Message your tutor and schedule a time that works with your classes.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup></script>

<style scoped>
.how-container {
  position: relative;
  padding: 3rem 5vw;
  background: #ffffff;
  overflow: hidden;
}

.bg-overlay {
  position: absolute;
  top: 0;
  right: 0;
  width: 40%;
  height: 100%;
  background-image: url('/stuTog.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.06;
  pointer-events: none;
}

.content-wrapper {
  position: relative;
  z-index: 1;
}

.how-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.how-header h2 {
  font-size: 28px;
  font-weight: 800;
  color: #253d2c;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #547c5e;
  font-size: 16px;
}

.how-grid {
  display: flex;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.how-card {
  width: 260px;
  background: #f7faf6;
  padding: 2rem 1.5rem;
  border-radius: 16px;
  border: 1px solid #e1eadf;
  text-align: center;
}

.icon-wrap {
  width: 60px;
  height: 60px;
  background: #dcfce7;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: #166534;
}

.icon-wrap svg {
  width: 28px;
  height: 28px;
}

h3 {
  font-size: 18px;
  color: #2e6f40;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

p {
  color: #547c5e;
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
}
</style>

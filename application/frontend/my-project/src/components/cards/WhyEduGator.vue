<template>
  <section id="why-edugator" class="why-edugator">
    <div class="bg-overlay"></div>
    <div class="content-wrapper">
      <h3>Why choose EduGator?</h3>

      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <strong>SFSU-verified tutors</strong>
          <p>Trusted, quality support from verified students</p>
        </div>

        <div class="feature-card">
          <div class="feature-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <strong>Flexible scheduling</strong>
          <p>Fits your class workload</p>
        </div>

      </div>
    </div>
  </section>
</template>

<script setup></script>

<style scoped>
.why-edugator {
  position: relative;
  padding: 3rem 5vw;
  background: #ffffff;
  text-align: center;
  overflow: hidden;
}

.bg-overlay {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 30%;
  height: 70%;
  background-image: url('/stuTog.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.05;
  pointer-events: none;
}

.content-wrapper {
  position: relative;
  z-index: 1;
}

.why-edugator h3 {
  font-size: 28px;
  margin-bottom: 2rem;
  color: #253d2c;
  font-weight: 700;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  max-width: 900px;
  margin: 0 auto;
}

.feature-card {
  background: #f8faf9;
  border: 1px solid #e5ebe7;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
}

.feature-icon {
  width: 50px;
  height: 50px;
  background: #dcfce7;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: #166534;
}

.feature-icon svg {
  width: 24px;
  height: 24px;
}

.feature-card strong {
  display: block;
  font-size: 16px;
  color: #1a3d2a;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.feature-card p {
  font-size: 14px;
  color: #5a7d68;
  line-height: 1.5;
  margin: 0;
}

@media (max-width: 768px) {
  .why-edugator {
    padding: 2.5rem 5vw;
  }

  .why-edugator h3 {
    font-size: 24px;
    margin-bottom: 1.5rem;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style>

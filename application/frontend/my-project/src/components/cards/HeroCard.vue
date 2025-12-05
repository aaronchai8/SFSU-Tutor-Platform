<script setup>
import Search from '../FilterTutors/SearchTutorBar.vue';
</script>

<template>
  <section class="hero-section">
    <div class="hero-overlay">
      <div class="hero-content">
        <h1 class="hero-title">Expert SFSU Tutors For Personalized Academic Success</h1>
        <p class="hero-subtitle">
          Study from anywhere with our team of verified SFSU student tutors. Get help with over 50+ courses across all majors.
        </p>

        <div class="hero-search">
          <Search />
        </div>

        <div class="hero-actions">
          <router-link to="/find-tutor" class="hero-button primary">
            Find Tutors
          </router-link>
          <router-link to="/apply" class="hero-button secondary">
            Become a Tutor
          </router-link>
        </div>

        <div class="hero-stats">
          <div class="hero-stat">
            <span class="hero-stat-number">500+</span>
            <span class="hero-stat-label">Students Helped</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat-number">50+</span>
            <span class="hero-stat-label">Supported Courses</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat-number">100%</span>
            <span class="hero-stat-label">Verified SFSU Tutors</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-section {
  position: relative;
  width: 100%;
  min-height: 85vh;
  background: url("/bookBack.png") no-repeat center center;
  background-size: cover;
  background-attachment: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(37, 61, 44, 0.75) 0%,
    rgba(30, 50, 38, 0.8) 50%,
    rgba(20, 33, 25, 0.85) 100%
  );
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 800px;
  width: 100%;
  padding: 3rem 2rem;
  color: #fff;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 1.5rem;
  color: #fff;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.hero-subtitle {
  font-size: 1.25rem;
  line-height: 1.6;
  margin: 0 auto 2.5rem;
  max-width: 700px;
  color: rgba(232, 245, 233, 0.95);
}

.hero-search {
  width: 100%;
  max-width: 600px;
  margin: 0 auto 2rem;
}

.hero-search :deep(.search-box) {
  width: 100%;
  max-width: 600px;
}

.hero-search :deep(input) {
  padding: 18px 24px;
  font-size: 16px;
  border-radius: 12px;
  border: 2px solid rgba(74, 222, 128, 0.4);
  width: 100%;
  background: rgba(255, 255, 255, 0.98);
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.hero-search :deep(input):focus {
  outline: none;
  border-color: #4ade80;
  background: #fff;
  box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.25), 0 6px 20px rgba(74, 222, 128, 0.2);
  transform: translateY(-2px);
}

.hero-search :deep(input)::placeholder {
  color: #666;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.hero-button {
  padding: 16px 40px;
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  border-radius: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.3s;
  display: inline-block;
  border: 2px solid transparent;
}

.hero-button.primary {
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 50%, #16a34a 100%);
  color: #0a2615;
  border-color: #4ade80;
  box-shadow: 0 4px 15px rgba(74, 222, 128, 0.3);
}

.hero-button.primary:hover {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 50%, #15803d 100%);
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(74, 222, 128, 0.5);
  color: #fff;
}

.hero-button.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-color: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(10px);
}

.hero-button.secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: #fff;
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(255, 255, 255, 0.3);
}

.hero-stats {
  display: flex;
  gap: 3rem;
  justify-content: center;
  padding-top: 2rem;
  border-top: 2px solid rgba(74, 222, 128, 0.3);
  flex-wrap: wrap;
  position: relative;
}

.hero-stats::before {
  content: "";
  position: absolute;
  top: -1px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #4ade80, transparent);
}

.hero-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 140px;
  padding: 1rem;
  border-radius: 12px;
  transition: all 0.3s;
}

.hero-stat:hover {
  background: rgba(74, 222, 128, 0.1);
  transform: translateY(-3px);
}

.hero-stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: #4ade80;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 10px rgba(74, 222, 128, 0.4);
}

.hero-stat-label {
  font-size: 0.9rem;
  color: rgba(232, 245, 233, 0.95);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 1px;
}

@media (max-width: 968px) {
  .hero-section {
    min-height: 75vh;
    background-attachment: scroll;
  }

  .hero-title {
    font-size: 2.8rem;
  }

  .hero-subtitle {
    font-size: 1.1rem;
  }

  .hero-content {
    padding: 2.5rem 2rem;
  }

  .hero-stats {
    gap: 2rem;
  }
}

@media (max-width: 768px) {
  .hero-section {
    min-height: 70vh;
  }

  .hero-title {
    font-size: 2.2rem;
    margin-bottom: 1.25rem;
  }

  .hero-subtitle {
    font-size: 1rem;
    margin-bottom: 2rem;
  }

  .hero-content {
    padding: 2rem 1.5rem;
  }

  .hero-actions {
    flex-direction: column;
    width: 100%;
    margin-bottom: 2.5rem;
  }

  .hero-button {
    width: 100%;
    max-width: 300px;
  }

  .hero-stats {
    gap: 1.5rem;
    padding-top: 1.5rem;
  }

  .hero-stat {
    min-width: 100px;
  }

  .hero-stat-number {
    font-size: 1.75rem;
  }

  .hero-stat-label {
    font-size: 0.85rem;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 1.8rem;
  }

  .hero-subtitle {
    font-size: 0.95rem;
  }

  .hero-stats {
    flex-direction: column;
    gap: 1rem;
  }

  .hero-button {
    padding: 14px 32px;
    font-size: 0.9rem;
  }
}
</style>
<template>
  <section id="how-it-works" class="how-container">
    <div class="content-wrapper">
      <div class="how-header">
        <h2>How it works</h2>
        <p class="subtitle">Connecting students with expert tutors in just a few simple steps.</p>
      </div>
      <div class="how-grid">
        <div class="how-card">
          <div class="icon-wrap">
            <img src="/search.png" alt="Search Icon" />
          </div>
          <h3>Search</h3>
          <p>Find tutors by class, subject, or topic like "CSC 210" or "Calculus".</p>
        </div>

        <div class="how-card">
          <div class="icon-wrap">
            <img src="/select.png" alt="Choose Icon" />
          </div>
          <h3>Choose</h3>
          <p>Compare tutor profiles, experience, and availability to find a great fit.</p>
        </div>

        <div class="how-card">
          <div class="icon-wrap">
            <img src="/schedule.png" alt="Schedule Icon" />
          </div>
          <h3>Schedule</h3>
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

.content-wrapper {
  position: relative;
  z-index: 1;
}

.how-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.how-header h2 {
  font-size: 40px;
  font-weight: 800;
  color: #253d2c;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #547c5e;
  font-size: 16px;
  font-weight: 600;
}

.how-grid {
  display: flex;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.how-card {
  width: 260px;
  padding: 2rem 1.5rem;
  border-radius: 16px;
  text-align: center;
}

.icon-wrap img {
  width: 60px;
  height: 60px;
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
  font-size: 22px;
  color: #253d2c;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

p {
  color: #547c5e;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 600;
  margin: 0;
}

/* Tablet styles */
@media (max-width: 1024px) {
  .how-container {
    padding: 2.5rem 4vw;
  }

  .how-header h2 {
    font-size: 34px;
  }

  .how-grid {
    gap: 1.5rem;
  }

  .how-card {
    width: 220px;
    padding: 1.5rem 1rem;
  }
}

/* Mobile styles */
@media (max-width: 768px) {
  .how-container {
    padding: 2rem 5vw;
  }

  .how-header {
    margin-bottom: 2rem;
  }

  .how-header h2 {
    font-size: 28px;
  }

  .subtitle {
    font-size: 14px;
  }

  .how-grid {
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }

  .how-card {
    width: 100%;
    max-width: 320px;
    padding: 1.5rem;
  }

  .icon-wrap img {
    width: 50px;
    height: 50px;
  }

  h3 {
    font-size: 20px;
  }

  p {
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .how-container {
    padding: 1.5rem 4vw;
  }

  .how-header {
    margin-bottom: 1.5rem;
  }

  .how-header h2 {
    font-size: 24px;
  }

  .subtitle {
    font-size: 13px;
  }

  .how-card {
    padding: 1.2rem;
  }

  .icon-wrap img {
    width: 45px;
    height: 45px;
    margin-bottom: 0.8rem;
  }

  h3 {
    font-size: 18px;
  }

  p {
    font-size: 13px;
  }
}
</style>

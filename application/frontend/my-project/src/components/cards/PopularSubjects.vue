<template>
  <section id="popular-subjects" class="subjects-container">
    <div class="content-wrapper">
      <div class="subjects-header">
        <h2>Popular Tutors</h2>
        <p class="subtitle">Browse tutors by subjects students search for the most.</p>
      </div>

      <div class="chip-row">
        <router-link to="/search" class="chip">Browse</router-link>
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
  padding: 20px;
  box-sizing: border-box;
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
  min-height: 32vh;
  padding: 30px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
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
  transition: background-color 0.2s ease;
}

.chip:hover {
  background: #2e6f40;
}

/* Tablet styles */
@media (max-width: 1024px) {
  .subjects-container {
    height: auto;
    min-height: 50vh;
    padding: 40px 20px;
  }

  .content-wrapper {
    width: 70vw;
    padding: 25px;
  }

  .subjects-header h2 {
    font-size: 32px;
  }

  .subtitle {
    font-size: 18px;
  }
}

/* Mobile styles */
@media (max-width: 768px) {
  .subjects-container {
    height: auto;
    min-height: 45vh;
    padding: 30px 15px;
  }

  .content-wrapper {
    width: 90vw;
    padding: 25px 20px;
    min-height: auto;
  }

  .subjects-header h2 {
    font-size: 28px;
    margin-bottom: 0.3rem;
  }

  .subtitle {
    font-size: 16px;
    margin-bottom: 1.5rem;
  }

  .chip {
    padding: 14px 30px;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .subjects-container {
    min-height: 40vh;
    padding: 25px 10px;
  }

  .content-wrapper {
    width: 95vw;
    padding: 20px 15px;
    border-radius: 16px;
  }

  .subjects-header h2 {
    font-size: 24px;
  }

  .subtitle {
    font-size: 14px;
    margin-bottom: 1.2rem;
  }

  .chip {
    padding: 12px 25px;
    font-size: 14px;
  }
}
</style>

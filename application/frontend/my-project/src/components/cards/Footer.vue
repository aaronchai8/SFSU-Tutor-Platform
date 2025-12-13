<template>
  <footer class="footer">
    <div class="footer-wave">
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
        <path d="M0,0 Q300,60 600,30 T1200,0 L1200,120 L0,120 Z" fill="currentColor"/>
      </svg>
    </div>

    <div class="footer-content">
      <div class="footer-brand">
        <div class="brand-header">
          <img src="/alligator-head.png" alt="EduGator Logo" class="brand-logo" />
          <h2>EduGator</h2>
        </div>
        <p class="brand-tagline">SFSU's trusted peer-to-peer tutoring network connecting students with qualified tutors.</p>
        <div class="social-links">
        </div>
      </div>

      <div class="footer-column">
        <h3>Quick Links</h3>
        <ul>
          <li><router-link to="/search">Find Tutors</router-link></li>
          <li><router-link to="/apply">Become a Tutor</router-link></li>
          <li><router-link to="/register">Sign Up</router-link></li>
          <li><router-link to="/login">Login</router-link></li>
          <li><router-link to="/about">About</router-link></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <p>© {{ new Date().getFullYear() }} EduGator — All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup>

</script>

<style scoped>
.footer {
  margin-top: 4rem;
}

.footer-wave {
  width: 100%;
  height: 60px;
  color: #253d2c;
}

.footer-content {
  display: grid;
  grid-template-columns: 1.5fr repeat(3, 1fr);
  background-color: #253d2c;
  gap: 3rem;
  margin: 0 auto;
  padding: 4rem 5vw 2rem;
}

.brand-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.brand-logo {
  width: 55px;
  height: auto;
}

.footer-brand h2 {
  font-size: 24px;
  margin: 0;
  font-weight: 700;
  color: white;
  background-clip: text;
}

.brand-tagline {
  font-size: 14px;
  opacity: 0.85;
  margin: 0 0 1.5rem;
  color: #d6e8d8;
  line-height: 1.6;
}

.footer-column h3 {
  font-size: 18px;
  margin-bottom: 1rem;
  font-weight: 700;
  color: #fff;
}

.footer-column ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.footer-column li {
  margin-bottom: 0.75rem;
}

.footer-column a {
  color: #d6e8d8;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  transition: color 0.3s;
}

.footer-column a:hover {
  color: #4ade80;
}

.footer-contact-bar {
  background: rgba(0, 0, 0, 0.2);
  padding: 1.5rem 5vw;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-bottom {
  padding: 2rem 5vw;
  background-color: #253d2c;
  border-top: 2px solid rgba(255, 255, 255, 0.2);
  text-align: center;
}

.footer-bottom p {
  font-size: 10px;
  opacity: 0.85;
  margin: 0;
  color: #d6e8d8;
}

@media (max-width: 1024px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

@media (max-width: 768px) {
  .footer {
    margin-top: 2rem;
  }

  .footer-wave {
    height: 40px;
  }

  .footer-content {
    padding: 2.5rem 5vw 1.5rem;
    gap: 1.5rem;
    text-align: center;
  }

  .brand-header {
    justify-content: center;
  }

  .footer-brand h2 {
    font-size: 20px;
  }

  .brand-tagline {
    font-size: 13px;
  }

  .footer-column h3 {
    font-size: 16px;
  }

  .footer-column a {
    font-size: 13px;
  }

  .footer-bottom {
    padding: 1.5rem 5vw;
  }

  .contact-info {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .footer {
    margin-top: 1.5rem;
  }

  .footer-wave {
    height: 30px;
  }

  .footer-content {
    padding: 2rem 4vw 1rem;
    gap: 1.2rem;
  }

  .brand-logo {
    width: 45px;
  }

  .footer-brand h2 {
    font-size: 18px;
  }

  .brand-tagline {
    font-size: 12px;
    margin-bottom: 1rem;
  }

  .footer-column h3 {
    font-size: 15px;
    margin-bottom: 0.8rem;
  }

  .footer-column li {
    margin-bottom: 0.5rem;
  }

  .footer-column a {
    font-size: 12px;
  }

  .footer-bottom {
    padding: 1rem 4vw;
  }

  .footer-bottom p {
    font-size: 9px;
  }
}
</style>
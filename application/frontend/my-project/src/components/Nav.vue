<script setup>
const props = defineProps({
  showAuthLinks: {
    type: Boolean,
    default: true
  }
})
</script>

<template>
  <nav class="NavigationApp">
    <router-link to="/" class="app-logo">
      <img src="../../../public/alligator-head.png" alt="EduGator Logo" class="logo-img" />
    </router-link>
    <router-link to="/" class="app-title">EduGator</router-link>

    <div class="nav-links" v-if="showAuthLinks">
      <router-link to="/apply" class="nav-link">Apply</router-link>
      <router-link to="/find-tutor" class="nav-link">Find Tutor</router-link>
      <router-link to="/register" class="nav-link">Sign Up</router-link>
      <router-link to="/login" class="nav-link">Login</router-link>
      <router-link to="/profile" class="user-avatar">
        <img src="../../../public/boy2.png" alt="User avatar" />
      </router-link>
    </div>

    <div class="nav-links" v-else>
      <router-link to="/logout" class="nav-link">Sign Out</router-link>
    </div>
  </nav>
</template>

<style scoped>
.NavigationApp {
  width: 100%;
  background-color: #253D2C;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 10px;
  box-sizing: border-box;
  color: #ecf8e0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  gap: 10px;
}

/* logo styling */
.app-logo {
  display: inline-flex;
  width: 30px;
  height: px;
  display: flex;
  align-items: center;
  text-decoration: none;
}

.logo-img {
  width: 80px; /* doubled from 60px */
  height: auto;
  transition: transform 0.2s ease;
}
.logo-img:hover {
  transform: scale(1.05);
}

.app-title {
  margin-left: 30px;
  font-size: 30px;
  font-weight: 800;
  text-decoration: none;
  color: inherit;
  width: -80px;
  height: auto;
}

.app-logo, 
.app-title {
  display: inline-flex;
  align-items: center;
  margin-right: 10px; /* small space between logo and title */
}


.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-left: auto;             /* pushes links to the right */
}

/* link styling */
.nav-link {
  color: #ecf8e0;
  text-decoration: none;
  font-weight: 700;
  font-size: 18px;
  letter-spacing: 0.3px;
  transition: color 0.2s ease, transform 0.1s ease;
}
.nav-link:hover {
  opacity: 0.8;
  transform: translateY(-1px);
}

/* avatar circle style */
.user-avatar img {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 2px solid #ecf8e0;
  object-fit: cover;
  transition: box-shadow 0.2s ease;
}
.user-avatar img:hover {
  box-shadow: 0 0 6px #ecf8e0aa;
}

@media (max-width: 720px) {
  .NavigationApp {
    flex-direction: column;
    height: auto;
    padding: 16px;
  }
  .nav-links {
    flex-wrap: wrap;
    justify-content: center;
    gap: 16px;
    margin-top: 10px;
  }
}
</style>

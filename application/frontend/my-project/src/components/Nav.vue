<script setup>
import { ref, watchEffect } from 'vue'
import { useAuth } from '../composables/useAuth.js'
import { useRouter } from 'vue-router'

const { logout, user } = useAuth()
const router = useRouter()

const userName = ref('')
const userAvatar = ref('/public/default.png')

// Watch user value to update Nav dynamically
watchEffect(() => {
  if (user.value) {
    userName.value = user.value.name
    userAvatar.value = user.value.profile_pic || '/public/default.png'
  } else {
    userName.value = ''
    userAvatar.value = '/public/default.png'
  }
})

// Logout handler
function handleLogout() {
  logout()
}
</script>

<template>
  <nav class="NavigationApp">
    <router-link to="/" class="app-logo">
      <img src="../../../public/alligator-head.png" alt="EduGator Logo" class="logo-img" />
    </router-link>
    <router-link to="/" class="app-title">EduGator</router-link>

    <div class="nav-links">
      <router-link to="/apply" class="nav-link">Apply</router-link>
      <router-link to="/find-tutor" class="nav-link">Find Tutor</router-link>

      <!-- Show Sign Up / Login only if user is NOT logged in -->
      <router-link v-if="!userName" to="/register" class="nav-link">Sign Up</router-link>
      <router-link v-if="!userName" to="/login" class="nav-link">Login</router-link>

      <!-- Show greeting + avatar and logout button if user IS logged in -->
      <div v-if="userName" class="user-section">
        <router-link to="/profile" class="user-avatar">
          <span class="greeting">Hi, {{ userName }}</span>
          <img :src="userAvatar" alt="User avatar" />
        </router-link>
        <button @click="handleLogout" class="nav-link logout-btn">Sign Out</button>
      </div>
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
  align-items: center;
  text-decoration: none;
}

.logo-img {
  width: 80px;
  height: auto;
  transition: transform 0.2s ease;
}

.app-title {
  margin-left: 30px;
  font-size: 30px;
  font-weight: 800;
  text-decoration: none;
  color: inherit;
}

.greeting {
  margin-right: 8px;
  font-weight: 700;
  font-size: 18px;
  color: #ecf8e0;
  white-space: nowrap;
}

.user-avatar {
  display: flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
}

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

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-left: auto;
}

.nav-link {
  background: none;
  border: none;
  cursor: pointer;
  font-weight: 700;
  font-size: 18px;
  color: #ecf8e0;
  text-decoration: none;
  padding: 0;
  transition: opacity 0.2s ease;
}

.nav-link:hover {
  opacity: 0.8;
}

.logout-btn {
  margin-left: 12px;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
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

<script setup>
import { ref, watchEffect, computed } from 'vue'
import { useAuth } from '../composables/useAuth.js'
import { useRouter } from 'vue-router'

const { logout, user } = useAuth()
const router = useRouter()

const userName = ref('')
const userAvatar = ref('/public/default.png')
const userRole = ref('')
const showDropdown = ref(false)

watchEffect(() => {
  if (user.value) {
    console.log('User:', user.value)
    userRole.value = user.value.role
    userName.value = user.value.name
    userAvatar.value = `/${user.value.profile_pic}` || '/public/default.png'
  } else {
    userName.value = ''
    userAvatar.value = '/public/default.png'
  }
})

const dashboardOptions = computed(() => {
  const role = userRole.value?.toLowerCase()
  if (role === 'tutor') {
    return [
      { label: 'Tutor Dashboard', route: '/tutor/page' },
      { label: 'Student Dashboard', route: '/student/page' }
    ]
  }

  if (role === 'student') {
    return [
      { label: 'Student Dashboard', route: '/student/page' }
    ]
  }

  if (role === 'admin') {
    return [
      { label: 'Admin Dashboard', route: '/admin/page' }
    ]
  }

  return []
})

function toggleDropdown() {
  showDropdown.value = !showDropdown.value
}

function handleLogout() {
  logout()
}
</script>

<template>
  <nav class="NavigationApp">
    <router-link to="/" class="app-logo">
      <img src="../../../public/alligator-head.png" alt="EduGator Logo" class="logo-img" />
      <h1>EduGator</h1>
    </router-link>

    <p>SFSU Software Engineering Project CSC 648-848, Fall 2025. For Demonstration Only</p>
    <div class="nav-links">
      <router-link to="/apply" class="nav-link">Apply</router-link>
      <router-link to="/search" class="nav-link">Find Tutor</router-link>

      <router-link v-if="!userName" to="/register" class="nav-link">Sign Up</router-link>
      <router-link v-if="!userName" to="/login" class="nav-link">Login</router-link>
      <div class="dashboard-container" v-if="userName">
        <button class="nav-link" @click="toggleDropdown">
          Dashboard
        </button>

        <div v-if="showDropdown" class="dashboard-menu">
          <button
            v-for="option in dashboardOptions"
            :key="option.route"
            class="dropdown-item"
            @click="router.push(option.route); showDashboardMenu = false"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div v-if="userName" class="user-section">
        <button @click="handleLogout" class="nav-link logout-btn">Sign Out</button>
        <div class="user-avatar">
          <span class="greeting">Hi, {{ userName }}</span>
          <img :src="userAvatar" alt="User avatar" />
        </div>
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

.NavigationApp p {
  margin: 0;
  font-size: 12px;
  color: #ecf8e0;
  font-weight: 600;
}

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

.app-logo {
  margin-left: 30px;
  font-size: 20px;
  font-weight: 800;
  text-decoration: none;
  color: inherit;
  width: -80px;
  height: auto;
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

.dashboard-container {
  position: relative;
}

.dashboard-menu {
  position: absolute;
  top: 40px;
  right: 0;
  background: white;
  color: #253D2C;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  width: 200px;
  z-index: 1000;
}

.dropdown-item {
  width: 100%;
  font-weight: 600;
  background: none;
  border: none;
  padding: 10px 16px;
  text-align: left;
  font-size: 16px;
  cursor: pointer;
  border-radius: 8px;
}

.dropdown-item:hover {
  background: #ecf8e0;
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
  gap: 15px;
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
  gap: 10px;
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

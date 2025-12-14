<script setup>
import { ref, watchEffect, computed, onMounted, onUnmounted } from 'vue'
import { useAuth } from '../composables/useAuth.js'
import { useRouter } from 'vue-router'

const { logout, user } = useAuth()
const router = useRouter()

const userName = ref('')
const userAvatar = ref('/public/default.png')
const userRole = ref('')
const showDropdown = ref(false)
const mobileMenuOpen = ref(false)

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
  mobileMenuOpen.value = false
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

function navigateToDashboard(route) {
  router.push(route)
  showDropdown.value = false
  mobileMenuOpen.value = false
}

// Close menu when clicking outside
function handleClickOutside(event) {
  const nav = document.querySelector('.NavigationApp')
  if (nav && !nav.contains(event.target)) {
    mobileMenuOpen.value = false
    showDropdown.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <nav class="NavigationApp">
    <router-link to="/" class="app-logo">
      <img src="/alligator-head.png" alt="EduGator Logo" class="logo-img" />
      <h1>EduGator</h1>
    </router-link>

    <p class="demo-text">SFSU Software Engineering Project CSC 648-848, Fall 2025. For Demonstration Only</p>

    <!-- Hamburger Menu Button -->
    <button 
      class="hamburger" 
      @click.stop="toggleMobileMenu"
      :class="{ active: mobileMenuOpen }"
      aria-label="Toggle menu"
    >
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
    </button>

    <!-- Desktop Nav Links -->
    <div class="nav-links" :class="{ 'mobile-open': mobileMenuOpen }">
      <router-link to="/apply" class="nav-link" @click="closeMobileMenu">Apply</router-link>
      <router-link to="/search" class="nav-link" @click="closeMobileMenu">Find Tutor</router-link>

      <router-link v-if="!userName" to="/register" class="nav-link" @click="closeMobileMenu">Sign Up</router-link>
      <router-link v-if="!userName" to="/login" class="nav-link" @click="closeMobileMenu">Login</router-link>

      <!-- Dashboard Dropdown -->
      <div class="dashboard-container" v-if="userName">
        <button class="nav-link" @click.stop="toggleDropdown">
          Dashboard
        </button>

        <div v-if="showDropdown" class="dashboard-menu">
          <button
            v-for="option in dashboardOptions"
            :key="option.route"
            class="dropdown-item"
            @click="navigateToDashboard(option.route)"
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

    <!-- Mobile Overlay -->
    <div 
      v-if="mobileMenuOpen" 
      class="mobile-overlay"
      @click="closeMobileMenu"
    ></div>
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
  position: relative;
  z-index: 1000;
}

.demo-text {
  margin: 0;
  font-size: 12px;
  color: #ecf8e0;
  font-weight: 600;
}

.app-logo {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  margin-left: 30px;
  font-size: 20px;
  font-weight: 800;
  color: inherit;
  z-index: 1001;
}

.logo-img {
  width: 80px;
  height: auto;
  transition: transform 0.2s ease;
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
  padding-right: 20px;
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

/* Hamburger Menu Button */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 44px;
  height: 44px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 8px;
  margin-left: auto;
  margin-right: 15px;
  z-index: 1002;
  border-radius: 8px;
  transition: background-color 0.2s ease;
}

.hamburger:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.hamburger-line {
  width: 24px;
  height: 3px;
  background-color: #ecf8e0;
  border-radius: 2px;
  transition: all 0.3s ease;
}

.hamburger.active .hamburger-line:nth-child(1) {
  transform: rotate(45deg) translate(6px, 6px);
}

.hamburger.active .hamburger-line:nth-child(2) {
  opacity: 0;
}

.hamburger.active .hamburger-line:nth-child(3) {
  transform: rotate(-45deg) translate(6px, -6px);
}

/* Mobile Overlay */
.mobile-overlay {
  display: none;
}

/* Mobile Responsive Styles */
@media (max-width: 768px) {
  .NavigationApp {
    height: 70px;
    padding: 0 10px;
  }

  .demo-text {
    display: none;
  }

  .app-logo {
    margin-left: 10px;
  }

  .app-logo h1 {
    font-size: 18px;
  }

  .logo-img {
    width: 50px;
  }

  .hamburger {
    display: flex;
  }

  .nav-links {
    position: fixed;
    top: 70px;
    right: 0;
    width: 280px;
    height: calc(100vh - 70px);
    background-color: #253D2C;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    padding: 30px 25px;
    gap: 0;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    box-shadow: -4px 0 20px rgba(0, 0, 0, 0.3);
    z-index: 999;
    overflow-y: auto;
  }

  .nav-links.mobile-open {
    transform: translateX(0);
  }

  .nav-link {
    width: 100%;
    padding: 18px 0;
    font-size: 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .nav-link:last-child {
    border-bottom: none;
  }

  .dashboard-container {
    width: 100%;
  }

  .dashboard-menu {
    position: static;
    width: 100%;
    background: rgba(255, 255, 255, 0.1);
    margin-top: 10px;
    border-radius: 8px;
  }

  .dropdown-item {
    color: #ecf8e0;
    padding: 12px 16px;
  }

  .dropdown-item:hover {
    background: rgba(255, 255, 255, 0.2);
  }

  .user-section {
    flex-direction: column-reverse;
    align-items: flex-start;
    width: 100%;
    gap: 0;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
  }

  .user-avatar {
    padding: 18px 0;
    width: 100%;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .logout-btn {
    margin-left: 0;
    padding: 18px 0;
    width: 100%;
  }

  .greeting {
    font-size: 16px;
  }

  .mobile-overlay {
    display: block;
    position: fixed;
    top: 70px;
    left: 0;
    width: 100%;
    height: calc(100vh - 70px);
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 998;
  }
}

@media (max-width: 480px) {
  .NavigationApp {
    height: 60px;
  }

  .app-logo h1 {
    font-size: 16px;
  }

  .logo-img {
    width: 42px;
  }

  .nav-links {
    top: 60px;
    height: calc(100vh - 60px);
    width: 100%;
  }

  .mobile-overlay {
    top: 60px;
    height: calc(100vh - 60px);
  }
}
</style>

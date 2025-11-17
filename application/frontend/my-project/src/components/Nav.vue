<script setup>
const props = defineProps({
  // when false → hide "Login / Sign Up"
  showAuthLinks: {
    type: Boolean,
    default: true
  }
})
</script>

<template>
  <nav class="NaviagationApp">
    <router-link to="/" class="app-title">EduGator</router-link>
    <div class="nav-links"v-if="showAuthLinks">
        <router-link to="/login" class="nav-link">Login</router-link>
        <router-link to="/register" class="nav-link">Sign Up</router-link>
    </div>
     <div class="nav-links" v-else>
         <router-link to="/logout" class="nav-link">Sign Out</router-link>
    </div>
  </nav>
  
</template>

<style scoped>
.NaviagationApp {
 width: 100%; 
  background-color: #253D2C;
  height: 80px;
  font-weight: 100;
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0 32px;
  color: #ecf8e0;
  justify-content: space-between;
  box-sizing: border-box;
}
.nav-links {
    display: flex;
    gap: 24px;
    align-items: center;
}

.app-title {
    font-size: 30px;
    font-weight: 800;
    text-decoration: none;
    color: inherit;
}

.nav-link {
    font-size: 18px;
    font-weight: 600;
    text-decoration: none;
    color: inherit;
    cursor: pointer;
}

.nav-link:hover {
    opacity: 0.8;
}

.app-title:hover {
  cursor: pointer;
}
</style>
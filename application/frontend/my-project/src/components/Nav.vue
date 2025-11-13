<script setup>

</script>

<template>
  <nav class="NaviagationApp">
    <router-link to="/" class="app-title">EduGator</router-link>
    <div class="nav-links">
      <div class="search-box">
        <input
        type="text"
        v-model="searchQuery"
        placeholder="Search Tutor Assistant"
        class="search-input"
        />
      </div>

        <router-link to="/register" class="nav-link">Sign Up</router-link>
        <router-link to="/login" class="nav-link">Login</router-link>
        <router-link to="/user" class="nav-link">Jet</router-link>


    </div>
  </nav>
</template>

<style scoped>
.NaviagationApp {
  background-color: #253D2C;
  height: 80px;
  font-weight: 100;
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0 20px;
  color: #ecf8e0;
  justify-content: space-between;
}
.nav-links {
    display: flex;
    gap: 24px;
    align-items: center;
}

.search-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 300px;
}

.search-input {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 14px;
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
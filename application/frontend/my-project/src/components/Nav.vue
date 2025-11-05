<script setup>

</script>

<template>
  <nav class="NaviagationApp">
    <router-link to="/" class="app-title">EduGator</router-link>
    <h3>Login</h3>
    <h3>Sign Up</h3>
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
  gap: 24px;
}

.app-title {
    font-size: 30px;
    font-weight: 800;
    flex-grow: 1;
    text-decoration: none;
    color: inherit;
}

h3{
    font-size: 18px;
    font-weight: 600;
}

.app-title:hover {
  cursor: pointer;
}

.NaviagationApp h3:hover {
  cursor: pointer;
}
</style>
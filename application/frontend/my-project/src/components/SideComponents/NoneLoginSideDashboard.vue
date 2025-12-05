<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const activeButton = ref('dashboard');

const setActive = (buttonName) => {
  activeButton.value = buttonName;
};

</script>

<template>
  <nav class="UserSideDashboardApp">
    <img src="/boy.png"/>
    <div class="role-selection">
        
    </div>
  </nav>
</template>

<style scoped>
.UserSideDashboardApp {
  width: 120px;
  background-color: #F5F9F1;
  height: calc(100vh - 90px);
  padding: 40px 0px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
}

.UserSideDashboardApp img {
  width: 100px;
}

.role-selection {
  display: flex;
  flex-direction: column;
}
</style>

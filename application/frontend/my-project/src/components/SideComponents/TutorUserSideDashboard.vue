<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import SideDashboardButton from '../buttons/SideDashboard.vue';

const router = useRouter();
const activeButton = ref('dashboard');

const setActive = (buttonName) => {
  activeButton.value = buttonName;
};

const navigateToTutor = () => {
  router.push('/tutor/dashboard');
};

const navigateToCompletedSessions = () => {
  setActive('complete');
  router.push('/sessions/completed');
};
</script>

<template>
  <nav class="UserSideDashboardApp">
    <img src="../../../public/boy.png"/>
    <div class="role-selection">
      <SideDashboardButton 
        imageSrc="/dashboard.png" 
        :isActive="activeButton === 'dashboard'"
        @click="setActive('dashboard')"
      >
        Dashboard
      </SideDashboardButton>
      
      <SideDashboardButton 
        imageSrc="/inbox.png" 
        :isActive="activeButton === 'inbox'"
        @click="setActive('inbox')"
      >
        Inbox
      </SideDashboardButton>
      
      <SideDashboardButton 
        imageSrc="/active.png" 
        :isActive="activeButton === 'active'"
        @click="setActive('active')"
      >
        Active Sessions
      </SideDashboardButton>
      
      <SideDashboardButton 
        imageSrc="/complete.png" 
        :isActive="activeButton === 'complete'"
        @click="navigateToCompletedSessions"
      >
        Completed Sessions
      </SideDashboardButton>
    </div>
  </nav>
</template>

<style scoped>
.UserSideDashboardApp {
    width: 120px;
    background-color: #F5F9F1;
    height: calc(100vh - 80px);
    padding: 40px 0px;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 24px;
    align-items: center;
}

.UserSideDashboardApp img{
    width: 100px;
}
.role-selection {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
</style>

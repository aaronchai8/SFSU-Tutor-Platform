<script setup>
import { ref } from 'vue';
import SideDashboardButton from '../buttons/SideDashboard.vue';
import { useAuth } from '../../composables/useAuth.js';

const {user} = useAuth();
const activeButton = ref('dashboard');
const userPfp = ref('');


const emit = defineEmits(['select-view']);

const setActive = (buttonName) => {
  activeButton.value = buttonName;

  const viewMap = {
    dashboard: 'Dashboard',
    inbox: 'Inbox',
    active: 'Active',
    complete: 'Completed'
  };

  if (viewMap[buttonName]) {
    emit('select-view', viewMap[buttonName]);
  }
};

if (user.value && user.value.profile_pic) {
  userPfp.value = `/${user.value.profile_pic}`;
}

</script>

<template>
  <nav class="UserSideDashboardApp">
    <img :src = userPfp />
    <div class="role-selection">
      <SideDashboardButton 
        imageSrc="/dashboard.png"
        :isActive="activeButton === 'dashboard'"
        @click="setActive('dashboard')"
      >
        Dashboard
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
        @click="setActive('complete')"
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

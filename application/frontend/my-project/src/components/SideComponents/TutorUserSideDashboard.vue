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
    posts: 'Posts',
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
        imageSrc="/inbox.png"
        :isActive="activeButton === 'posts'"
        @click="setActive('posts')"
      >
        Posts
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
  flex-shrink: 0;
}

.UserSideDashboardApp img {
  width: 100px;
  border-radius: 50%;
  object-fit: cover;
}

.role-selection {
  display: flex;
  flex-direction: column;
}

/* Tablet styles */
@media (max-width: 1024px) {
  .UserSideDashboardApp {
    width: 100px;
    padding: 30px 0px;
  }

  .UserSideDashboardApp img {
    width: 80px;
  }
}

/* Mobile styles - convert to bottom navigation */
@media (max-width: 768px) {
  .UserSideDashboardApp {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: auto;
    flex-direction: row;
    justify-content: space-around;
    padding: 8px 0;
    gap: 0;
    background-color: #F5F9F1;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
    z-index: 900;
  }

  .UserSideDashboardApp img {
    display: none;
  }

  .role-selection {
    flex-direction: row;
    width: 100%;
    justify-content: space-around;
  }
}

@media (max-width: 480px) {
  .UserSideDashboardApp {
    padding: 6px 0;
  }
}
</style>

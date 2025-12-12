<script setup>
import { ref } from 'vue';
import Nav from '../../Nav.vue';
import TutorUserSideDashboard from '../../SideComponents/TutorUserSideDashboard.vue';
import TutorDashboard from './TutorDashboard.vue';
import CompletedSession from '../Sessions/CompletedSession.vue';
import ActiveSession from '../Sessions/ActiveSession.vue';

const currentView = ref('Dashboard');

const changeView = (viewName) => {
    currentView.value = viewName;
};

const viewComponents = {
    Dashboard: TutorDashboard,
    Completed: CompletedSession,
    Active: ActiveSession
};
</script>

<template>
  <div class="tutor-dashboard">
    <Nav :showAuthLinks="false" />

    <div class="dashboard-container">
      <TutorUserSideDashboard @select-view="changeView" />

      <div class="main-content">
        <component :is="viewComponents[currentView]" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tutor-dashboard {
    height: calc(100vh - 80px);
}

.dashboard-container {
  display: flex;
  width: 100%;
}

.main-content {
  flex: 1;
  background-color: white;
  padding: 20px;
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }
}

@media (max-width: 768px) {
  .dashboard-container {
    flex-direction: column;
  }
}
</style>

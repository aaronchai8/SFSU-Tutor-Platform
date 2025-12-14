<script setup>
import { ref } from 'vue';
import Nav from '../../Nav.vue';
import TutorUserSideDashboard from '../../SideComponents/TutorUserSideDashboard.vue';
import TutorDashboard from './TutorDashboard.vue';
import CompletedSession from '../Sessions/CompletedSession.vue';
import ActiveSession from '../Sessions/ActiveSession.vue';
import PageTutorPosts from './TutorOpenPosts.vue';

const currentView = ref('Dashboard');

const changeView = (viewName) => {
    currentView.value = viewName;
};

const viewComponents = {
    Dashboard: TutorDashboard,
    Posts: PageTutorPosts,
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
    height: calc(90vh - 90px);
}

.dashboard-container {
  display: flex;
  width: 100%;
  min-height: calc(90vh - 90px);
}

.main-content {
  flex: 1;
  background-color: white;
  padding: 20px;
  overflow-y: auto;
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }
}

@media (max-width: 768px) {
  .tutor-dashboard {
    height: calc(90vh - 70px);
  }

  .dashboard-container {
    flex-direction: column;
    min-height: calc(90vh - 70px);
    padding-bottom: 80px; /* Space for bottom navigation */
  }

  .main-content {
    padding: 15px;
  }
}

@media (max-width: 480px) {
  .tutor-dashboard {
    height: calc(90vh - 60px);
  }

  .dashboard-container {
    min-height: calc(90vh - 60px);
    padding-bottom: 70px;
  }

  .main-content {
    padding: 10px;
  }
}
</style>

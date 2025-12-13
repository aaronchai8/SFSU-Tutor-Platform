<script setup>
import { ref } from 'vue';
import Nav from '../../Nav.vue';
import UserSideDashboard from '../../SideComponents/UserSideDashboard.vue';
import PageStudFindTutor from './PageStudFindTutor.vue';
import CompletedSession from '../Sessions/CompletedSession.vue';
import ActiveSession from '../Sessions/ActiveSession.vue';

const currentView = ref('Status');

const changeView = (viewName) => {
    currentView.value = viewName;
};

const viewComponents = {
    Status: PageStudFindTutor,
    Completed: CompletedSession,
    Active: ActiveSession
};
</script>

<template>
  <div class="student-dashboard">
    <Nav :showAuthLinks="false" />

    <div class="dashboard-container">
      <UserSideDashboard @select-view="changeView" />
      <div class="main-content">
        <component :is="viewComponents[currentView]" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.student-dashboard {
    height: calc(100vh - 90px);
    max-height: calc(100vh - 90px);
}

.dashboard-container {
  display: flex;
  width: 100%;
  min-height: calc(100vh - 90px);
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
  .student-dashboard {
    height: calc(100vh - 70px);
    max-height: calc(100vh - 70px);
  }

  .dashboard-container {
    flex-direction: column;
    min-height: calc(100vh - 70px);
    padding-bottom: 80px; /* Space for bottom navigation */
  }

  .main-content {
    padding: 15px;
  }
}

@media (max-width: 480px) {
  .student-dashboard {
    height: calc(100vh - 60px);
    max-height: calc(100vh - 60px);
  }

  .dashboard-container {
    min-height: calc(100vh - 60px);
    padding-bottom: 70px;
  }

  .main-content {
    padding: 10px;
  }
}
</style>

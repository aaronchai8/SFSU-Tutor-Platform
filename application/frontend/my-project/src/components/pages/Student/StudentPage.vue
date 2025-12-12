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
    height: calc(90vh - 80px);
    max-height: calc(90vh - 80px);
}

.dashboard-container {
  display: flex;
  width: 100%;
  min-height: calc(90vh - 80px);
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

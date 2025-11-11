<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth.js';

const router = useRouter();
const { user } = useAuth();

const currentUser = computed(() => user.value || null);

const roleTags = computed(() => {
  const roles = [];
  if (currentUser.value?.role) {
    roles.push(currentUser.value.role);
  }
  if (Array.isArray(currentUser.value?.roles)) {
    roles.push(...currentUser.value.roles);
  }
  return [...new Set(roles)];
});

const hasTutorRole = computed(() => roleTags.value.includes('tutor'));

const goTutorDashboard = () => {
  router.push({ name: 'tutorDashboard' });
};
</script>

<template>
  <aside class="dashboard">
    <section class="section">
      <h2 class="section-title">Selected Roles</h2>
      <ul class="role-list">
        <li class="role-item" :class="{ active: roleTags.includes('student') }">
          <span>Student</span>
        </li>
        <li
          class="role-item linkable"
          :class="{ active: hasTutorRole }"
          @click="goTutorDashboard"
        >
          <span>Tutor</span>
        </li>
        <li class="role-item" :class="{ active: roleTags.includes('admin') }">
          <span>Admin</span>
        </li>
      </ul>
    </section>

    <section class="section">
      <h2 class="section-title">My Tutor Posts</h2>
      <button class="primary" type="button" @click="goTutorDashboard">
        View Tutor Dashboard
      </button>
    </section>
  </aside>
</template>

<style scoped>
.dashboard {
  width: 260px;
  background: #f5f9f1;
  height: calc(100vh - 80px);
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  box-shadow: inset -1px 0 0 rgba(0, 0, 0, 0.05);
}

.section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  color: #253d2c;
  font-size: 20px;
  margin: 0;
}

.role-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.role-item {
  background: #d9d9d9;
  border-radius: 16px;
  padding: 10px 14px;
  color: #253d2c;
  font-weight: 500;
}

.role-item.active {
  background: #ffffff;
  box-shadow: inset 0 0 0 2px #253d2c;
}

.role-item.linkable {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.role-item.linkable:hover {
  background: #cfd4ce;
}

.role-action {
  font-size: 12px;
  color: #253d2c;
  font-weight: 500;
}

.primary {
  border: none;
  border-radius: 20px;
  background: #253d2c;
  color: #ffffff;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.hint {
  font-size: 13px;
  color: #61705f;
  margin: 0;
}
</style>

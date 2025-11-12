<script setup>
import Nav from '../Nav.vue';
import AdminUserSideDashboard from '../SideComponents/AdminUserSideDashboard.vue';
</script>

<template>
  <div>
    <Nav />

    <div class="admin-layout">
      <!-- Left column: Admin sidebar -->
      <AdminUserSideDashboard />

      <!-- Admin requests content -->
      <div class="admin-dashboard">
        <h1 class="page-title">Tutor Requests</h1>

        <!-- Example request -->
        <section class="request-card">
          <div class="request-header">
            <!-- Tutor name -->
            <h2 class="tutor-name">John Doe</h2>

            <!-- Accept / Deny buttons -->
            <div class="actions">
              <button class="btn btn-accept">Accept</button>
              <button class="btn btn-deny">Deny</button>
            </div>
          </div>

          <!-- Tutor request info -->
          <div class="request-info">
            <p><strong>Email:</strong> johndoe@example.com</p>
            <p><strong>Subject Expertise:</strong> Database Systems</p>
            <p><strong>Professors Taken:</strong> John Smith</p>
            <p><strong>Reason:</strong> I’ve been tutoring peers and want to help more students succeed.</p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Layout with sidebar + main */
.admin-layout {
  display: grid;
  grid-template-columns: 310px 1fr;
  gap: 12px;
  padding: 16px 12px 40px;
  background-color: #f4f4f4;
  min-height: calc(100vh - 80px);
}

.admin-dashboard {
  display: flex;
  flex-direction: column;
  align-items: center;
}

<!-- Page title -->
.page-title {
  width: 100%;
  max-width: 1100px;
  font-size: 22px;
  font-weight: 700;
  color: #253d2c;
  margin: 0 0 16px;
}

<!-- Request card -->
.request-card {
  width: 100%;
  max-width: 1100px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 16px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

<!-- Tutor name (left) , buttons (right) -->
.request-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

<!-- Tutor name styling -->
.tutor-name {
  font-size: 20px;
  font-weight: 700;
  color: #253d2c;
  margin: 0;
}

<!-- Buttons container -->
.actions {
  display: flex;
  gap: 12px;
}

<!-- Button styles -->
.btn {
  border-radius: 9999px;
  padding: 8px 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.1s ease;
}

<!-- Accept -->
.btn-accept {
  background-color: #ffffff;
  color: #253d2c;
  border: 1px solid #253d2c;
}
.btn-accept:hover {
  background-color: #253d2c;
  color: #ffffff;
  transform: translateY(-1px);
}

<!-- Deny -->
.btn-deny {
  background-color: #d9d9d9;
  color: #253d2c;
  border: none;
}
.btn-deny:hover {
  background-color: #b0b0b0;
  transform: translateY(-1px);
}

<!-- Request details -->
.request-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0 0;
  color: #253d2c;
  font-size: 15px;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .admin-layout {
    grid-template-columns: 1fr;
  }
}
</style>


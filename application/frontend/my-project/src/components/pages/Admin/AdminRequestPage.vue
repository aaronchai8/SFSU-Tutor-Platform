<script setup>
import Nav from '../../Nav.vue';
import AdminUserSideDashboard from '../../SideComponents/AdminUserSideDashboard.vue';

// dummy info list, will replace with backend data later 
// to test the "no requests" message, set this to: const requests = [];
const requests = [
  { id: 1, name: "John Doe" },
  { id: 2, name: "Alice Lee" }
];
</script>

<template>
  <div>
    <Nav />

    <div class="admin-layout">
      <!-- left admin sidebar -->
      <AdminUserSideDashboard />

      <!-- admin requests content -->
      <div class="admin-dashboard">
        <h1 class="page-title">Tutor Applications</h1>

        <!-- cards will show only if requests exists -->
        <div v-if="requests.length > 0" class="request-grid">

        <!-- card 1 -->
          <section class="request-card">
            <div class="request-header">
              <div class="tutor-header">
                <img class="tutor-avatar" src="/public/boy.png" alt="John Doe avatar" />
                <h2 class="tutor-name">John Doe</h2>
              </div>

              <div class="actions">
                <button class="btn-accept">Accept</button>
                <button class="btn-deny">Deny</button>
              </div>
            </div>

            <div class="request-info">
              <p><strong>Email:</strong> johndoe@example.com</p>
              <p><strong>Subject Expertise:</strong> Database Systems</p>
              <p><strong>Professors Taken:</strong> John Smith</p>
              <p><strong>Reason:</strong> I’ve been tutoring peers and want to help more students succeed.</p>
            </div>
          </section>

          <!-- card 2 -->
          <section class="request-card">
            <div class="request-header">
              <div class="tutor-header">
                <img class="tutor-avatar" src="/public/female2.png" alt="Alice Lee avatar" />
                <h2 class="tutor-name">Alice Lee</h2>
              </div>

              <div class="actions">
                <button class="btn-accept">Accept</button>
                <button class="btn-deny">Deny</button>
              </div>
            </div>

            <div class="request-info">
              <p><strong>Email:</strong> alicelee@example.com</p>
              <p><strong>Subject Expertise:</strong> Algorithms</p>
              <p><strong>Professors Taken:</strong> David Kim</p>
              <p><strong>Reason:</strong> I want to help students understand algorithm fundamentals.</p>
            </div>
          </section>

        </div>

        <!-- message if no requests available -->
        <div v-else class="empty-state">
          No new requests available.
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>

.admin-layout {
  display: grid;
  grid-template-columns: 130px 1fr;
  background-color: #f4f4f4;
  padding: 16px;
  min-height: calc(100vh - 80px);
  gap: 20px;
}

.admin-dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-title {
  font-size: 30px;
  font-weight: 600;
  color: #253d2c;
  margin-bottom: 8px;
}

.request-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
  gap: 20px;
}

.request-card {
  background-color: #F5F9F1;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-weight: 600;
}

.request-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-weight: 600;
}

.tutor-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tutor-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.tutor-name {
  font-size: 20px;
  font-weight: 600;
  color: #253d2c;
  margin: 0;
}

.actions {
  display: flex;
  gap: 10px;
}

.btn-accept {
  padding: 6px 14px;
  background-color: #253D2C;
  color: white;
  border: none;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  font-size: 14px;
}

.btn-deny {
  padding: 6px 14px;
  background-color: #F5F9F1;
  color: #253D2C;
  border: 2px solid #253D2C;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  font-size: 14px;
}

.request-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #253d2c;
  font-size: 15px;
  font-weight: 600;
}


.empty-state {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #6b7a6a;
  padding: 40px 0;
}
</style>


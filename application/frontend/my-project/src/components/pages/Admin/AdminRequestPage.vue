<script setup>
import Nav from '../../Nav.vue';
import AdminUserSideDashboard from '../../SideComponents/AdminUserSideDashboard.vue';
import { ref } from 'vue';
import axios from 'axios';
import { onMounted } from 'vue';

const requests = ref([]);
const loading = ref(true);
const error = ref(null);

const fetchRequests = async () => {
    try {
        const response = await axios.get('/api/admin/requests');
        requests.value = response.data;
    } catch (err) {
        console.error("Error fetching requests:");
        error.value = 'Failed to load requests.';
    } finally {
        loading.value = false;
    }
};

const acceptRequest = async (requestId) => {
    try {
        await axios.post(`/api/admin/requests/${requestId}/accept`);
    } catch (err) {
        console.error("Error accepting request:", err);
    }
};

const denyRequest = async (requestId) => {
    try {
        await axios.post(`/api/admin/requests/${requestId}/deny`);
    } catch (err) {
        console.error("Error denying request:", err);
    }
};

onMounted(fetchRequests);
              
</script>

<template>
  <div>
    <Nav />

    <div class="admin-layout">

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
                <button class="btn-accept" @click="acceptRequest">Accept</button>
                <button class="btn-deny" @click ="denyRequest">Deny</button>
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
  display: flex;
  padding: 20px;
  height: calc(90vh - 90px);
  gap: 20px;
}

.admin-dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.page-title {
  font-size: 30px;
  font-weight: 600;
  color: #253d2c;
  margin-bottom: 8px;
}

.request-grid {
  display: flex;
  flex-wrap: wrap;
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
  flex: 1 1 380px;
  max-width: 480px;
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


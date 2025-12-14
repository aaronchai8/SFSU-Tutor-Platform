<script setup>
import Nav from '../../Nav.vue';
import AdminUserSideDashboard from '../../SideComponents/AdminUserSideDashboard.vue';
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const requests = ref([]);
const posts = ref([]);

const loading = ref(true);
const error = ref(null);

const token = localStorage.getItem('token');

// attach JWT to every request
const authHeaders = computed(() => ({
  headers: {
    Authorization: token ? `Bearer ${token}` : ''
  }
}));

const fetchRequests = async () => {
  loading.value = true;
  error.value = null;

  try {
    // Role requests 
    const roleRes = await axios.get(
      '/api/admin/role-requests?status=Pending',
      authHeaders.value
    );
    requests.value = roleRes.data || [];

    // Tutor posts 
    const postRes = await axios.get(
      '/api/admin/tutor-posts?status=Pending',
      authHeaders.value
    );
    posts.value = postRes.data || [];
  } catch (err) {
    console.error("Error fetching admin data:", err);
    error.value = 'Failed to load requests.';
    requests.value = [];
    posts.value = [];
  } finally {
    loading.value = false;
  }
};

const acceptRequest = async (requestId) => {
  try {
    await axios.patch(
      `/api/admin/role-requests/${requestId}/decision`,
      { decision: 'Approved' },
      authHeaders.value
    );
    await fetchRequests();
  } catch (err) {
    console.error("Error accepting request:", err);
  }
};

const denyRequest = async (requestId) => {
  try {
    await axios.patch(
      `/api/admin/role-requests/${requestId}/decision`,
      { decision: 'Denied' },
      authHeaders.value
    );
    await fetchRequests();
  } catch (err) {
    console.error("Error denying request:", err);
  }
};

// Tutor post decisions 
const acceptPost = async (postId) => {
  try {
    await axios.patch(
      `/api/admin/tutor-posts/${postId}/decision`,
      { decision: 'Approved' },
      authHeaders.value
    );
    await fetchRequests();
  } catch (err) {
    console.error("Error accepting tutor post:", err);
  }
};

const denyPost = async (postId) => {
  try {
    await axios.patch(
      `/api/admin/tutor-posts/${postId}/decision`,
      { decision: 'Denied' },
      authHeaders.value
    );
    await fetchRequests();
  } catch (err) {
    console.error("Error denying tutor post:", err);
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

        <!-- loading / error -->
        <div v-if="loading" class="empty-state">Loading...</div>
        <div v-else-if="error" class="empty-state">{{ error }}</div>

        <!-- cards will show only if requests exists -->
        <div v-else-if="requests.length > 0" class="request-grid">
          <section
            v-for="req in requests"
            :key="req.role_request_id"
            class="request-card"
          >
            <div class="request-header">
              <div class="tutor-header">
                <!-- optional: if you later store profile_pic, use it here -->
                <img class="tutor-avatar" src="/public/boy.png" alt="Tutor avatar" />
                <h2 class="tutor-name">{{ req.name || 'Unknown User' }}</h2>
              </div>

              <div class="actions">
                <button class="btn-accept" @click="acceptRequest(req.role_request_id)">Accept</button>
                <button class="btn-deny" @click="denyRequest(req.role_request_id)">Deny</button>
              </div>
            </div>

            <div class="request-info">
              <p><strong>Email:</strong> {{ req.email || 'N/A' }}</p>
              <p><strong>Status:</strong> {{ req.status }}</p>
              <p><strong>Reason:</strong> {{ req.reason || 'N/A' }}</p>
              <p><strong>Submitted:</strong> {{ req.submission_date }}</p>
            </div>
          </section>
        </div>

        <!-- message if no requests available -->
        <div v-else-if="!loading && !error" class="empty-state">
          No new requests available.
        </div>

        <!-- Tutor Posts section (same styling/classes) -->
        <h1 class="page-title">Tutor Posts</h1>

        <div v-if="loading" class="empty-state">Loading...</div>
        <div v-else-if="error" class="empty-state">{{ error }}</div>

        <div v-else-if="posts.length > 0" class="request-grid">
          <section
            v-for="p in posts"
            :key="p.post_id"
            class="request-card"
          >
            <div class="request-header">
              <div class="tutor-header">
                <img class="tutor-avatar" src="/public/boy.png" alt="Tutor avatar" />
                <h2 class="tutor-name">{{ p.tutor_name || p.name || 'Unknown User' }}</h2>
              </div>

              <div class="actions">
                <button class="btn-accept" @click="acceptPost(p.post_id)">Accept</button>
                <button class="btn-deny" @click="denyPost(p.post_id)">Deny</button>
              </div>
            </div>

            <div class="request-info">
              <p><strong>Email:</strong> {{ p.tutor_email || p.email || 'N/A' }}</p>
              <p><strong>Approval:</strong> {{ p.approval_status || 'Pending' }}</p>
              <p><strong>Class:</strong> {{ (p.department || 'N/A') }} {{ (p.course_no || '') }}</p>
              <p><strong>Session Type:</strong> {{ p.session_type || 'N/A' }}</p>
              <p><strong>Start Date:</strong> {{ p.start_date || 'N/A' }}</p>
              <p><strong>End Date:</strong> {{ p.end_date || 'N/A' }}</p>
              <p><strong>Status:</strong> {{ p.status || 'N/A' }}</p>
              <p><strong>Created:</strong> {{ p.created_at || 'N/A' }}</p>
            </div>
          </section>
        </div>

        <div v-else-if="!loading && !error" class="empty-state">
          No pending tutor posts available.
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


<template>
  <div class="tutor-dashboard">
    <aside class="sidebar">
      <div class="profile">
        <div class="avatar-placeholder" aria-hidden="true"></div>
        <div class="profile-info">
          <h2>{{ currentUser?.name || 'Tutor' }}</h2>
          <p>{{ currentUser?.email }}</p>
        </div>
      </div>

      <div class="sidebar-section">
        <h3>Selected Roles</h3>
        <ul class="role-list">
          <li :class="{ active: hasTutorRole }">Selected: Tutor</li>
          <li v-if="!hasTutorRole">Tutor access required</li>
          <li>Student</li>
          <li>Admin</li>
        </ul>
      </div>

      <div class="sidebar-section">
        <h3>My Tutor Posts</h3>
        <div v-if="posts.length === 0" class="muted">No posts yet</div>
        <ul v-else class="post-summary">
          <li v-for="post in posts" :key="post.id">
            <span class="post-title">{{ post.title || post.subject_expertise || 'Untitled Post' }}</span>
            <button class="link-button" @click="removePost(post.id)" :disabled="deletingPosts[post.id]">
              {{ deletingPosts[post.id] ? 'Removing...' : 'Delete' }}
            </button>
          </li>
        </ul>
      </div>
    </aside>

    <main class="content">
      <div class="page-header">
        <button class="back-button" type="button" @click="goBack">Back</button>
        <h1 class="page-title">Tutor Dashboard</h1>
      </div>

      <section class="requests-panel">
        <header>
          <h2>Request</h2>
          <div class="request-actions">
            <button class="chip" :class="{ active: requestFilter === 'pending' }" @click="requestFilter = 'pending'">Pending</button>
            <button class="chip" :class="{ active: requestFilter === 'responded' }" @click="requestFilter = 'responded'">Responded</button>
          </div>
        </header>

        <div v-if="loadingRequests" class="panel-placeholder">Loading requests...</div>
        <div v-else-if="requestError" class="panel-placeholder error">{{ requestError }}</div>
        <ul v-else class="request-list">
          <li v-for="request in filteredRequests" :key="request.id" class="request-card">
            <div class="request-header">
              <h3>{{ request.studentName || request.student_name || 'Student' }}</h3>
              <span class="status" :class="request.status?.toLowerCase() || 'pending'">{{ toLabel(request.status) }}</span>
            </div>
            <p class="request-subject">{{ request.subject || 'General help requested' }}</p>
            <p class="request-message">{{ request.message || request.description || 'No additional details provided.' }}</p>
            <div class="request-footer">
              <span class="timestamp">{{ formatDate(request.createdAt || request.created_at) }}</span>
            </div>
          </li>
          <li v-if="filteredRequests.length === 0" class="panel-placeholder">No requests to display.</li>
        </ul>
      </section>

      <section class="posts-panel">
        <header>
          <h2>Posts</h2>
          <button class="primary" @click="toggleCreateForm">{{ showCreateForm ? 'Cancel' : 'New Post' }}</button>
        </header>

        <transition name="fade">
          <form v-if="showCreateForm" class="post-form" @submit.prevent="handleCreatePost">
            <div class="form-row">
              <label for="title">Title</label>
              <input id="title" v-model="postForm.title" type="text" required placeholder="e.g. Calculus tutoring" />
            </div>
            <div class="form-row">
              <label for="subject">Subject Expertise</label>
              <input id="subject" v-model="postForm.subject_expertise" type="text" required placeholder="e.g. Math, Physics" />
            </div>
            <div class="form-row">
              <label for="availability">Availability</label>
              <input id="availability" v-model="postForm.availability" type="text" required placeholder="e.g. Mon & Wed 3-5 PM" />
            </div>
            <div class="form-row">
              <label for="description">Description</label>
              <textarea id="description" v-model="postForm.description" rows="4" placeholder="Add more details about your tutoring services"></textarea>
            </div>

            <div v-if="postError" class="form-error">{{ postError }}</div>

            <div class="form-actions">
              <button class="primary" type="submit" :disabled="creatingPost">
                {{ creatingPost ? 'Creating...' : 'Create Post' }}
              </button>
              <button class="ghost" type="button" @click="resetForm" :disabled="creatingPost">Clear</button>
            </div>
          </form>
        </transition>

        <div v-if="loadingPosts" class="panel-placeholder">Loading posts...</div>
        <div v-else-if="postListError" class="panel-placeholder error">{{ postListError }}</div>
        <ul v-else class="post-list">
          <li v-for="post in posts" :key="post.id" class="post-card">
            <header>
              <h3>{{ post.title || post.subject_expertise || 'Untitled Post' }}</h3>
              <span class="timestamp">{{ formatDate(post.createdAt || post.created_at) }}</span>
            </header>
            <p class="post-subject"><strong>Subject: </strong>{{ post.subject_expertise || 'N/A' }}</p>
            <p class="post-availability"><strong>Availability: </strong>{{ post.availability || 'N/A' }}</p>
            <p class="post-description">{{ post.description || 'No description provided yet.' }}</p>
            <button class="danger" @click="removePost(post.id)" :disabled="deletingPosts[post.id]">
              {{ deletingPosts[post.id] ? 'Deleting...' : 'Delete Post' }}
            </button>
          </li>
          <li v-if="posts.length === 0" class="panel-placeholder">You have no posts yet. Create one to get started!</li>
        </ul>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../../composables/useAuth.js';
import {
  getTutorRequests,
  getTutorPosts,
  createTutorPost,
  deleteTutorPost,
} from '../../services/api.js';

const router = useRouter();
const { user, isAuthenticated } = useAuth();

const currentUser = computed(() => user.value || null);
const hasTutorRole = computed(() => {
  const role = currentUser.value?.role;
  const roles = currentUser.value?.roles;
  if (Array.isArray(roles)) {
    return roles.includes('tutor');
  }
  return role === 'tutor';
});

const tutorId = computed(() =>
  currentUser.value?.tutor_id || currentUser.value?.id || currentUser.value?.user_id || null
);

// Temporarily allow unrestricted access
const canAccess = computed(() => true);

// Requests state
const requests = ref([]);
const loadingRequests = ref(false);
const requestError = ref('');
const requestFilter = ref('pending');

// Posts state
const posts = ref([]);
const loadingPosts = ref(false);
const postListError = ref('');
const postError = ref('');
const creatingPost = ref(false);
const deletingPosts = reactive({});
const showCreateForm = ref(false);

const postForm = reactive({
  title: '',
  subject_expertise: '',
  availability: '',
  description: '',
});

const formatDate = (value) => {
  if (!value) return 'Unknown time';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const toLabel = (status) => {
  if (!status) return 'Pending';
  const normalized = status.toString().toLowerCase();
  if (normalized === 'accepted') return 'Accepted';
  if (normalized === 'rejected' || normalized === 'denied') return 'Denied';
  if (normalized === 'responded') return 'Responded';
  return 'Pending';
};

const filteredRequests = computed(() => {
  if (requestFilter.value === 'pending') {
    return requests.value.filter((request) =>
      ['pending', 'requested'].includes((request.status || '').toLowerCase())
    );
  }
  if (requestFilter.value === 'responded') {
    return requests.value.filter((request) =>
      ['accepted', 'rejected', 'denied'].includes((request.status || '').toLowerCase())
    );
  }
  return requests.value;
});


const fetchRequests = async () => {
  // Temporarily skipping auth guard
  loadingRequests.value = true;
  requestError.value = '';
  try {
    const data = await getTutorRequests({ tutorId: tutorId.value });
    requests.value = Array.isArray(data) ? data : data.requests || [];
  } catch (error) {
    console.error('Failed to fetch tutor requests', error);
    requestError.value = error.message || 'Unable to load requests';
    requests.value = [];
  } finally {
    loadingRequests.value = false;
  }
};

const fetchPosts = async () => {
  // Temporarily skipping auth guard
  loadingPosts.value = true;
  postListError.value = '';
  try {
    const data = await getTutorPosts({ tutorId: tutorId.value });
    posts.value = Array.isArray(data) ? data : data.posts || [];
  } catch (error) {
    console.error('Failed to fetch tutor posts', error);
    postListError.value = error.message || 'Unable to load posts';
    posts.value = [];
  } finally {
    loadingPosts.value = false;
  }
};

const resetForm = () => {
  postForm.title = '';
  postForm.subject_expertise = '';
  postForm.availability = '';
  postForm.description = '';
};

const toggleCreateForm = () => {
  showCreateForm.value = !showCreateForm.value;
  if (!showCreateForm.value) {
    resetForm();
    postError.value = '';
  }
};

const handleCreatePost = async () => {
  // Temporarily skipping auth guard
  postError.value = '';
  creatingPost.value = true;
  try {
    const payload = {
      ...postForm,
      tutor_id: tutorId.value,
    };
    await createTutorPost(payload);
    resetForm();
    showCreateForm.value = false;
    await fetchPosts();
  } catch (error) {
    console.error('Failed to create tutor post', error);
    postError.value = error.message || 'Unable to create post';
  } finally {
    creatingPost.value = false;
  }
};

const removePost = async (postId) => {
  // Temporarily skipping auth guard
  if (!postId) return;
  deletingPosts[postId] = true;
  try {
    await deleteTutorPost(postId, { tutorId: tutorId.value });
    posts.value = posts.value.filter((post) => post.id !== postId);
  } catch (error) {
    console.error('Failed to delete tutor post', error);
    postListError.value = error.message || 'Unable to delete post';
  } finally {
    deletingPosts[postId] = false;
  }
};

const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/');
  }
};

onMounted(() => {
  // Temporarily skipping auth guard; load data immediately
  // ensureAccess();
  fetchRequests();
  fetchPosts();
});
</script>

<style scoped>
.tutor-dashboard {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 12px;
  padding: 8px 12px;
  background: #f4f4f4;
  min-height: calc(100vh - 80px);
}

.sidebar {
  background: #f5f9f1;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.profile {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-placeholder {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #d0d7cd;
}

.profile-info h2 {
  margin: 0;
  font-size: 20px;
  color: #253d2c;
}

.profile-info p {
  margin: 4px 0 0;
  font-size: 14px;
  color: #61705f;
}

.sidebar-section h3 {
  margin-bottom: 12px;
  font-size: 18px;
  color: #253d2c;
}

.role-list,
.post-summary {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.role-list li {
  padding: 8px 12px;
  border-radius: 20px;
  background: #d9d9d9;
  font-size: 14px;
  color: #253d2c;
}

.role-list li.active {
  background: #ffffff;
  font-weight: 600;
  box-shadow: inset 0 0 0 2px #253d2c;
}

.post-summary li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  border-radius: 12px;
  padding: 8px 12px;
  gap: 12px;
}

.post-title {
  flex: 1;
  font-weight: 600;
  color: #253d2c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-button {
  background: none;
  border: none;
  color: #007bff;
  cursor: pointer;
  font-size: 14px;
  padding: 4px 8px;
}

.link-button:disabled {
  color: #95a5a6;
  cursor: not-allowed;
}

.content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-content: start;
}

.page-header {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 0;
}

.page-title {
  margin: 0;
  font-size: 22px;
  color: #253d2c;
}

.back-button {
  border: 1px solid #253d2c;
  background: transparent;
  color: #253d2c;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.back-button:hover {
  background: #253d2c;
  color: #ffffff;
}

section {
  background: #ffffff;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

section header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

section header h2 {
  margin: 0;
  font-size: 24px;
  color: #253d2c;
}

.primary,
.danger,
.ghost {
  border: none;
  border-radius: 24px;
  padding: 8px 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}

.primary {
  background: #253d2c;
  color: #ffffff;
}

.primary:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}

.danger {
  background: #c0392b;
  color: #ffffff;
}

.danger:disabled {
  background: #e0a19a;
  cursor: not-allowed;
}

.ghost {
  background: transparent;
  color: #253d2c;
  border: 1px solid #253d2c;
}

.request-actions {
  display: flex;
  gap: 8px;
}

.chip {
  border: none;
  border-radius: 20px;
  padding: 6px 12px;
  background: #d9d9d9;
  cursor: pointer;
}

.chip.active {
  background: #253d2c;
  color: #ffffff;
}

.panel-placeholder {
  background: #f1f1f1;
  border-radius: 12px;
  padding: 12px;
  text-align: center;
  color: #61705f;
}

.panel-placeholder.error {
  color: #c0392b;
}

.request-list,
.post-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.request-card,
.post-card {
  background: #f6f6f6;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.request-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status {
  padding: 4px 12px;
  border-radius: 999px;
  text-transform: capitalize;
  font-size: 12px;
  font-weight: 600;
  background: #d9d9d9;
  color: #253d2c;
}

.status.accepted {
  background: #28a745;
  color: #ffffff;
}

.status.rejected,
.status.denied {
  background: #c0392b;
  color: #ffffff;
}

.request-subject,
.request-message,
.post-subject,
.post-availability,
.post-description {
  margin: 0;
  color: #253d2c;
}

.request-footer,
.post-card header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timestamp {
  font-size: 12px;
  color: #61705f;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #f6f6f6;
  border-radius: 12px;
  padding: 16px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row label {
  font-weight: 600;
  color: #253d2c;
}

.form-row input,
.form-row textarea {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #d9d9d9;
  font-size: 14px;
}

.form-row textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.form-error {
  color: #c0392b;
  font-weight: 600;
}

.muted {
  color: #61705f;
  font-size: 14px;
}

.no-access {
  min-height: calc(100vh - 80px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  padding: 24px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 1100px) {
  .tutor-dashboard {
    grid-template-columns: 1fr;
  }

  .sidebar {
    flex-direction: row;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 16px;
  }

  .sidebar-section,
  .profile {
    flex: 1 1 200px;
  }

  .content {
    grid-template-columns: 1fr;
  }
}
</style>

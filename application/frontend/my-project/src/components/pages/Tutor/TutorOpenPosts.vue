<script setup>
import { ref, onMounted } from 'vue'
import { getAcceptedUnfilledPosts } from '../../../services/api.js'

const openPosts = ref([])
const loading = ref(false)
const error = ref(null)

const fetchOpenPosts = async () => {
  loading.value = true
  error.value = null
  try {
    openPosts.value = await getAcceptedUnfilledPosts()
  } catch (err) {
    console.error(err)
    error.value = 'Failed to load open posts.'
    openPosts.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchOpenPosts)
</script>

<template>
  <div class="student-dashboard">
    <div class="dashboard-container">
      <div class="main-content">
        <div class="page-wrapper">
          <div class="active-sessions-page">

            <!-- HEADER (non-scrolling) -->
            <div class="page-header">
              <h1>My Open Tutor Posts</h1>
              <p class="subtitle">
                Approved posts that are visible to students but not yet filled
              </p>
            </div>

            <!-- STATES -->
            <div v-if="loading" class="state-text">
              Loading posts…
            </div>

            <div v-else-if="error" class="state-text error">
              {{ error }}
            </div>

            <!-- SCROLLING LIST -->
            <div v-else class="sessions-list">
              <div
                v-for="post in openPosts"
                :key="post.id"
                class="session-card"
              >
                <div class="session-header">
                  <div class="user-details">
                    <h3>{{ post.department }} {{ post.course_no }}</h3>
                    <span
                      class="session-type-badge"
                      :class="post.session_type.toLowerCase().replace('-', '')"
                    >
                      {{ post.session_type }}
                    </span>
                  </div>
                </div>

                <div class="session-body">
                  <div class="info-row">
                    <span class="label">Professor:</span>
                    <span class="value">{{ post.professor }}</span>
                  </div>

                  <div class="info-row" v-if="post.location">
                    <span class="label">Location:</span>
                    <span class="value">{{ post.location }}</span>
                  </div>

                  <div class="info-row">
                    <span class="label">Dates:</span>
                    <span class="value">{{ post.date_range }}</span>
                  </div>
                </div>

                <div v-if="post.description" class="detail-notes">
                  <span class="label">Description:</span>
                  <p class="value">{{ post.description }}</p>
                </div>

                <div
                  v-if="post.schedule && post.schedule.length"
                  class="schedule"
                >
                  <p class="schedule-label">Schedule:</p>
                  <ul>
                    <li
                      v-for="(slot, i) in post.schedule"
                      :key="i"
                    >
                      {{ slot }}
                    </li>
                  </ul>
                </div>
              </div>

              <div v-if="openPosts.length === 0" class="no-sessions">
                No open posts available.
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* PAGE LAYOUT */
.active-sessions-page {
  height: calc(90vh - 80px);
  padding-left: 16px;
  display: flex;
  flex-direction: column;
}

.page-header {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.page-header h1 {
  color: #253D2C;
  font-size: 32px;
  font-weight: 800;
}

.subtitle {
  color: #667770;
  font-size: 16px;
  font-weight: 600;
}

/* STATES */
.state-text {
  text-align: center;
  font-weight: 600;
  color: #667770;
  margin-top: 40px;
}

.state-text.error {
  color: #C62828;
}

/* SCROLLABLE LIST */
.sessions-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  padding-right: 6px;
}

/* CARD */
.session-card {
  background-color: #F5F9F1;
  border-radius: 12px;
  padding: 20px;
  border: 1.5px solid #DCE9DD;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.session-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* HEADER */
.session-header {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #E8F5E9;
}

.user-details h3 {
  color: #253D2C;
  font-size: 18px;
  font-weight: 700;
}

/* BADGE */
.session-type-badge {
  display: inline-block;
  margin-top: 4px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
}

.session-type-badge.zoom {
  background-color: #E3F2FD;
  color: #1565C0;
}

.session-type-badge.inperson {
  background-color: #E8F5E9;
  color: #2E7D32;
}

/* BODY */
.session-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-row {
  display: flex;
  gap: 8px;
  font-size: 15px;
}

.info-row .label {
  font-weight: 600;
  color: #667770;
}

.info-row .value {
  color: #253D2C;
  font-weight: 600;
}

/* DESCRIPTION */
.detail-notes {
  margin-top: 12px;
}

.detail-notes .label {
  display: block;
  font-weight: 600;
  color: #667770;
}

.detail-notes .value {
  color: #253D2C;
  font-weight: 600;
  line-height: 1.5;
}

/* SCHEDULE */
.schedule {
  margin-top: 12px;
}

.schedule-label {
  font-weight: 700;
  color: #253D2C;
}

.schedule ul {
  margin: 6px 0 0;
  padding-left: 18px;
}

.schedule li {
  font-weight: 600;
  color: #253D2C;
}

/* EMPTY STATE */
.no-sessions {
  text-align: center;
  padding: 40px;
  color: #667770;
  font-size: 18px;
  font-weight: 600;
}
</style>

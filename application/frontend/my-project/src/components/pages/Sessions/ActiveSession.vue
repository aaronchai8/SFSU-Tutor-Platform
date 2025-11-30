<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import Nav from '../../Nav.vue';
import UserSideDashboard from '../../SideComponents/UserSideDashboard.vue';
import axios from 'axios';

// ==========================================================
// STATE FOR API QUERY PARAMETERS
// ==========================================================
const sessions = ref([]);
const isLoading = ref(true);
const error = ref(null);

const searchQuery = ref('');
const selectedRole = ref('all');
const selectedSessionType = ref('all');
const selectedWeekday = ref('all');
const sortOrder = ref('upcoming'); 
const selectedSession = ref(null);

const availableWeekdays = [
    { label: 'All Days', value: 'all' },
    { label: 'Monday', value: 'Mon' },
    { label: 'Tuesday', value: 'Tue' },
    { label: 'Wednesday', value: 'Wed' },
    { label: 'Thursday', value: 'Thu' },
    { label: 'Friday', value: 'Fri' },
    { label: 'Saturday', value: 'Sat' },
    { label: 'Sunday', value: 'Sun' },
];

// ==========================================================
// API FETCH FUNCTION
// ==========================================================
const fetchSessions = async () => {
    isLoading.value = true;
    error.value = null;
    selectedSession.value = null; // Clear detail view on new fetch
    try {
        const params = new URLSearchParams();
        if (selectedRole.value !== 'all') {
            params.append('role', selectedRole.value);
        }
        if (searchQuery.value) {
            params.append('q', searchQuery.value);
        }
        if (selectedSessionType.value !== 'all') {
            params.append('session_type', selectedSessionType.value);
        }
        if (selectedWeekday.value !== 'all') {
            params.append('weekday', selectedWeekday.value);
        }

        // The API route is /sessions/active for future/current sessions
        const response = await axios.get(`/api/sessions/active?${params.toString()}`);
        sessions.value = response.data;

    } catch (err) {
        console.error("Error fetching active sessions:", err);
        error.value = "Failed to load active sessions. Please try again.";
    } finally {
        isLoading.value = false;
    }
};

// ==========================================================
// CLIENT-SIDE SORTING ONLY
// ==========================================================
const filteredSessions = computed(() => {
    const today = new Date();
    const MOCK_USER_ID = 201;

    // Map sessions with role info and determine active/upcoming
    let mapped = sessions.value.map(s => {
        const [startStr, endStr] = s.date_range.split(' - ');
        const start = new Date(startStr);
        const end = new Date(endStr);

        const role = s.tutor.id === MOCK_USER_ID ? 'tutor' : 'student';

        return {
            ...s,
            role_of_current_user: role,
            other_party: getOtherParty(s, role),
            isActive: start <= today && end >= today,
            isUpcoming: start > today
        };
    });

    // Filter based on sortOrder (active vs upcoming)
    if (sortOrder.value === 'upcoming') {
        mapped = mapped.filter(s => s.isUpcoming);
    } else {
        mapped = mapped.filter(s => s.isActive);
    }

    // Sort by start date ascending
    mapped.sort((a, b) => {
        const dateA = new Date(a.date_range.split(' - ')[0]);
        const dateB = new Date(b.date_range.split(' - ')[0]);
        return dateA - dateB;
    });

    // Clear detail view if the selected session is no longer visible
    if (selectedSession.value && !mapped.find(s => s.id === selectedSession.value.id)) {
        selectedSession.value = null;
    }

    return mapped;
});


onMounted(() => {
    fetchSessions();
});

watch([selectedRole, selectedSessionType, selectedWeekday, searchQuery], () => {
    fetchSessions();
});

// Helper to determine the 'other' party for display (now includes email)
const getOtherParty = (session, role) => {
    const other = role === 'student' ? session.tutor : session.student;
    return {
        id: other.id,
        name: other.name,
        email: other.email,
        image: other.image
    };
}

// Formatting helper
const formatDate = (dateRangeStr) => {
    const [start, end] = dateRangeStr.split(' - ');

    return new Date(start).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};

const selectSession = (session) => {
    selectedSession.value = session;
}
</script>

<template>
  <div class="student-dashboard">
    <!-- NAVBAR -->
    <Nav :showAuthLinks="false" />
<div class="dashboard-container">
  <!-- SIDEBAR -->
  <UserSideDashboard />

  <!-- MAIN CONTENT -->
  <div class="main-content">
    <div class="page-wrapper">
      <div class="active-sessions-page">
        <div class="page-header">
          <h1>Active & Upcoming Sessions</h1>
          <p class="subtitle">View your scheduled sessions</p>
        </div>

        <div class="filters-section">
          <div class="search-box">
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Search by name, subject, or professor..."
            />
          </div>

          <div class="filter-controls">
            <div class="filter-toggle">
              <button 
                class="filter-btn"
                :class="{ active: selectedRole === 'all' }"
                @click="selectedRole = 'all'"
              >
                All
              </button>
              <button 
                class="filter-btn"
                :class="{ active: selectedRole === 'tutor' }"
                @click="selectedRole = 'tutor'"
              >
                Tutor View
              </button>
              <button 
                class="filter-btn"
                :class="{ active: selectedRole === 'student' }"
                @click="selectedRole = 'student'"
              >
                Student View
              </button>
            </div>

            <select v-model="selectedSessionType" class="type-select">
              <option value="all">All Types</option>
              <option value="In-Person">In-Person</option>
              <option value="Zoom">Zoom</option>
            </select>
            
            <select v-model="selectedWeekday" class="day-select">
              <option 
                v-for="day in availableWeekdays" 
                :key="day.value" 
                :value="day.value"
              >
                {{ day.label }}
              </option>
            </select>

            <div class="sort-toggle">
              <button 
                class="sort-btn"
                :class="{ active: sortOrder === 'upcoming' }"
                @click="sortOrder = 'upcoming'"
              >
                Upcoming
              </button>
              <button 
                class="sort-btn"
                :class="{ active: sortOrder === 'active' }"
                @click="sortOrder = 'active'"
              >
                Active
              </button>
            </div>
          </div>
        </div>
        
        <div :class="['active-sessions-grid', { 'detail-open': selectedSession }]">
          <div v-if="isLoading" class="loading-state">
            <p>Loading sessions...</p>
          </div>
          <div v-else-if="error" class="error-state">
            <p>{{ error }}</p>
          </div>
          <div v-else class="sessions-list">
            <div 
              v-for="session in filteredSessions" 
              :key="session.id"
              class="session-card"
              :class="{ 'selected': selectedSession && selectedSession.id === session.id }"
              @click="selectSession(session)"
            >
              <div class="session-header">
                <div class="other-party-info">
                  <img :src="session.other_party.image" :alt="session.other_party.name" class="user-img" />
                  <div class="user-details">
                    <h3>{{ session.other_party.name }}</h3>
                    <span class="session-type-badge" :class="session.session_type.toLowerCase().replace('-', '')">
                      {{ session.session_type }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="session-body">
                <div class="info-row">
                  <span class="label">Course:</span>
                  <span class="value">{{ session.subject }}</span>
                </div>
                <div class="info-row">
                  <span class="label">{{ session.role_of_current_user === 'tutor' ? 'Student:' : 'Tutor:' }}</span>
                  <span class="value">{{ session.other_party.name }}</span>
                </div>
                <div v-if="session.location && session.session_type === 'In-Person'" class="info-row">
                  <span class="label">Location:</span>
                  <span class="value">{{ session.location }}</span>
                </div>
              </div>
            </div>

            <div v-if="filteredSessions.length === 0" class="no-sessions">
              <p>No active or upcoming sessions found.</p>
            </div>
          </div>

          <div v-if="selectedSession" class="detail-panel">
            <div class="detail-content">
              <div class="detail-header-info">
                <img :src="selectedSession.other_party.image" :alt="selectedSession.other_party.name" class="detail-user-img" />
                <h2>{{ selectedSession.other_party.name }}</h2>
                <p class="detail-email">{{ selectedSession.other_party.email }}</p>
                <span class="session-type-badge" :class="selectedSession.session_type.toLowerCase().replace('-', '')">
                  {{ selectedSession.session_type }}
                </span>
              </div>

              <div class="detail-grid">
                <div class="info-row">
                  <span class="label">Role:</span>
                  <span class="value">{{ selectedSession.role_of_current_user === 'tutor' ? 'Tutor' : 'Student' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Course:</span>
                  <span class="value">{{ selectedSession.subject }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Professor:</span>
                  <span class="value">{{ selectedSession.professor }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Duration:</span>
                  <span class="value">{{ selectedSession.date_range }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Schedule:</span>
                  <span class="value">{{ selectedSession.schedule.join(' • ') }}</span>
                </div>
                <div v-if="selectedSession.location && selectedSession.session_type === 'In-Person'" class="info-row">
                  <span class="label">Location:</span>
                  <span class="value">{{ selectedSession.location }}</span>
                </div>
              </div>

              <div class="detail-notes">
                <span class="label">Session Description:</span>
                <p class="value">{{ selectedSession.notes || 'No detailed description provided.' }}</p>
              </div>
            </div>
          </div>
        </div> <!-- end active-sessions-grid -->
      </div> <!-- end active-sessions-page -->
    </div> <!-- end page-wrapper -->
  </div> <!-- end main-content -->
</div> <!-- end dashboard-container -->


  </div> <!-- end student-dashboard -->
</template>


<style scoped>
.active-sessions-page {
    min-height: calc(100vh - 90px);
    background-color: #f4f4f4;
    padding: 30px 40px;
}

.page-header {
    margin-bottom: 24px;
}

.page-header h1 {
    color: #253D2C;
    font-size: 32px;
    font-weight: 800;
    margin: 0 0 8px 0;
}

.subtitle {
    color: #667770;
    font-size: 16px;
    margin: 0;
}

/* --- Filters Section (Minor class name updates for clarity) --- */
.filters-section {
    background-color: white;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.search-box input {
    width: 100%;
    padding: 14px 18px;
    border: 2px solid #E8F5E9;
    border-radius: 10px;
    font-size: 15px;
    outline: none;
    transition: border-color 0.2s ease;
}

.search-box input:focus {
    border-color: #253D2C;
}

.search-box input::placeholder {
    color: #9CA3AF;
}

.filter-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
}

.filter-toggle,
.sort-toggle {
    display: flex;
    gap: 4px;
    background-color: #F5F9F1;
    border-radius: 8px;
    padding: 4px;
}

.filter-btn,
.sort-btn {
    padding: 8px 16px;
    background-color: transparent;
    color: #253D2C;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.2s ease;
}

.filter-btn.active,
.sort-btn.active {
    background-color: #253D2C;
    color: white;
}

.filter-btn:hover:not(.active),
.sort-btn:hover:not(.active) {
    background-color: #E8F5E9;
}

.type-select, .day-select {
    padding: 10px 16px;
    border: 2px solid #E8F5E9;
    border-radius: 8px;
    background-color: white;
    color: #253D2C;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    outline: none;
    transition: border-color 0.2s ease;
}

.type-select:focus, .day-select:focus {
    border-color: #253D2C;
}

/* --- Sessions List & Grid --- */

.active-sessions-grid {
    display: grid;
    grid-template-columns: 1fr; /* Default to single column */
    gap: 20px;
}

.active-sessions-grid.detail-open {
    /* 🆕 When a session is selected, use a two-column layout */
    grid-template-columns: 2fr 1fr; 
}

.sessions-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.session-card {
    background-color: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    transition: all 0.2s ease;
    cursor: pointer; /* 🆕 Indicate clickability */
    border: 2px solid transparent;
}

.session-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
}

.session-card.selected {
    border-color: #253D2C; /* 🆕 Highlight selected card */
    background-color: #F5F9F1;
}

.session-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
    padding-bottom: 16px;
    border-bottom: 1px solid #E8F5E9;
}

.other-party-info { /* Renamed from .tutor-info */
    display: flex;
    align-items: center;
    gap: 14px;
}

.user-img { /* Renamed from .tutor-img */
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #E8F5E9;
}

.user-details h3 {
    color: #253D2C;
    font-size: 18px;
    font-weight: 700;
    margin: 0 0 6px 0;
}

.session-type-badge {
    /* Styles remain the same */
    display: inline-block;
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
}

.session-type-badge.zoom {
    background-color: #E3F2FD;
    color: #1565C0;
}

.session-type-badge.inperson { 
    background-color: #E8F5E9;
    color: #2E7D32;
}

.session-date {
    text-align: right;
}

.session-date .date {
    display: block;
    color: #667770;
    font-size: 14px;
    margin-bottom: 4px;
}

.session-date .time {
    display: block;
    color: #253D2C;
    font-weight: 600;
    font-size: 15px;
}

.session-body {
    display: grid;
    grid-template-columns: repeat(3, 1fr); /* 🆕 Adjusted to 3 columns for 3 data points */
    gap: 12px 20px;
}

.info-row {
    font-size: 15px;
    display: flex;
    gap: 8px;
}

.info-row .label {
    font-weight: 600;
    color: #667770;
}

.info-row .value {
    color: #253D2C;
}

.no-sessions {
    text-align: center;
    padding: 50px;
    color: #667770;
    font-size: 18px;
    grid-column: 1 / -1; /* Ensure it spans the whole area */
}

/* --- Detail Panel Styles --- */
.detail-panel {
    background-color: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    position: sticky; /* Keep it visible when scrolling the list */
    top: 30px; /* Adjust based on Nav height/padding */
    height: fit-content;
}

.detail-header-info {
    text-align: center;
    padding-bottom: 20px;
    margin-bottom: 20px;
    border-bottom: 1px solid #E8F5E9;
}

.detail-user-img {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    object-fit: cover;
    margin-bottom: 10px;
    border: 4px solid #F5F9F1;
}

.detail-header-info h2 {
    font-size: 22px;
    font-weight: 700;
    color: #253D2C;
    margin: 0 0 4px 0;
}

.detail-email {
    color: #667770;
    font-size: 14px;
    margin-bottom: 12px;
}

.detail-grid {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 20px;
}

.detail-notes {
    padding: 16px;
    background-color: #F5F9F1;
    border-radius: 8px;
    margin-bottom: 20px;
}

.detail-notes .label {
    display: block;
    margin-bottom: 8px;
}

.detail-notes .value {
    color: #253D2C;
    font-weight: 500;
    line-height: 1.5;
}

.detail-actions .action-btn {
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s;
}

.message-btn {
    background-color: #253D2C;
    color: white;
    border: 1px solid #253D2C;
}

.message-btn:hover {
    background-color: #385E42;
}

/* Media Query for smaller screens to make the detail view stack */
@media (max-width: 1024px) {
    .active-sessions-grid.detail-open {
        grid-template-columns: 1fr; /* Stack the list and the detail panel */
    }
    .detail-panel {
        position: relative;
        top: 0;
    }
}

.dashboard-container {
    display: flex;
    min-height: calc(100vh - 90px); /* adjust if your navbar is 90px */
    background-color: #f4f4f4;
}

.main-content {
    flex: 1;
    padding: 30px 40px;
    overflow-x: hidden;
}

</style>
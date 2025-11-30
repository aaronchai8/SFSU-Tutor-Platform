<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import Nav from '../../Nav.vue';
import UserSideDashboard from '../../SideComponents/UserSideDashboard.vue';
import axios from 'axios';

// ==========================================================
// STATE FOR API QUERY PARAMETERS
// These reactive variables will be used to construct the URL
// query string when fetching real data.
// ==========================================================
const sessions = ref([]); // EMPTY ARRAY to hold API data
const isLoading = ref(true); // Loading state
const error = ref(null); // Error state

const searchQuery = ref('');
const selectedRole = ref('all'); // API: role. Options: 'all', 'tutor', 'student'
const selectedSessionType = ref('all'); // API: session_type. Options: 'In-Person', 'Zoom', 'all'
const selectedWeekday = ref('all'); // API: weekday. Options: 'Mon', 'Tue', etc., 'all'
const sortOrder = ref('newest'); // This remains client-side as the API doesn't support it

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
    try {
        // Construct query parameters based on current filter state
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

        // The mock authentication middleware will supply the userId
        // The API route is /sessions/completed
        const response = await axios.get(`/api/sessions/completed?${params.toString()}`);
        
        // The response data is the list of sessions (already filtered and structured by the backend)
        sessions.value = response.data;

    } catch (err) {
        console.error("Error fetching completed sessions:", err);
        error.value = "Failed to load sessions. Please try again.";
    } finally {
        isLoading.value = false;
    }
};

// ==========================================================
// CLIENT-SIDE SORTING
// ==========================================================
const filteredSessions = computed(() => {
    let result = sessions.value;
    
    // Sort logic remains client-side
    result = [...result].sort((a, b) => {
        // Use the end date of the date_range for sorting
        // NOTE: The API already returns data sorted by tp.start_date, but this
        // client-side sort handles the user-selected sort order based on the END date.
        const dateAStr = a.date_range.split(' - ')[1];
        const dateBStr = b.date_range.split(' - ')[1];
        const dateA = new Date(dateAStr);
        const dateB = new Date(dateBStr);

        // Sort by end date
        return sortOrder.value === 'newest' ? dateB.getTime() - dateA.getTime() : dateA.getTime() - dateB.getTime();
    });

    // Manually add the role_of_current_user helper now because the API doesn't
    // send it, and the component relies on it. Assume the MOCK_USER_ID is 201.
    const MOCK_USER_ID = 201; 
    return result.map(s => ({
        ...s,
        role_of_current_user: s.tutor.id === MOCK_USER_ID ? 'tutor' : 'student'
    }));
});

onMounted(() => {
    fetchSessions();
});

// Watch for changes in filter inputs to re-fetch data
watch([selectedRole, selectedSessionType, selectedWeekday, searchQuery], () => {
    fetchSessions();
});

// Helper to determine the 'other' party for display
const getOtherParty = (session) => {
    if (session.role_of_current_user === 'student') {
        return session.tutor;
    } else {
        return session.student;
    }
}

// Formatting helper
const formatDate = (dateRangeStr) => {
    const [start, end] = dateRangeStr.split(' - ');
    return new Date(end).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
};
</script>

<template>
    <div class="student-dashboard">
        <Nav :showAuthLinks="false" />

        <div class="dashboard-container">
            <UserSideDashboard />

            <div class="main-content">
                <div class="page-wrapper">
                    <div class="completed-sessions-page">
                        <div class="page-header">
                            <h1>Completed Sessions</h1>
                            <p class="subtitle">View your past tutoring sessions</p>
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

                                <select v-model="selectedSessionType" class="subject-select">
                                    <option value="all">All Types</option>
                                    <option value="In-Person">In-Person</option>
                                    <option value="Zoom">Zoom</option>
                                </select>
                                
                                <select v-model="selectedWeekday" class="subject-select">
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
                                        :class="{ active: sortOrder === 'newest' }"
                                        @click="sortOrder = 'newest'"
                                    >
                                        Newest
                                    </button>
                                    <button 
                                        class="sort-btn"
                                        :class="{ active: sortOrder === 'oldest' }"
                                        @click="sortOrder = 'oldest'"
                                    >
                                        Oldest
                                    </button>
                                </div>
                            </div>
                        </div>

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
                            >
                                <div class="session-header">
                                    <div class="tutor-info">
                                        <img :src="getOtherParty(session).image" :alt="getOtherParty(session).name" class="tutor-img" />
                                        <div class="tutor-details">
                                            <h3>{{ getOtherParty(session).name }}</h3>
                                            <span class="session-type-badge" :class="session.session_type.toLowerCase().replace('-', '')">
                                                {{ session.session_type }}
                                            </span>
                                        </div>
                                    </div>

                                    <div class="session-date">
                                        <span class="date">Completed: {{ formatDate(session.date_range) }}</span>
                                        <span class="time">{{ session.schedule.join(' • ') }}</span>
                                    </div>
                                </div>

                                <div class="session-body">
                                    <div class="info-row">
                                        <span class="label">Course:</span>
                                        <span class="value">{{ session.subject }}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">Professor:</span>
                                        <span class="value">{{ session.professor }}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">Duration:</span>
                                        <span class="value">{{ session.date_range }}</span>
                                    </div>
                                    <div v-if="session.location && session.session_type === 'In-Person'" class="info-row">
                                        <span class="label">Location:</span>
                                        <span class="value">{{ session.location }}</span>
                                    </div>
                                    <div v-if="session.notes" class="info-row notes">
                                        <span class="label">Notes:</span>
                                        <span class="value">{{ session.notes }}</span>
                                    </div>
                                </div>
                            </div>

                            <div v-if="filteredSessions.length === 0" class="no-sessions">
                                <p>No completed sessions found.</p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

        </div>
    </div>
</template>


<style scoped>
.completed-sessions-page {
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

/* Filters Section */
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

.subject-select { /* Name kept from original, but now used for type/day */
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

.subject-select:focus {
    border-color: #253D2C;
}

/* Sessions List */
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
}

.session-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
}

.session-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
    padding-bottom: 16px;
    border-bottom: 1px solid #E8F5E9;
}

.tutor-info {
    display: flex;
    align-items: center;
    gap: 14px;
}

.tutor-img {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #E8F5E9;
}

.tutor-details h3 {
    color: #253D2C;
    font-size: 18px;
    font-weight: 700;
    margin: 0 0 6px 0;
}

.session-type-badge {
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

.session-type-badge.in-person { /* Note the use of hyphen in class name */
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
    grid-template-columns: repeat(2, 1fr);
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
}

.dashboard-container {
    display: flex;
    min-height: calc(100vh - 90px); /* adjust for navbar */
}

.main-content {
    flex: 1; /* take remaining space beside sidebar */
    padding: 30px 40px;
}

</style>

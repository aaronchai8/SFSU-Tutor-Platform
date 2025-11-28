<script setup>
import { ref, computed } from 'vue';
import Nav from '../../Nav.vue';

// Mock data for completed sessions
const sessions = ref([
    {
        id: 1,
        tutorName: 'Dr. Sarah Chen',
        tutorImage: '/public/female.png',
        subject: 'CSC 648',
        professor: 'Dr. Smith',
        date: '2024-11-15',
        time: '2:00 PM - 3:30 PM',
        location: 'Library Room 204',
        sessionType: 'In-Person',
        notes: 'Covered software engineering principles and design patterns.'
    },
    {
        id: 2,
        tutorName: 'Mike Johnson',
        tutorImage: '/public/boy.png',
        subject: 'MATH 226',
        professor: 'Dr. Williams',
        date: '2024-11-12',
        time: '10:00 AM - 11:00 AM',
        location: 'Online (Zoom)',
        sessionType: 'Online',
        notes: 'Calculus integration techniques review.'
    },
    {
        id: 3,
        tutorName: 'Emily Davis',
        tutorImage: '/public/female2.png',
        subject: 'PHYS 111',
        professor: 'Dr. Brown',
        date: '2024-11-08',
        time: '4:00 PM - 5:30 PM',
        location: 'Science Building 301',
        sessionType: 'In-Person',
        notes: 'Mechanics and motion problems practice.'
    },
    {
        id: 4,
        tutorName: 'James Lee',
        tutorImage: '/public/boy2.png',
        subject: 'CSC 340',
        professor: 'Dr. Garcia',
        date: '2024-11-05',
        time: '1:00 PM - 2:00 PM',
        location: 'Online (Zoom)',
        sessionType: 'Online',
        notes: 'Database normalization and SQL queries.'
    },
    {
        id: 5,
        tutorName: 'Dr. Sarah Chen',
        tutorImage: '/public/female.png',
        subject: 'CSC 648',
        professor: 'Dr. Smith',
        date: '2024-10-28',
        time: '2:00 PM - 3:30 PM',
        location: 'Library Room 204',
        sessionType: 'In-Person',
        notes: 'Agile methodology and sprint planning.'
    }
]);

// Filters
const searchQuery = ref('');
const filterType = ref('all'); // all, online, in-person
const sortOrder = ref('newest'); // newest, oldest

// Get unique subjects for filter dropdown
const subjects = computed(() => {
    const uniqueSubjects = [...new Set(sessions.value.map(s => s.subject))];
    return ['All Subjects', ...uniqueSubjects];
});
const selectedSubject = ref('All Subjects');

// Filtered and sorted sessions
const filteredSessions = computed(() => {
    let result = sessions.value;

    // Search filter
    if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        result = result.filter(s => 
            s.tutorName.toLowerCase().includes(query) ||
            s.subject.toLowerCase().includes(query) ||
            s.professor.toLowerCase().includes(query)
        );
    }

    // Session type filter
    if (filterType.value !== 'all') {
        const type = filterType.value === 'online' ? 'Online' : 'In-Person';
        result = result.filter(s => s.sessionType === type);
    }

    // Subject filter
    if (selectedSubject.value !== 'All Subjects') {
        result = result.filter(s => s.subject === selectedSubject.value);
    }

    // Sort
    result = [...result].sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return sortOrder.value === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
});

const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
};
</script>

<template>
    <div class="page-wrapper">
        <Nav />
        <div class="completed-sessions-page">
        <div class="page-header">
            <h1>Completed Sessions</h1>
            <p class="subtitle">View your past tutoring sessions</p>
        </div>

        <!-- Filters Section -->
        <div class="filters-section">
            <div class="search-box">
                <input 
                    v-model="searchQuery"
                    type="text" 
                    placeholder="Search by tutor, subject, or professor..."
                />
            </div>

            <div class="filter-controls">
                <!-- Session Type Toggle -->
                <div class="filter-toggle">
                    <button 
                        class="filter-btn"
                        :class="{ active: filterType === 'all' }"
                        @click="filterType = 'all'"
                    >
                        All
                    </button>
                    <button 
                        class="filter-btn"
                        :class="{ active: filterType === 'online' }"
                        @click="filterType = 'online'"
                    >
                        Online
                    </button>
                    <button 
                        class="filter-btn"
                        :class="{ active: filterType === 'in-person' }"
                        @click="filterType = 'in-person'"
                    >
                        In-Person
                    </button>
                </div>

                <!-- Subject Dropdown -->
                <select v-model="selectedSubject" class="subject-select">
                    <option v-for="subject in subjects" :key="subject" :value="subject">
                        {{ subject }}
                    </option>
                </select>

                <!-- Sort Toggle -->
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

        <!-- Sessions List -->
        <div class="sessions-list">
            <div 
                v-for="session in filteredSessions" 
                :key="session.id"
                class="session-card"
            >
                <div class="session-header">
                    <div class="tutor-info">
                        <img :src="session.tutorImage" :alt="session.tutorName" class="tutor-img" />
                        <div class="tutor-details">
                            <h3>{{ session.tutorName }}</h3>
                            <span class="session-type-badge" :class="session.sessionType.toLowerCase().replace('-', '')">
                                {{ session.sessionType }}
                            </span>
                        </div>
                    </div>
                    <div class="session-date">
                        <span class="date">{{ formatDate(session.date) }}</span>
                        <span class="time">{{ session.time }}</span>
                    </div>
                </div>

                <div class="session-body">
                    <div class="info-row">
                        <span class="label">Subject:</span>
                        <span class="value">{{ session.subject }}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Professor:</span>
                        <span class="value">{{ session.professor }}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Location:</span>
                        <span class="value">{{ session.location }}</span>
                    </div>
                    <div class="info-row notes">
                        <span class="label">Notes:</span>
                        <span class="value">{{ session.notes }}</span>
                    </div>
                </div>
            </div>

            <div v-if="filteredSessions.length === 0" class="no-sessions">
                <p>No completed sessions found</p>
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

.subject-select {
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

.session-type-badge.online {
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
    color: #253D2C;
    font-weight: 700;
    font-size: 15px;
}

.session-date .time {
    display: block;
    color: #667770;
    font-size: 14px;
    margin-top: 4px;
}

.session-body {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}

.info-row {
    display: flex;
    gap: 8px;
}

.info-row.notes {
    grid-column: 1 / -1;
}

.info-row .label {
    color: #667770;
    font-weight: 600;
    font-size: 14px;
}

.info-row .value {
    color: #253D2C;
    font-weight: 500;
    font-size: 14px;
}

.no-sessions {
    text-align: center;
    padding: 60px 20px;
    background-color: white;
    border-radius: 12px;
}

.no-sessions p {
    color: #667770;
    font-size: 16px;
    font-weight: 600;
    margin: 0;
}

/* Responsive */
@media (max-width: 768px) {
    .completed-sessions-page {
        padding: 20px;
    }

    .filter-controls {
        flex-direction: column;
        align-items: stretch;
    }

    .filter-toggle,
    .sort-toggle {
        justify-content: center;
    }

    .session-header {
        flex-direction: column;
        gap: 12px;
    }

    .session-date {
        text-align: left;
    }

    .session-body {
        grid-template-columns: 1fr;
    }
}
</style>


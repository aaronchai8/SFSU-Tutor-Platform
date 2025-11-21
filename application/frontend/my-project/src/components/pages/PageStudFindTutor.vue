<script setup>
import { ref } from 'vue';
import Nav from '../Nav.vue';
import UserSideDashboard from '../SideComponents/UserSideDashboard.vue';
import StudentRequestList from '../cards/StudentRequestList.vue';

// Mock data for student's sent requests
const studentRequests = ref([
    {
        id: 1,
        tutorName: 'John Smith',
        subject: 'Mathematics',
        message: 'I need help with calculus homework. Can we schedule a session?',
        date: '2024-01-15',
        status: 'pending'
    },
    {
        id: 2,
        tutorName: 'Sarah Johnson',
        subject: 'World History',
        message: 'Looking for tutoring on European history topics.',
        date: '2024-01-14',
        status: 'accepted'
    },
    {
        id: 3,
        tutorName: 'Michael Chen',
        subject: 'Physics',
        message: 'Need assistance with mechanics and thermodynamics.',
        date: '2024-01-13',
        status: 'denied'
    },
    {
        id: 4,
        tutorName: 'Emily Davis',
        subject: 'Chemistry',
        message: 'Can you help me prepare for my organic chemistry exam?',
        date: '2024-01-12',
        status: 'accepted'
    }
]);
</script>

<template>
    <div class="student-dashboard">
        <Nav :showAuthLinks="false" />
        <div class="dashboard-container">
            <!-- Left Sidebar -->
            <UserSideDashboard />

            <!-- Main Content Area -->
            <div class="main-content">
                <!-- Request Section (Left) -->
                <StudentRequestList :requests="studentRequests" />

                <!-- Placeholder Section (Right) -->
                <div class="placeholder-section">
                    <div class="placeholder-content">
                        <h2>Future Features</h2>
                        <p>This section is reserved for upcoming features.</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.student-dashboard {
    min-height: 100vh;
    background-color: #f4f4f4;
}

.dashboard-container {
    display: flex;
    width: 100%;
    min-height: calc(100vh - 80px);
}

.main-content {
    flex: 1;
    display: flex;
    gap: 0;
    background-color: white;
}

.placeholder-section {
    flex: 1;
    padding: 20px;
    background-color: #F5F9F1;
    display: flex;
    align-items: center;
    justify-content: center;
}

.placeholder-content {
    text-align: center;
    color: #253D2C;
}

.placeholder-content h2 {
    font-size: 24px;
    font-weight: 700;
    margin: 0 0 12px 0;
}

.placeholder-content p {
    font-size: 16px;
    color: #68BA7F;
    margin: 0;
}

/* Responsive design */
@media (max-width: 1200px) {
    .main-content {
        flex-direction: column;
    }
}

@media (max-width: 768px) {
    .dashboard-container {
        flex-direction: column;
    }
}
</style>
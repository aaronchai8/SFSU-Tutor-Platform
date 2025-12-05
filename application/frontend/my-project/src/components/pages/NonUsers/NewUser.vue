<script setup>
import { ref } from 'vue';
import Nav from '../../Nav.vue';
import UserSideDashboard from '../../SideComponents/UserSideDashboard.vue';
import StudentRequestList from '../../cards/RequestList/StudentRequestList.vue';
import TutorProfile from '../../cards/TutorProfile.vue';

// All available tutors
const studentRequests = ref([
    {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        subject: 'Mathematics',
        location: 'Library - Room 101',
        date: 'Available Mon-Wed',
        schedule: 'Mon-Wed 2-4pm',
        professor: 'Dr. Anderson',
        status: 'free',
        image: "/public/boy.png"
    },
    {
        id: 2,
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        subject: 'World History',
        location: 'Study Hall B',
        date: 'Available Tue-Thu',
        schedule: 'Tue-Thu 3-5pm',
        status: 'free',
        image: "/public/female3.png"
    },
    {
        id: 3,
        name: 'Michael Chen',
        email: 'mchen@example.com',
        subject: 'Physics',
        location: 'Science Lab',
        date: 'Available Mon-Fri',
        schedule: 'Mon-Fri 1-3pm',
        professor: 'Dr. Williams',
        status: 'free',
        image: "/public/boy3.png"
    },
    {
        id: 4,
        name: 'Emily Davis',
        email: 'emily.d@example.com',
        subject: 'Chemistry',
        location: 'Room 305',
        date: 'Available Wed-Fri',
        schedule: 'Wed-Fri 10am-12pm',
        status: 'free',
        image: "/public/female2.png"
    },
    {
        id: 5,
        name: 'David Martinez',
        email: 'david.m@example.com',
        subject: 'English Literature',
        location: 'Library - Room 203',
        date: 'Available Tue-Thu',
        schedule: 'Tue-Thu 4-6pm',
        status: 'pending',
        image: "/public/boy2.png",
        notes: "I can help you with essay writing and analysis."
    }
]);

const selectedTutor = ref(null);

// Handler updates status when user clicks "Submit Request" from list
const updateRequestStatus = ({ request, action }) => {
    const req = studentRequests.value.find(r => r.id === request.id);
    if (req) {
        req.status = action;
    }
};

// Handler for when user submits request from profile page
const handleProfileRequest = ({ tutor, message }) => {
    const req = studentRequests.value.find(r => r.id === tutor.id);
    if (req) {
        req.status = 'pending';
    }
    console.log('Request submitted:', { tutor: tutor.name, message });
};

// Handler for when user clicks on a tutor card
const viewTutorProfile = (tutor) => {
    selectedTutor.value = tutor;
};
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
                <StudentRequestList 
                    :tutors="studentRequests"
                    @update-status="updateRequestStatus"
                    @view-profile="viewTutorProfile"
                />
                
                <!-- Right Section: Tutor Profile or Placeholder -->
                <TutorProfile 
                    v-if="selectedTutor"
                    :tutor="selectedTutor"
                    @submit-request="handleProfileRequest"
                />
                
                <div v-else class="placeholder-section">
                    <div class="placeholder-content">
                        <h2>Select a Tutor</h2>
                        <p>Click on a tutor card to view their profile and submit a request.</p>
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
    font-weight: 600;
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
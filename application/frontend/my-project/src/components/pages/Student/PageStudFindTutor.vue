<script setup>
import { ref } from 'vue';
import StudentRequestList from '../../cards/RequestList/StudentRequestList.vue';
import TutorProfile from '../../cards/TutorProfile.vue';
import axios from 'axios';

const loading = ref(false);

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
        image: "/boy.png"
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
        image: "/female3.png"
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
        image: "/boy3.png"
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
        image: "/female2.png"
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
        image: "/boy2.png",
        notes: "I can help you with essay writing and analysis."
    }
]);

const selectedTutor = ref(null);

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
    // try {
    //     await axios.post('/api/student/requests', {
    //         tutorId: tutor.id,
    //         message: message
    //     });
    // } catch (err) {
    //     console.error("Error submitting request:", err);
    // } finally {
    //     loading.value = false;
    // }
};

const viewTutorProfile = (tutor) => {
    selectedTutor.value = tutor;
};
</script>

<template>
    <div class="student-dashboard">
        <div class="dashboard-container">
            
            <div class="main-content">
                <StudentRequestList 
                    :tutors="studentRequests"
                    @update-status="updateRequestStatus"
                    @view-profile="viewTutorProfile"
                />
                
                <TutorProfile 
                    v-if="selectedTutor"
                    :tutor="selectedTutor"
                    @submit-request="handleProfileRequest"
                />
                
                <div v-else class="placeholder-section">
                    <div class="placeholder-content">
                        <h2>Select a Tutor</h2>
                        <p>Click on a tutor card to view their profile</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.student-dashboard {
    max-height: calc(100vh - 90px);
}

.dashboard-container {
    display: flex;
    width: 100%;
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
    height: calc(100vh - 80px);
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

@media (max-width: 1200px) {
    .main-content {
        flex-direction: column;
    }

    .placeholder-section {
        height: auto;
        min-height: 200px;
    }
}

@media (max-width: 768px) {
    .student-dashboard {
        max-height: none;
    }

    .dashboard-container {
        flex-direction: column;
    }

    .main-content {
        flex-direction: column;
    }

    .placeholder-section {
        height: auto;
        min-height: 150px;
        padding: 30px 20px;
    }

    .placeholder-content h2 {
        font-size: 20px;
    }

    .placeholder-content p {
        font-size: 14px;
    }
}

@media (max-width: 480px) {
    .placeholder-section {
        padding: 25px 15px;
        min-height: 120px;
    }

    .placeholder-content h2 {
        font-size: 18px;
        margin-bottom: 8px;
    }

    .placeholder-content p {
        font-size: 13px;
    }
}
</style>

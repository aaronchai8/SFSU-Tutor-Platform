<script setup>
import { ref, onMounted } from 'vue';
import StudentRequestList from '../../cards/RequestList/StudentRequestList.vue';
import TutorProfile from '../../cards/TutorProfile.vue';
import { getStudentRequests } from '../../../services/api.js';

const loading = ref(false);
const studentRequests = ref([]);
const selectedTutor = ref(null);

onMounted(async () => {
    loading.value = true;
    try {
        studentRequests.value = await getStudentRequests();
    } catch (err) {
        console.error('Failed to load student requests:', err);
    } finally {
        loading.value = false;
    }
});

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
                    @view-profile="viewTutorProfile"
                />

                <TutorProfile
                    v-if="selectedTutor"
                    :tutor="selectedTutor"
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

<script setup>
import Nav from '../Nav.vue'
import UserSideDashboard from '../SideComponents/TutorUserSideDashboard.vue';
import TutorProfile from '../cards/TutorProfile.vue'

// Added a dummy just to test display
const dummyTutor = {
    id: 101,           
    userId: 1,         
    name: 'John Doe',
    email: 'johndoe@sfsu.edu',
    subject: 'Database Systems',
    schedule: 'Mon/Wed/Fri 2-5pm',
    professor: 'John Smith',
    notes: 'Can help with SQL queries and normalization.'
}
</script>

<template>
    <Nav />
    <div class="dashboard-container">
        <UserSideDashboard />
        <div class="main-content">
            <TutorProfile :tutor="dummyTutor" />
        </div>
    </div>
</template>

<style scoped>
.dashboard-container {
    display: flex;
    width: 100%;
}
.main-content {
    flex-grow: 1;
    padding-left: 20px;
}
</style>


<script setup>
import DashBoardTutor from '../../cards/DashBoardTutor.vue';
import Nav from '../../Nav.vue';
</script>

<template>
    <Nav/>
    <div class="student-dashboard">
        <div class="dashboard-container">
            <div class="main-content">
                <DashBoardTutor />
            </div>
        </div>
    </div>
</template>

<style scoped>
.student-dashboard {
    max-height: calc(90vh - 80px);
}

.dashboard-container {
    display: flex;
    width: 100%;
}

.main-content {
    flex: 1;
    display: flex;
    background-color: white;
}

.placeholder-section {
    flex: 1;
    padding: 20px;
    background-color: #F5F9F1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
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
}

@media (max-width: 768px) {
    .dashboard-container {
        flex-direction: column;
    }
}
</style>
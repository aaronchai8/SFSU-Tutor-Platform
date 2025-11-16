<script setup>
    import { useRouter } from 'vue-router';
    import SelectedButton from '../buttons/SelectedButton.vue';

    const router = useRouter();

    const navigateToTutor = () => {
        router.push('/tutor/dashboard');
    };
</script>

<template>
  <nav class="UserSideDashboardApp">
    <div class="role-selection">
        <h2>Selected Roles</h2>
        <SelectedButton :isSelected="true">Student</SelectedButton>
        <SelectedButton :isSelected="false" @click="navigateToTutor">Tutor</SelectedButton>
    </div>
    <div class="request-status">
        <h2>Request Status</h2>
        <p>Denied: Tutor name</p>
        <p>Accepted: Tutor name</p>
    </div>
  </nav>
</template>

<style scoped>
    .UserSideDashboardApp {
        width: 250px;
        background-color: #F5F9F1;
        height: calc(100vh - 80px);
        padding: 20px 20px;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 24px;
    }

    h2{
        color: #253D2C;
        font-size: 24px;
        margin: 0;
    }

    .role-selection {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .request-status p {
        font-size: 18px;
        color: white;
        font-weight: 600;
        background-color: #253D2C;
        padding: 6px 12px;
        border-radius: 4px;
        margin: 0;
    }

    .request-status {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }



</style>

<script setup>
    import SelectedButton from '../buttons/SelectedButton.vue';
</script>

<template>
  <nav class="UserSideDashboardApp">
    <div class="role-selection">
        <h2>Selected Roles</h2>
        <SelectedButton :isSelected="false">Student</SelectedButton>
        <SelectedButton :isSelected="false">Tutor</SelectedButton>
        <SelectedButton :isSelected="true">Admin</SelectedButton>
    </div>
    <div class="request-status">
        <h2>Admin Action Log</h2>
        <p>Accepted: Tutor Post #1</p>
        <p>Denied: Tutor Post #2</p>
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

<script setup>
    import DashBoardTutor from '../../cards/DashBoardTutor.vue';
    import Nav from '../../Nav.vue';
    import UserSideDashboard from '../../SideComponents/UserSideDashboard.vue';
</script>

<template>
    <Nav :showAuthLinks="false" />
    <div class="dashboard-container">
        <UserSideDashboard />
        <div class="main-content"> 
            <DashBoardTutor />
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
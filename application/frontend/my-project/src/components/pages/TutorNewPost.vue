<script setup>
    import TutorPostCard from '../cards/TutorPostCard.vue';
    import Nav from '../Nav.vue';
    import UserSideDashboard from '../SideComponents/TutorUserSideDashboard.vue';
</script>

<template>
    <Nav />
    <div class="dashboard-container">
        <UserSideDashboard />
        <div class="main-content"> 
            <TutorPostCard />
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
}

@media (max-width: 768px) {
    .dashboard-container {
        flex-direction: column;
    }

    .dashboard-container > *:first-child {
        display: none;
    }
}
</style>
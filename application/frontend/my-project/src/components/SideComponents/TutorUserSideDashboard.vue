<script setup>
    import { ref } from 'vue';
    import SelectedButton from '../buttons/SelectedButton.vue';

    const props = defineProps({
        posts: {
            type: Array,
            default: () => []
        }
    });

    const emit = defineEmits(['post-selected']);

    const selectPost = (post) => {
        emit('post-selected', post);
    };
</script>

<template>
  <nav class="UserSideDashboardApp">
    <!-- User Avatar -->
    <div class="user-avatar">
        <div class="avatar-circle">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="#253D2C"/>
                <path d="M12 14C7.58172 14 4 16.6863 4 20V22H20V20C20 16.6863 16.4183 14 12 14Z" fill="#253D2C"/>
            </svg>
        </div>
    </div>

    <!-- Role Selection -->
    <div class="role-selection">
        <h2>Selected Roles</h2>
        <SelectedButton :isSelected="false">Student</SelectedButton>
        <SelectedButton :isSelected="true">Tutor</SelectedButton>
        <SelectedButton :isSelected="false">Admin</SelectedButton>
    </div>

    <!-- My Tutor Posts -->
    <div class="request-status">
        <h2>My Tutor Posts</h2>
        <div 
            v-for="post in posts" 
            :key="post.id"
            class="post-item"
            :class="{ 'selected': post.selected }"
            @click="selectPost(post)"
        >
            <span class="post-status">{{ post.status }}:</span>
            <span class="post-name">{{ post.name }}</span>
        </div>
        <div v-if="posts.length === 0" class="no-posts">
            <p>No posts yet</p>
        </div>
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

    .user-avatar {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-bottom: 8px;
    }

    .avatar-circle {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background-color: #E8F5E9;
        display: flex;
        justify-content: center;
        align-items: center;
        border: 2px solid #253D2C;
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

    .request-status {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .post-item {
        font-size: 16px;
        color: white;
        font-weight: 600;
        background-color: #253D2C;
        padding: 8px 12px;
        border-radius: 6px;
        margin: 0;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .post-item:hover {
        background-color: #2E6F40;
        transform: translateX(4px);
    }

    .post-item.selected {
        background-color: #68BA7F;
        color: #253D2C;
    }

    .post-status {
        font-size: 14px;
        opacity: 0.9;
    }

    .post-name {
        font-size: 16px;
    }

    .no-posts {
        color: #253D2C;
        font-size: 14px;
        text-align: center;
        padding: 12px;
    }

    .no-posts p {
        margin: 0;
        opacity: 0.7;
    }
</style>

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
    <!-- Role Selection -->
    <div class="role-selection">
        <h2>Selected Roles</h2>
        <SelectedButton :isSelected="false">Student</SelectedButton>
        <SelectedButton :isSelected="true">Tutor</SelectedButton>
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

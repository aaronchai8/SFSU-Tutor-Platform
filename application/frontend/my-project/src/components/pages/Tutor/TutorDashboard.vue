<script setup>
import { ref, onMounted } from 'vue';
import TutorRequestList from '../../cards/RequestList/TutorRequestList.vue';
import TutorPostsSection from '../../cards/TutorPostsSection.vue';
import { getTutorRequests, decidePostRequest } from '../../../services/api.js';

const tutorPosts = ref([
    {
        id: 1,
        name: 'Math',
        subject: 'Mathematics',
        professor: 'Dr. Smith',
        availability: 'Mon/Wed 6–9pm',
        notes: 'Specializing in calculus and algebra',
        status: 'Denied',
        selected: false
    },
    {
        id: 2,
        name: 'History',
        subject: 'World History',
        professor: 'Dr. Johnson',
        availability: 'Tue/Thu 1–4pm',
        notes: 'Expert in European history',
        status: 'Accepted',
        selected: true
    },
    {
        id: 3,
        name: 'History',
        subject: 'World History',
        professor: 'Dr. Johnson',
        availability: 'Tue/Thu 1–4pm',
        notes: 'Expert in European history',
        status: 'Accepted',
        selected: true
    },
    {
        id: 4,
        name: 'History',
        subject: 'World History',
        professor: 'Dr. Johnson',
        availability: 'Tue/Thu 1–4pm',
        notes: 'Expert in European history',
        status: 'Accepted',
        selected: true
    }
]);

const requests = ref([]);
const loading = ref(false);
const error = ref(null);

const selectedPost = ref(tutorPosts.value.find(p => p.selected) || null);

const handlePostSelected = (post) => {
    tutorPosts.value.forEach(p => p.selected = false);
    post.selected = true;
    selectedPost.value = post;
};

const handleCreatePost = (postData) => {
    const newPost = {
        id: tutorPosts.value.length + 1,
        name: postData.subject,
        subject: postData.subject,
        professor: postData.professor,
        availability: postData.availability,
        notes: postData.notes,
        status: 'Pending',
        selected: false
    };
    tutorPosts.value.push(newPost);
    // Select the new created post
    handlePostSelected(newPost);
    console.log('Post created:', newPost);
    // TODO: Send to API
};

const handleUpdatePost = (postData) => {
    const index = tutorPosts.value.findIndex(p => p.id === postData.id);
    if (index !== -1) {
        tutorPosts.value[index] = {
            ...tutorPosts.value[index],
            name: postData.subject,
            subject: postData.subject,
            professor: postData.professor,
            availability: postData.availability,
            notes: postData.notes
        };
        selectedPost.value = tutorPosts.value[index];
        console.log('Post updated:', tutorPosts.value[index]);
        // TODO: Send to API
    }
};

// Fetch requests from API
const fetchRequests = async () => {
    loading.value = true;
    error.value = null;
    try {
        const data = await getTutorRequests();
        requests.value = data || [];
    } catch (err) {
        console.error('Error fetching tutor requests:', err);
        error.value = 'Failed to load requests. Please try again.';
        requests.value = [];
    } finally {
        loading.value = false;
    }
};

// Handle accept/deny actions
const handleRequestAction = async ({ request, action }) => {
    const decision = action === 'accept' ? 'Accepted' : 'Denied';
    
    try {
        await decidePostRequest(request.id, decision);
        
        // Update local state
        const index = requests.value.findIndex(r => r.id === request.id);
        if (index !== -1) {
            requests.value[index].status = action === 'accept' ? 'accepted' : 'denied';
        }
        
        // Refresh requests to get updated data
        await fetchRequests();
    } catch (err) {
        console.error(`Error ${action}ing request:`, err);
        alert(`Failed to ${action} request. Please try again.`);
    }
};

// Fetch requests on mount
onMounted(() => {
    fetchRequests();
});

const handleNewPostClick = () => {
    // Unselect all posts
    tutorPosts.value.forEach(p => p.selected = false);
    selectedPost.value = null;
};
</script>

<template>
    <div class="tutor-dashboard">
        <div class="dashboard-container">

            <!-- Main Content Area -->
            <div class="main-content">
                <!-- Request Section (Left) -->
                <TutorRequestList 
                    :requests="requests"
                    @request-action="handleRequestAction"
                />

                <TutorPostsSection 
                    :selectedPost="selectedPost"
                    @create-post="handleCreatePost"
                    @update-post="handleUpdatePost"
                    @new-post-click="handleNewPostClick"
                />
            </div>
        </div>
    </div>
</template>

<style scoped>
.tutor-dashboard {
    height: calc(100vh - 80px);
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

/* Responsive design */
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


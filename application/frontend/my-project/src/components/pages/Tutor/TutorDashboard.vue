<script setup>
import { ref, onMounted } from 'vue';
import Nav from '../../Nav.vue';
import TutorUserSideDashboard from '../../SideComponents/TutorUserSideDashboard.vue';
import TutorRequestList from '../../cards/RequestList/TutorRequestList.vue';
import TutorPostsSection from '../../cards/TutorPostsSection.vue';

// Mock data for tutor posts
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

const requests = ref([
    {
        id: 1,
        studentName: 'Alice Chen',
        subject: 'Mathematics',
        message: 'I need help with calculus homework. Can we schedule a session?',
        date: '2024-01-15',
        status: 'pending',
        image: "/public/female.png"
    },
    {
        id: 2,
        studentName: 'Bob Wilson',
        subject: 'World History',
        message: 'Looking for tutoring on European history topics.',
        date: '2024-01-14',
        status: 'accepted',
        image: "/public/boy3.png"
    },
    {
        id: 3,
        studentName: 'Carol Davis',
        subject: 'Mathematics',
        message: 'Need assistance with algebra concepts.',
        date: '2024-01-13',
        status: 'denied',
        image: "/public/boy2.png"
    },
    {
        id: 4,
        studentName: 'Carol Davis',
        subject: 'Mathematics',
        message: 'Need assistance with algebra concepts.',
        date: '2024-01-13',
        status: 'denied',
        image: "/public/boy2.png"
    },
    {
        id: 5,
        studentName: 'Carol Davis',
        subject: 'Mathematics',
        message: 'Need assistance with algebra concepts.',
        date: '2024-01-13',
        status: 'denied',
        image: "/public/boy2.png"
    }
]);

const selectedPost = ref(tutorPosts.value.find(p => p.selected) || null);

const handlePostSelected = (post) => {
    // Unselect all posts
    tutorPosts.value.forEach(p => p.selected = false);
    // Select the current post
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

const handleRequestAction = ({ request, action }) => {
    const index = requests.value.findIndex(r => r.id === request.id);
    if (index !== -1) {
        requests.value[index].status = action === 'accept' ? 'accepted' : 'denied';
        console.log(`Request ${action}ed:`, requests.value[index]);
        // TODO: Send to API
    }
};

const handleNewPostClick = () => {
    // Unselect all posts
    tutorPosts.value.forEach(p => p.selected = false);
    selectedPost.value = null;
};
</script>

<template>
    <div class="tutor-dashboard">
        <Nav />
        <div class="dashboard-container">
            <!-- Left Sidebar -->
            <TutorUserSideDashboard 
                :posts="tutorPosts"
                @post-selected="handlePostSelected"
            />

            <!-- Main Content Area -->
            <div class="main-content">
                <!-- Request Section (Left) -->
                <TutorRequestList 
                    :requests="requests"
                    @request-action="handleRequestAction"
                />

                <!-- Posts Section (Right) -->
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
    
    background-color: #f4f4f4;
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


export default {
    name: "TutorPostPage",
    props: {
        tutor: {
            type: Object,
            required: true
        },
        currentUser: {
            type: Object,
            required: false,
            default: null
        },
        isLoggedIn: {
            type: Boolean,
            required: false,
            default: false
        }
    },
    template: `
        <div class="tutor-post-page-wireframe">
            <!-- Top Header Bar -->
            <header class="tutor-page-header">
                <div class="header-left">
                    <span class="brand-name">EduGator</span>
                </div>
                <div class="header-right">
                    <button @click="goBack" class="back-btn-header">
                        <i class="fas fa-arrow-left"></i>
                        <span>Back</span>
                    </button>
                </div>
            </header>

            <div class="tutor-page-layout">
                <!-- Left Sidebar -->
                <aside class="tutor-page-sidebar">
                    <!-- User Avatar -->
                    <div class="sidebar-avatar">
                        <div class="avatar-circle">
                            <i class="fas fa-user"></i>
                        </div>
                    </div>

                    <!-- Roles Section -->
                    <div class="sidebar-section">
                        <h3 class="sidebar-section-title">Selected Roles</h3>
                        <div class="sidebar-buttons">
                            <button 
                                class="sidebar-btn" 
                                :class="{ 'selected': currentRole === 'student' }"
                                @click="handleRoleChange('student')"
                            >
                                {{ currentRole === 'student' ? 'Selected: Student' : 'Student' }}
                            </button>
                            <button 
                                class="sidebar-btn" 
                                :class="{ 'selected': currentRole === 'tutor' }"
                                @click="handleRoleChange('tutor')"
                            >
                                {{ currentRole === 'tutor' ? 'Selected: Tutor' : 'Tutor' }}
                            </button>
                            <button 
                                class="sidebar-btn" 
                                :class="{ 'selected': currentRole === 'admin' }"
                                @click="handleRoleChange('admin')"
                            >
                                {{ currentRole === 'admin' ? 'Selected: Admin' : 'Admin' }}
                            </button>
                        </div>
                    </div>

                    <!-- My Tutor Posts Section (Tutor Role) -->
                    <div v-if="currentRole === 'tutor'" class="sidebar-section">
                        <h3 class="sidebar-section-title">My Tutor Posts</h3>
                        <div class="sidebar-buttons">
                            <button 
                                v-for="post in myTutorPosts" 
                                :key="post.id"
                                class="sidebar-btn status-btn"
                                :class="{ 
                                    'denied': post.status === 'denied',
                                    'accepted': post.status === 'accepted',
                                    'pending': post.status === 'pending',
                                    'active': selectedPostId === post.id
                                }"
                                @click="selectPost(post.id)"
                            >
                                {{ post.status === 'denied' ? 'Denied' : post.status === 'accepted' ? 'Accepted' : 'Pending' }}: {{ post.title || post.subject }}
                            </button>
                            <div v-if="myTutorPosts.length === 0" class="empty-sidebar">
                                <p>No posts yet</p>
                            </div>
                        </div>
                    </div>

                    <!-- Request Status Section (Student Role) -->
                    <div v-if="currentRole === 'student'" class="sidebar-section">
                        <h3 class="sidebar-section-title">Request Status</h3>
                        <div class="sidebar-buttons">
                            <button 
                                v-for="request in requestStatuses" 
                                :key="request.id"
                                class="sidebar-btn status-btn"
                                :class="{ 
                                    'accepted': request.status === 'accepted',
                                    'denied': request.status === 'denied',
                                    'pending': request.status === 'pending',
                                    'active': selectedRequestId === request.id
                                }"
                                @click="selectRequest(request.id)"
                            >
                                {{ request.status === 'accepted' ? 'Accepted' : request.status === 'denied' ? 'Denied' : 'Pending' }}: {{ request.tutorName }}
                            </button>
                            <div v-if="requestStatuses.length === 0" class="empty-sidebar">
                                <p>No requests yet</p>
                            </div>
                        </div>
                    </div>

                    <!-- All Posts Section (Admin Role) -->
                    <div v-if="currentRole === 'admin'" class="sidebar-section">
                        <h3 class="sidebar-section-title">All Posts</h3>
                        <div class="sidebar-buttons">
                            <button 
                                v-for="post in allPendingPosts" 
                                :key="post.id"
                                class="sidebar-btn status-btn pending"
                                :class="{ 'active': selectedPostId === post.id }"
                                @click="selectPost(post.id)"
                            >
                                Pending: {{ post.title || post.subject }}
                            </button>
                            <div v-if="allPendingPosts.length === 0" class="empty-sidebar">
                                <p>No pending posts</p>
                            </div>
                        </div>
                    </div>
                </aside>

                <!-- Main Content Area -->
                <main class="tutor-page-main">
                    <!-- Tutor Role: Upload Post -->
                    <div v-if="currentRole === 'tutor'" class="tutor-upload-view">
                        <!-- Request Section -->
                        <div class="content-section">
                            <h2 class="section-title">Request</h2>
                            <div class="request-list">
                                <div 
                                    v-for="request in tutorRequests" 
                                    :key="request.id"
                                    class="request-item"
                                >
                                    <div class="request-info">
                                        <h4>{{ request.studentName }}</h4>
                                        <p>{{ request.message || 'No message' }}</p>
                                    </div>
                                </div>
                                <div v-if="tutorRequests.length === 0" class="empty-state">
                                    <i class="fas fa-inbox"></i>
                                    <p>No requests yet</p>
                                </div>
                            </div>
                        </div>

                        <!-- Posts Section -->
                        <div class="content-section">
                            <div class="section-header-row">
                                <h2 class="section-title">Posts</h2>
                                <button @click="showNewPostForm = true" class="new-post-btn">
                                    New Post
                                </button>
                            </div>
                            
                            <!-- New Post Form -->
                            <div v-if="showNewPostForm" class="new-post-form">
                                <form @submit.prevent="submitTutorPost">
                                    <div class="form-group">
                                        <label>Subject Expertise</label>
                                        <input 
                                            type="text" 
                                            v-model="postForm.subject" 
                                            placeholder="e.g., Computer Science, Mathematics" 
                                            required 
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label>Availability</label>
                                        <input 
                                            type="text" 
                                            v-model="postForm.availability" 
                                            placeholder="e.g., Mon-Fri 2-4 PM" 
                                            required 
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label>Professors Taken</label>
                                        <input 
                                            type="text" 
                                            v-model="postForm.professors" 
                                            placeholder="e.g., Dr. Chen, Dr. Smith" 
                                        />
                                    </div>
                                    <div class="form-group">
                                        <label>Additional Notes</label>
                                        <textarea 
                                            v-model="postForm.notes" 
                                            rows="4" 
                                            placeholder="Any additional information..." 
                                        ></textarea>
                                    </div>
                                    <div class="form-actions">
                                        <button type="submit" class="action-btn primary" :disabled="isSubmitting">
                                            <i class="fas fa-upload"></i>
                                            {{ isSubmitting ? 'Submitting...' : 'Submit Post' }}
                                        </button>
                                        <button type="button" @click="cancelNewPost" class="action-btn secondary">
                                            Cancel
                                        </button>
                                    </div>
                                    <div v-if="postSuccess" class="success-message">
                                        <i class="fas fa-check-circle"></i> {{ postSuccess }}
                                    </div>
                                    <div v-if="postError" class="error-message">
                                        <i class="fas fa-exclamation-triangle"></i> {{ postError }}
                                    </div>
                                </form>
                            </div>

                            <!-- Posts List -->
                            <div class="posts-list">
                                <div 
                                    v-for="post in allTutorPosts" 
                                    :key="post.id"
                                    class="post-item"
                                    :class="{ 'selected': selectedPostId === post.id }"
                                    @click="selectPost(post.id)"
                                >
                                    <div class="post-header">
                                        <h4>{{ post.title || post.subject }}</h4>
                                        <span class="post-status" :class="post.status">
                                            {{ post.status }}
                                        </span>
                                    </div>
                                    <p class="post-content">{{ post.content || post.notes }}</p>
                                    <div class="post-meta">
                                        <span><i class="fas fa-clock"></i> {{ post.availability }}</span>
                                        <span><i class="fas fa-user"></i> {{ post.professors }}</span>
                                    </div>
                                </div>
                                <div v-if="allTutorPosts.length === 0" class="empty-state">
                                    <i class="fas fa-file-alt"></i>
                                    <p>No posts yet. Click "New Post" to create one.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Student Role: Request Tutor -->
                    <div v-else-if="currentRole === 'student'" class="student-request-view">
                        <div class="request-layout">
                            <!-- Left: Tutor Profile/Post -->
                            <div class="tutor-profile-section">
                                <div class="profile-image-area">
                                    <div class="image-placeholder">
                                        <i class="fas fa-user-tie"></i>
                                    </div>
                                </div>
                                <div class="profile-info-area">
                                    <div class="profile-header-info">
                                        <div class="profile-icon">
                                            <i class="fas fa-user"></i>
                                        </div>
                                        <div class="profile-name-section">
                                            <h3 class="profile-name">{{ tutor.name }}</h3>
                                            <p class="contact-info">Contact Info</p>
                                        </div>
                                    </div>
                                    <div class="profile-details">
                                        <div class="detail-item">
                                            <label>Subject:</label>
                                            <span>{{ tutor.subject || tutor.department || 'N/A' }}</span>
                                        </div>
                                        <div class="detail-item">
                                            <label>Email:</label>
                                            <span>{{ tutor.email }}</span>
                                        </div>
                                        <div class="detail-item" v-if="tutor.officeHours">
                                            <label>Availability:</label>
                                            <span>{{ tutor.officeHours }}</span>
                                        </div>
                                    </div>
                                    <button 
                                        @click="showRequestForm = true" 
                                        class="request-btn"
                                        :disabled="!isLoggedIn"
                                    >
                                        Request
                                    </button>
                                </div>
                            </div>

                            <!-- Right: Chat Section -->
                            <div class="chat-section">
                                <h3 class="chat-title">Chat</h3>
                                <div class="chat-area">
                                    <div v-if="chatMessages.length > 0" class="chat-messages">
                                        <div 
                                            v-for="msg in chatMessages" 
                                            :key="msg.id"
                                            class="chat-message"
                                            :class="msg.type"
                                        >
                                            <p>{{ msg.text }}</p>
                                            <span class="message-time">{{ msg.time }}</span>
                                        </div>
                                    </div>
                                    <div v-else class="empty-chat">
                                        <i class="fas fa-comments"></i>
                                        <p>No messages yet. Start a conversation!</p>
                                    </div>
                                </div>
                                <div v-if="showRequestForm || chatMessages.length > 0" class="chat-input-area">
                                    <form @submit.prevent="submitTutorRequest" class="chat-form">
                                        <textarea 
                                            v-model="requestForm.message" 
                                            placeholder="Type your message or request..." 
                                            rows="3"
                                        ></textarea>
                                        <button type="submit" class="send-btn" :disabled="isSubmitting">
                                            <i class="fas fa-paper-plane"></i>
                                            Send
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Admin Role: Manage All Posts -->
                    <div v-else-if="currentRole === 'admin'" class="admin-manage-view">
                        <div class="content-section">
                            <h2 class="section-title">Manage Tutor Posts</h2>
                            <div v-if="postSuccess" class="success-message">
                                <i class="fas fa-check-circle"></i> {{ postSuccess }}
                            </div>
                            <div v-if="postError" class="error-message">
                                <i class="fas fa-exclamation-triangle"></i> {{ postError }}
                            </div>
                            <div class="admin-filter-buttons">
                                <button 
                                    class="filter-btn"
                                    :class="{ 'active': adminFilter === 'pending' }"
                                    @click="adminFilter = 'pending'"
                                >
                                    Pending
                                </button>
                                <button 
                                    class="filter-btn"
                                    :class="{ 'active': adminFilter === 'all' }"
                                    @click="adminFilter = 'all'"
                                >
                                    All Posts
                                </button>
                            </div>

                            <div class="posts-list">
                                <div 
                                    v-for="post in filteredAdminPosts" 
                                    :key="post.id"
                                    class="post-item admin-post-item"
                                    :class="{ 'selected': selectedPostId === post.id }"
                                    @click="selectPost(post.id)"
                                >
                                    <div class="post-header">
                                        <div>
                                            <h4>{{ post.title || post.subject }}</h4>
                                            <p class="post-author">By: {{ post.tutorEmail || post.tutorName || 'Unknown' }}</p>
                                        </div>
                                        <span class="post-status" :class="post.status">
                                            {{ post.status }}
                                        </span>
                                    </div>
                                    <p class="post-content">{{ post.content || post.notes }}</p>
                                    <div class="post-meta" v-if="post.availability || post.professors">
                                        <span v-if="post.availability"><i class="fas fa-clock"></i> {{ post.availability }}</span>
                                        <span v-if="post.professors"><i class="fas fa-user"></i> {{ post.professors }}</span>
                                    </div>
                                    <div v-if="post.status === 'pending'" class="admin-actions">
                                        <button @click.stop="reviewPost(post.id, 'approve')" class="action-btn approve-btn">
                                            <i class="fas fa-check"></i> Approve
                                        </button>
                                        <button @click.stop="reviewPost(post.id, 'deny')" class="action-btn deny-btn">
                                            <i class="fas fa-times"></i> Deny
                                        </button>
                                    </div>
                                </div>
                                <div v-if="filteredAdminPosts.length === 0" class="empty-state">
                                    <i class="fas fa-file-alt"></i>
                                    <p>No {{ adminFilter === 'pending' ? 'pending' : '' }} posts found.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    `,
    data() {
        return {
            currentRole: 'student',
            showNewPostForm: false,
            showRequestForm: false,
            selectedPostId: null,
            selectedRequestId: null,
            postForm: {
                subject: '',
                availability: '',
                professors: '',
                notes: ''
            },
            requestForm: {
                message: ''
            },
            isSubmitting: false,
            postSuccess: '',
            postError: '',
            requestSuccess: '',
            requestError: '',
            myTutorPosts: [],
            allTutorPosts: [],
            allPendingPosts: [],
            allAdminPosts: [],
            tutorRequests: [],
            requestStatuses: [],
            chatMessages: [],
            adminFilter: 'pending'
        };
    },
    computed: {
        isTutorView() {
            return this.currentRole === 'tutor';
        },
        filteredAdminPosts() {
            if (this.adminFilter === 'pending') {
                return this.allPendingPosts;
            }
            return this.allAdminPosts;
        }
    },
    methods: {
        goBack() {
            this.$emit('go-back');
        },
        async handleRoleChange(newRole) {
            this.currentRole = newRole;
            this.selectedPostId = null;
            this.selectedRequestId = null;
            
            // Load data based on new role
            if (newRole === 'tutor') {
                await this.fetchMyTutorPosts();
                await this.fetchTutorRequests();
            } else if (newRole === 'student') {
                await this.fetchRequestStatuses();
            } else if (newRole === 'admin') {
                await this.fetchAllPostsForAdmin();
            }
        },
        selectPost(postId) {
            this.selectedPostId = postId;
        },
        selectRequest(requestId) {
            this.selectedRequestId = requestId;
        },
        cancelNewPost() {
            this.showNewPostForm = false;
            this.postForm = {
                subject: '',
                availability: '',
                professors: '',
                notes: ''
            };
            this.postError = '';
            this.postSuccess = '';
        },
        async submitTutorPost() {
            this.postSuccess = '';
            this.postError = '';
            
            if (this.currentRole !== 'tutor') {
                this.postError = 'Only tutors can create posts';
                return;
            }
            
            if (!this.postForm.subject || !this.postForm.availability) {
                this.postError = 'Please fill in subject and availability';
                return;
            }
            
            try {
                this.isSubmitting = true;
                const content = `Subject: ${this.postForm.subject}\nAvailability: ${this.postForm.availability}\nProfessors: ${this.postForm.professors || 'N/A'}\nNotes: ${this.postForm.notes || 'N/A'}`;
                
                await window.apiService.createTutorPost({
                    title: this.postForm.subject,
                    content: content
                });
                
                this.postSuccess = 'Post submitted for admin review';
                this.showNewPostForm = false;
                this.postForm = {
                    subject: '',
                    availability: '',
                    professors: '',
                    notes: ''
                };
                
                // Refresh posts list
                await this.fetchMyTutorPosts();
            } catch (e) {
                this.postError = e.message || 'Failed to submit post';
            } finally {
                this.isSubmitting = false;
            }
        },
        async submitTutorRequest() {
            this.requestSuccess = '';
            this.requestError = '';
            
            if (!this.isLoggedIn) {
                this.requestError = 'Please login first';
                return;
            }
            
            try {
                this.isSubmitting = true;
                await window.apiService.createTutorRequest({
                    tutorId: this.tutor.id,
                    message: this.requestForm.message
                });
                
                this.requestSuccess = 'Request submitted successfully!';
                
                // Add to chat messages
                this.chatMessages.push({
                    id: Date.now(),
                    text: this.requestForm.message || 'Request sent',
                    type: 'sent',
                    time: new Date().toLocaleTimeString()
                });
                
                this.requestForm.message = '';
                this.showRequestForm = false;
                
                // Refresh request statuses
                await this.fetchRequestStatuses();
            } catch (e) {
                this.requestError = e.message || 'Failed to submit request';
            } finally {
                this.isSubmitting = false;
            }
        },
        async fetchMyTutorPosts() {
            try {
                const response = await window.apiService.getTutorPosts();
                if (response && response.posts) {
                    this.allTutorPosts = response.posts;
                    this.myTutorPosts = response.posts.filter(p => p.status === 'accepted' || p.status === 'denied' || p.status === 'pending');
                }
            } catch (e) {
                console.error('Failed to fetch tutor posts:', e);
                // Fallback to empty array
                this.allTutorPosts = [];
                this.myTutorPosts = [];
            }
        },
        async fetchRequestStatuses() {
            try {
                // This would fetch student's tutor requests from API
                // For now, using placeholder data
                this.requestStatuses = [
                    { id: 1, tutorName: this.tutor.name, status: 'accepted' },
                    { id: 2, tutorName: 'Another Tutor', status: 'denied' }
                ];
            } catch (e) {
                console.error('Failed to fetch request statuses:', e);
                this.requestStatuses = [];
            }
        },
        async fetchTutorRequests() {
            try {
                // This would fetch requests for the tutor from API
                // For now, using placeholder data
                this.tutorRequests = [
                    { id: 1, studentName: 'John Doe', message: 'I need help with algorithms' },
                    { id: 2, studentName: 'Jane Smith', message: 'Can you tutor me for the midterm?' }
                ];
            } catch (e) {
                console.error('Failed to fetch tutor requests:', e);
                this.tutorRequests = [];
            }
        },
        async fetchAllPostsForAdmin() {
            try {
                // Fetch all posts for admin review
                const response = await window.apiService.getTutorPosts();
                if (response && response.posts) {
                    this.allAdminPosts = response.posts;
                    this.allPendingPosts = response.posts.filter(p => p.status === 'pending');
                }
            } catch (e) {
                console.error('Failed to fetch all posts for admin:', e);
                // Fallback to empty array
                this.allAdminPosts = [];
                this.allPendingPosts = [];
            }
        },
        async reviewPost(postId, action) {
            try {
                this.isSubmitting = true;
                await window.apiService.reviewTutorPost(postId, action);
                
                // Refresh the posts list
                await this.fetchAllPostsForAdmin();
                
                this.postSuccess = `Post ${action === 'approve' ? 'approved' : 'denied'} successfully`;
                
                // Clear success message after 3 seconds
                setTimeout(() => {
                    this.postSuccess = '';
                }, 3000);
            } catch (e) {
                this.postError = e.message || `Failed to ${action} post`;
                
                // Clear error message after 3 seconds
                setTimeout(() => {
                    this.postError = '';
                }, 3000);
            } finally {
                this.isSubmitting = false;
            }
        }
    },
    watch: {
        currentUser(newUser) {
            if (newUser && newUser.role) {
                this.currentRole = newUser.role;
            }
        }
    },
    async mounted() {
        // Initialize role based on current user or default to student
        if (this.currentUser && this.currentUser.role) {
            this.currentRole = this.currentUser.role;
        } else {
            this.currentRole = 'student';
        }
        
        // Load data based on initial role
        if (this.currentRole === 'tutor') {
            await this.fetchMyTutorPosts();
            await this.fetchTutorRequests();
        } else if (this.currentRole === 'student') {
            await this.fetchRequestStatuses();
        } else if (this.currentRole === 'admin') {
            await this.fetchAllPostsForAdmin();
        }
    }
};

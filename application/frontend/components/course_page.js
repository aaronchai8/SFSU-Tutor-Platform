// Tutor data configuration (fallback demo data)
const TUTORS_DATA = [
    {
        id: 'prof1', name: 'Dr. Sarah Chen', title: 'Associate Professor',
        department: 'Computer Science', email: 'schen@sfsu.edu',
        officeHours: 'Mon/Wed 2:00-4:00 PM',
        bio: 'Specializes in machine learning and data science.',
        research: ['Machine Learning', 'Data Mining'],
        education: 'Ph.D. in Computer Science, Stanford University',
        publications: [],
        rating: '4.8'
    },
    {
        id: 'prof2', name: 'Dr. Michael Rodriguez', title: 'Professor',
        department: 'Computer Science', email: 'mrodriguez@sfsu.edu',
        officeHours: 'Tue/Thu 1:00-3:00 PM',
        bio: 'Expert in software engineering and web development.',
        research: ['Software Engineering', 'Web Technologies'],
        education: 'Ph.D. in Computer Science, UC Berkeley',
        publications: [],
        rating: '4.9'
    },
    {
        id: 'prof3', name: 'Dr. Jennifer Kim', title: 'Assistant Professor',
        department: 'Computer Science', email: 'jkim@sfsu.edu',
        officeHours: 'Mon/Fri 10:00-12:00 PM',
        bio: 'Focuses on cybersecurity and network systems.',
        research: ['Cybersecurity', 'Network Security'],
        education: 'Ph.D. in Computer Science, MIT',
        publications: [],
        rating: '4.7'
    }
];

export default {
    name: "CoursePage",
    props: ['currentUser', 'isLoggedIn', 'testMode'],
    template: `
        <div class="course-page-wireframe">
            <!-- Top Header Bar -->
            <header class="course-header-bar">
                <div class="header-left">
                    <span class="brand-name">EduGator</span>
                    <span v-if="testMode" class="test-mode-badge">
                        <i class="fas fa-flask"></i> 測試模式
                    </span>
                </div>
                <div class="header-right">
                    <div class="header-search">
                        <input 
                            type="text" 
                            v-model="searchQuery"
                            placeholder="Search courses or tutors..."
                            class="header-search-input"
                            @input="handleSearch"
                        />
                        <i class="fas fa-search header-search-icon"></i>
                    </div>
                </div>
            </header>

            <div class="course-page-layout">
                <!-- Left Sidebar -->
                <aside class="course-sidebar">
                    <!-- User Avatar -->
                    <div class="sidebar-avatar">
                        <div class="avatar-circle">
                            <i class="fas fa-user"></i>
                        </div>
                    </div>

                    <!-- Request Status Section -->
                    <div class="sidebar-section">
                        <h3 class="sidebar-section-title">Request Status</h3>
                        <div class="sidebar-buttons">
                            <button 
                                class="sidebar-btn status-btn"
                                :class="{ 'active': selectedStatus === 'accepted' }"
                                @click="selectedStatus = 'accepted'"
                            >
                                Accepted: Tutor Name
                            </button>
                            <button 
                                class="sidebar-btn status-btn denied"
                                :class="{ 'active': selectedStatus === 'denied' }"
                                @click="selectedStatus = 'denied'"
                            >
                                Denied: Tutor Name
                            </button>
                        </div>
                    </div>
                </aside>

                <!-- Main Content Area -->
                <main class="course-main-content">
                    <!-- Page Title -->
                    <h1 class="main-title">Courses</h1>

                    <!-- Filter Buttons -->
                    <div class="filter-buttons">
                        <button 
                            class="filter-btn"
                            :class="{ 'active': filterType === 'class' }"
                            @click="filterType = 'class'"
                        >
                            Class
                        </button>
                        <button 
                            class="filter-btn"
                            :class="{ 'active': filterType === 'professor' }"
                            @click="filterType = 'professor'"
                        >
                            Professor
                        </button>
                    </div>

                    <!-- Tutor/Course Cards Grid -->
                    <div class="cards-grid">
                        <div 
                            v-for="tutor in filteredTutors" 
                            :key="tutor.id"
                            class="tutor-card-wireframe"
                            @click="selectTutor(tutor)"
                        >
                            <div class="card-avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <h3 class="card-name">{{ tutor.name }}</h3>
                            <p class="card-rating">Rating: {{ tutor.rating }}</p>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    `,
    data() {
        return {
            selectedStatus: '',
            filterType: 'class',
            searchQuery: '',
            tutors: TUTORS_DATA,
            isLoading: false,
            loadError: ''
        };
    },
    computed: {
        filteredTutors() {
            let filtered = this.tutors;
            
            // Filter by type (Class or Professor)
            if (this.filterType === 'professor') {
                // Show tutors/professors
                filtered = filtered;
            } else {
                // Show classes (could filter differently)
                filtered = filtered;
            }
            
            // Filter by search query
            const keyword = this.searchQuery.trim().toLowerCase();
            if (keyword) {
                filtered = filtered.filter(tutor => {
                    // Search in basic fields
                    const basicMatch = (
                        (tutor.name || '').toLowerCase().includes(keyword) ||
                        (tutor.title || '').toLowerCase().includes(keyword) ||
                        (tutor.department || '').toLowerCase().includes(keyword) ||
                        (tutor.bio || '').toLowerCase().includes(keyword)
                    );
                    
                    // Search in specialties/research areas
                    const specialtiesMatch = (tutor.research || []).some(research => 
                        (research || '').toLowerCase().includes(keyword)
                    );
                    
                    return basicMatch || specialtiesMatch;
                });
            }
            
            return filtered;
        }
    },
    methods: {
        selectTutor(tutor) {
            this.$emit('select-tutor', tutor);
        },
        handleSearch() {
            // Search is handled reactively through computed property filteredTutors
            // This method can be used for additional search handling if needed
        },
        async fetchTutors() {
            this.isLoading = true;
            this.loadError = '';
            try {
                const resp = await window.apiService.getTutors(this.searchQuery.trim());
                if (resp && Array.isArray(resp.tutors)) {
                    this.tutors = resp.tutors;
                }
            } catch (e) {
                // If API fails, fall back to local data
                console.warn('API fetch failed, using local data:', e.message);
                this.tutors = TUTORS_DATA;
            } finally {
                this.isLoading = false;
            }
        }
    },
    watch: {
        searchQuery(newVal, oldVal) {
            // Only fetch from API if query changed significantly
            if (Math.abs(newVal.length - oldVal.length) >= 2 || (newVal.length === 0 && oldVal.length > 0)) {
                this.fetchTutors();
            }
        }
    },
    mounted() {
        // Fetch tutors when component is mounted
        this.fetchTutors();
    }
};

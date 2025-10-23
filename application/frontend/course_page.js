export default {
    name: "CoursePage",
    template: `
        <div class="course-page">
            <div class="background-shapes">
                <div class="shape shape-1"></div>
                <div class="shape shape-2"></div>
                <div class="shape shape-3"></div>
                <div class="shape shape-4"></div>
            </div>

            <div class="container">
                <header class="course-header">
                    <div class="header-content">
                        <h1 class="page-title">
                            <i class="fas fa-graduation-cap"></i>
                            Course Page
                        </h1>
                        <p class="page-subtitle">Choose a Professor</p>
                    </div>
                </header>

                <main class="course-content">
                    <div class="professors-section">
                        <div class="section-header">
                            <h2>Our Tutors</h2>
                            <div class="search-filter">
                                <input 
                                    type="text" 
                                    v-model="searchQuery"
                                    placeholder="Search tutors..."
                                    class="search-input"
                                />
                                <i class="fas fa-search search-icon"></i>
                            </div>
                        </div>

                        <div class="tutors-grid">
                            <div 
                                v-for="tutor in filteredTutors" 
                                :key="tutor.id"
                                class="tutor-card"
                                @click="selectTutor(tutor)"
                            >
                                <div class="tutor-image">
                                    <div class="image-placeholder">
                                        <i class="fas fa-user-tie"></i>
                                    </div>
                                </div>
                                <div class="tutor-info">
                                    <h3 class="tutor-name">{{ tutor.name }}</h3>
                                    <p class="tutor-title">{{ tutor.title }}</p>
                                    <p class="tutor-department">{{ tutor.department }}</p>
                                    <div class="tutor-details">
                                        <p class="tutor-bio">{{ tutor.bio }}</p>
                                        <div class="tutor-specialties">
                                            <span class="specialty-label">Specialties:</span>
                                            <div class="specialty-tags">
                                                <span v-for="research in tutor.research" :key="research" class="specialty-tag">
                                                    {{ research }}
                                                </span>
                                            </div>
                                        </div>
                                        <div class="tutor-hours">
                                            <i class="fas fa-clock"></i>
                                            <span>{{ tutor.officeHours }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                <footer class="course-footer">
                    <p>&copy; 2025 Team 03. All rights reserved.</p>
                </footer>
            </div>
        </div>
    `,
    data() {
        return {
            searchQuery: '',
            tutors: [
                {
                    id: 'prof1',
                    name: 'Dr. Sarah Chen',
                    title: 'Associate Professor',
                    department: 'Computer Science',
                    email: 'schen@sfsu.edu',
                    officeHours: 'Mon/Wed 2:00-4:00 PM',
                    bio: 'Specializes in machine learning and data science.',
                    research: ['Machine Learning', 'Data Mining'],
                    education: 'Ph.D. in Computer Science, Stanford University',
                    publications: []
                },
                {
                    id: 'prof2',
                    name: 'Dr. Michael Rodriguez',
                    title: 'Professor',
                    department: 'Computer Science',
                    email: 'mrodriguez@sfsu.edu',
                    officeHours: 'Tue/Thu 1:00-3:00 PM',
                    bio: 'Expert in software engineering and web development.',
                    research: ['Software Engineering', 'Web Technologies'],
                    education: 'Ph.D. in Computer Science, UC Berkeley',
                    publications: []
                },
                {
                    id: 'prof3',
                    name: 'Dr. Jennifer Kim',
                    title: 'Assistant Professor',
                    department: 'Computer Science',
                    email: 'jkim@sfsu.edu',
                    officeHours: 'Mon/Fri 10:00-12:00 PM',
                    bio: 'Focuses on cybersecurity and network systems.',
                    research: ['Cybersecurity', 'Network Security'],
                    education: 'Ph.D. in Computer Science, MIT',
                    publications: []
                }
            ]
        };
    },
    computed: {
        filteredTutors() {
            const keyword = this.searchQuery.trim().toLowerCase();
            if (!keyword) return this.tutors;
            return this.tutors.filter(tutor => {
                return (
                    tutor.name.toLowerCase().includes(keyword) ||
                    tutor.title.toLowerCase().includes(keyword) ||
                    tutor.department.toLowerCase().includes(keyword)
                );
            });
        }
    },
    methods: {
        selectTutor(tutor) {
            // 這裡可以添加選擇tutor的邏輯
            console.log('Selected tutor:', tutor);
            // 可以發送事件到父組件或導航到tutor詳細頁面
        }
    }
};

import TeamMemberPage from '../components/template_about.js';
import CoursePage from '../components/course_page.js';
import TutorPostPage from '../components/tutor_post_page.js';

const { createApp } = Vue;

// Constants and configuration
const TEAM_MEMBERS = [
    {
        id: 'ian', name: 'Ian Weng', role: 'Frontend Developer',
        description: 'Passionate about creating beautiful and functional user interfaces with modern web technologies.',
        image: 'About_Designs/Ian_About/IanWeng.JPG'
    },
    {
        id: 'aaron', name: 'Aaron Chai', role: 'Cybersecurity Enthusiast',
        description: 'Computer Science student with a focus on cybersecurity and a love for guinea pigs.',
        image: 'About_Designs/Aaron_About/Chai_Aaron_Image.jpg'
    },
    {
        id: 'doris', name: 'Doris', role: 'Senior CS Student',
        description: 'Senior Computer Science student at SFSU with a passion for technology and her dog Gordon.',
        image: 'About_Designs/Doris_About/Gordon.jpg'
    },
    {
        id: 'marco', name: 'Marco Lee', role: 'Frontend Developer',
        description: 'Passionate about creating beautiful and functional user interfaces with modern web technologies.',
        image: 'About_Designs/Marco_about/fuecoco.jpg',
        linkedin: 'https://www.linkedin.com/in/weng-li-en/'
    },
    {
        id: 'ryan', name: 'Ryan Quach', role: 'CS Student',
        description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
        image: 'About_Designs/Ryan_About/Ryan_about_photo.jpeg'
    },
    {
        id: 'tej', name: 'Tej Sangha', role: 'CS Student',
        description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
        image: 'About_Designs/Gurtej_Sangha_About/Gurtej_Sangha_Image.jpg'
    },
    {
        id: 'rafael', name: 'Rafael Barajas', role: 'CS Student',
        description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
        image: 'About_Designs/Rafael_About/Rafael.png'
    }
];

const INITIAL_FORMS = {
    login: { email: '', password: '' },
    register: { email: '', password: '', confirmPassword: '', name: '', role: '' }
};

createApp({
    data() {
        return {
            currentView: 'home',
            searchQuery: '',
            isLoggedIn: false,
            showLoginModal: false,
            showRegisterModal: false,
            showDropdown: false,
            selectedMember: null,
            selectedTutor: null,
            user: null,
            loginForm: { ...INITIAL_FORMS.login },
            registerForm: { ...INITIAL_FORMS.register },
            authError: '',
            teamMembers: TEAM_MEMBERS,
            // Admin state
            pendingPosts: [],
            adminError: '',
            adminSuccess: ''
        };
    },
    components: {
        TeamMemberPage,
        CoursePage,
        TutorPostPage
    },
    computed: {
        filteredMembers() {
            const keyword = this.searchQuery.trim().toLowerCase();
            if (!keyword) return this.teamMembers;
            return this.teamMembers.filter(m => {
                return (
                    m.name.toLowerCase().includes(keyword) ||
                    m.role.toLowerCase().includes(keyword) ||
                    m.description.toLowerCase().includes(keyword)
                );
            });
        }
    },
    methods: {
        // Navigation methods
        showMember(memberId) {
            this.selectedMember = this.teamMembers.find(m => m.id === memberId);
            this.currentView = 'member';
            this.scrollToTop();
        },
        
        goHome() {
            this.currentView = 'home';
            this.selectedMember = null;
            this.selectedTutor = null;
            this.closeDropdown();
            this.scrollToTop();
        },
        
        goToCoursePage() {
            this.currentView = 'course';
            this.selectedTutor = null;
            this.closeDropdown();
            this.scrollToTop();
        },
        goToAdminPanel() {
            this.currentView = 'admin';
            this.closeDropdown();
            this.scrollToTop();
            this.fetchPendingPosts();
        },
        
        selectTutor(tutor) {
            this.selectedTutor = tutor;
            this.currentView = 'tutor';
            this.scrollToTop();
        },
        
        goBackFromTutor() {
            this.currentView = 'course';
            this.selectedTutor = null;
            this.scrollToTop();
        },
        
        // UI methods
        toggleDropdown() {
            this.showDropdown = !this.showDropdown;
        },
        
        closeDropdown() {
            this.showDropdown = false;
        },
        
        scrollToTop() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        
        // Modal methods
        showLogin() {
            this.showLoginModal = true;
            this.showRegisterModal = false;
            this.authError = '';
            this.resetForms();
        },
        
        showRegister() {
            this.showRegisterModal = true;
            this.showLoginModal = false;
            this.authError = '';
            this.resetForms();
        },
        
        closeModals() {
            this.showLoginModal = false;
            this.showRegisterModal = false;
            this.authError = '';
            this.resetForms();
        },
        
        resetForms() {
            this.loginForm = { ...INITIAL_FORMS.login };
            this.registerForm = { ...INITIAL_FORMS.register };
        },
        
        // Validation methods
        validateSfsuEmail(email) {
            return email.toLowerCase().endsWith('@sfsu.edu');
        },
        
        validateForm(formType) {
            const form = formType === 'login' ? this.loginForm : this.registerForm;
            const isRegister = formType === 'register';
            
            if (isRegister) {
                if (!form.name || !form.email || !form.password || !form.confirmPassword || !form.role) {
                    return 'Please fill in all fields';
                }
                if (form.password !== form.confirmPassword) {
                    return 'Password confirmation does not match';
                }
                if (form.password.length < 6) {
                    return 'Password must be at least 6 characters long';
                }
            } else {
                if (!form.email || !form.password) {
                    return 'Please enter your email and password';
                }
            }
            
            if (!this.validateSfsuEmail(form.email)) {
                return 'Only @sfsu.edu email addresses are allowed';
            }
            
            return null;
        },
        
        // Authentication methods
        async register() {
            this.authError = '';
            const validationError = this.validateForm('register');
            if (validationError) {
                this.authError = validationError;
                return;
            }
            
            try {
                const response = await apiService.register({
                    name: this.registerForm.name,
                    email: this.registerForm.email,
                    password: this.registerForm.password,
                    role: this.registerForm.role
                });
                
                this.showRegisterModal = false;
                this.showLoginModal = true;
                this.resetForms();
                alert('Registration successful! Please login with your credentials.');
                
            } catch (error) {
                console.error('Registration error:', error);
                this.authError = error.message || 'Registration failed';
            }
        },
        
        async login() {
            this.authError = '';
            const validationError = this.validateForm('login');
            if (validationError) {
                this.authError = validationError;
                return;
            }
            
            try {
                const response = await apiService.login({
                    email: this.loginForm.email,
                    password: this.loginForm.password
                });
                
                this.user = response.user;
                this.isLoggedIn = true;
                localStorage.setItem('currentUser', JSON.stringify(this.user));
                
                this.closeModals();
                this.resetForms();
                alert(`Welcome back, ${response.user.name}!`);
                
            } catch (error) {
                console.error('Login error:', error);
                this.authError = error.message || 'Login failed';
            }
        },
        
        logout() {
            apiService.logout();
            this.isLoggedIn = false;
            this.user = null;
            alert('Successfully logged out');
        },
        async fetchPendingPosts() {
            this.adminError = '';
            this.adminSuccess = '';
            try {
                const resp = await window.apiService.getTutorPosts({ status: 'pending' });
                this.pendingPosts = Array.isArray(resp.posts) ? resp.posts : [];
            } catch (e) {
                this.adminError = e.message || 'Failed to load posts';
            }
        },
        async reviewPost(id, action) {
            this.adminError = '';
            this.adminSuccess = '';
            try {
                await window.apiService.reviewTutorPost(id, action);
                this.adminSuccess = action === 'approve' ? 'Post approved' : 'Post denied';
                await this.fetchPendingPosts();
            } catch (e) {
                this.adminError = e.message || 'Action failed';
            }
        },
        
        // Mobile optimization
        initMobileScroll() {
            if (window.innerWidth <= 768) {
                document.body.style.webkitOverflowScrolling = 'touch';
                document.body.style.overscrollBehavior = 'contain';
                
                let scrollTimeout;
                window.addEventListener('scroll', () => {
                    clearTimeout(scrollTimeout);
                    scrollTimeout = setTimeout(() => {
                        this.handleMobileScroll();
                    }, 10);
                }, { passive: true });
            }
        },
        
        handleMobileScroll() {
            if (window.scrollY < 0) {
                window.scrollTo(0, 0);
            }
        }
    },
    
    mounted() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.user = JSON.parse(savedUser);
            this.isLoggedIn = true;
        }
        
        this.initMobileScroll();
    },
    

}).mount('#app');

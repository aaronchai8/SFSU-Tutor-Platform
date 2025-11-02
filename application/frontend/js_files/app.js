import TeamMemberPage from './components/template_about.js';
import CoursePage from './components/course_page.js';

const { createApp } = Vue;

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
            user: null,
            loginForm: {
                email: '',
                password: ''
            },
            registerForm: {
                email: '',
                password: '',
                confirmPassword: '',
                name: ''
            },
            authError: '',
            teamMembers: [
                {
                    id: 'ian',
                    name: 'Ian Weng',
                    role: 'Frontend Developer',
                    description: 'Passionate about creating beautiful and functional user interfaces with modern web technologies.',
                    image: 'About_Designs/Ian_About/IanWeng.JPG'
                },
                {
                    id: 'aaron',
                    name: 'Aaron Chai',
                    role: 'Cybersecurity Enthusiast',
                    description: 'Computer Science student with a focus on cybersecurity and a love for guinea pigs.',
                    image: 'About_Designs/Aaron_About/Chai_Aaron_Image.jpg'
                },
                {
                    id: 'doris',
                    name: 'Doris',
                    role: 'Senior CS Student',
                    description: 'Senior Computer Science student at SFSU with a passion for technology and her dog Gordon.',
                    image: 'About_Designs/Doris_About/Gordon.jpg'
                },
                {
                    id: "marco",
                    name: "Marco Lee",
                    role: "Frontend Developer",
                    description: "Passionate about creating beautiful and functional user interfaces with modern web technologies.",
                    image: "About_Designs/Marco_about/fuecoco.jpg",
                    linkedin: "https://www.linkedin.com/in/weng-li-en/"
                },
                {
                    id: 'ryan',
                    name: 'Ryan Quach',
                    role: 'CS Student',
                    description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
                    image: 'About_Designs/Ryan_About/Ryan_about_photo.jpeg'
                },
                {
                    id: 'tej',
                    name: 'Tej Sangha',
                    role: 'CS Student',
                    description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
                    image: 'About_Designs/Gurtej_Sangha_About/Gurtej_Sangha_Image.jpg'
                },
                {
                    id: 'rafael',
                    name: 'Rafael Barajas',
                    role: 'CS Student',
                    description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
                    image: 'About_Designs/Rafael_About/Rafael.png'
                }
            ]
        };
    },
    components: {
        TeamMemberPage,
        CoursePage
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
        showMember(memberId) {
        this.selectedMember = this.teamMembers.find(m => m.id === memberId);
        this.currentView = 'member';

        window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        goHome() {
            this.currentView = 'home';
            this.selectedMember = null;
            this.closeDropdown();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        
        goToCoursePage() {
            this.currentView = 'course';
            this.closeDropdown();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        
        toggleDropdown() {
            this.showDropdown = !this.showDropdown;
        },
        
        closeDropdown() {
            this.showDropdown = false;
        },
        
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
            this.loginForm = { email: '', password: '' };
            this.registerForm = { email: '', password: '', confirmPassword: '', name: '' };
        },
        
        validateSfsuEmail(email) {
            return email.toLowerCase().endsWith('@sfsu.edu');
        },
        
        async register() {
            this.authError = '';
            
            if (!this.registerForm.name || !this.registerForm.email || 
                !this.registerForm.password || !this.registerForm.confirmPassword) {
                this.authError = 'Please fill in all fields';
                return;
            }
            
            if (!this.validateSfsuEmail(this.registerForm.email)) {
                this.authError = 'Only @sfsu.edu email addresses are allowed for registration';
                return;
            }
            
            if (this.registerForm.password.length < 6) {
                this.authError = 'Password must be at least 6 characters long';
                return;
            }
            
            if (this.registerForm.password !== this.registerForm.confirmPassword) {
                this.authError = 'Password confirmation does not match';
                return;
            }
            
            try {
                // Register user using API
                const response = await apiService.register({
                    name: this.registerForm.name,
                    email: this.registerForm.email,
                    password: this.registerForm.password
                });
                
                // Auto-login after successful registration
                this.user = response.user;
                this.isLoggedIn = true;
                localStorage.setItem('currentUser', JSON.stringify(this.user));
                
                this.closeModals();
                this.resetForms();
                alert(`Registration successful! Welcome, ${response.user.name}!`);
                
            } catch (error) {
                console.error('Registration error:', error);
                this.authError = error.message || 'Registration failed';
            }
        },
        
        async login() {
            this.authError = '';
            
            if (!this.loginForm.email || !this.loginForm.password) {
                this.authError = 'Please enter your email and password';
                return;
            }
            
            if (!this.validateSfsuEmail(this.loginForm.email)) {
                this.authError = 'Only @sfsu.edu email addresses are allowed for login';
                return;
            }
            
            try {
                // Login user using API
                const response = await apiService.login({
                    email: this.loginForm.email,
                    password: this.loginForm.password
                });
                
                // Login successful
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
            // Logout using API service
            apiService.logout();
            
            this.isLoggedIn = false;
            this.user = null;
            alert('Successfully logged out');
        },
        
        // Initialize mobile scroll functionality
        initMobileScroll() {
            if (window.innerWidth <= 768) {
                // Add touch scroll optimization
                document.body.style.webkitOverflowScrolling = 'touch';
                document.body.style.overscrollBehavior = 'contain';
                
                // Listen to scroll events for performance optimization
                let scrollTimeout;
                window.addEventListener('scroll', () => {
                    clearTimeout(scrollTimeout);
                    scrollTimeout = setTimeout(() => {
                        this.handleMobileScroll();
                    }, 10);
                }, { passive: true });
            }
        },
        
        // Handle mobile scroll
        handleMobileScroll() {
            // Prevent over-scrolling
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

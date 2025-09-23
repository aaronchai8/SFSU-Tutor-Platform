const { createApp } = Vue;

createApp({
    data() {
        return {
            currentView: 'home',
            searchQuery: '',
            teamMembers: [
                {
                    id: 'ian',
                    name: 'Ian Weng',
                    role: 'Frontend Developer',
                    description: 'Passionate about creating beautiful and functional user interfaces with modern web technologies.',
                    image: 'Ian_About/IanWeng.JPG'
                },
                {
                    id: 'aaron',
                    name: 'Aaron Chai',
                    role: 'Cybersecurity Enthusiast',
                    description: 'Computer Science student with a focus on cybersecurity and a love for guinea pigs.',
                    image: 'Aaron_About/Chai_Aaron_Image.jpg'
                },
                {
                    id: 'doris',
                    name: 'Doris',
                    role: 'Senior CS Student',
                    description: 'Senior Computer Science student at SFSU with a passion for technology and her dog Gordon.',
                    image: 'Doris_About/Gordon.jpg'
                },
                {
                    id: 'marco',
                    name: 'Marco Lee',
                    role: 'Developer',
                    description: 'Creative developer based in San Francisco, passionate about exploring new technologies.',
                    image: 'Marco_about/fuecoco.jpg'
                },
                {
                    id: 'ryan',
                    name: 'Ryan Quach',
                    role: 'CS Student',
                    description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
                    image: 'Ryan_About/Ryan_about_photo.jpeg'
                },
                {
                    id: 'tej',
                    name: 'Tej Sangha',
                    role: 'CS Student',
                    description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
                    image: 'Gurtej_Sangha_About/Gurtej_Sangha_Image.jpg'
                },
                {
                    id: 'rafael',
                    name: 'Rafael Barajas',
                    role: 'CS Student',
                    description: 'Computer Science student at SFSU, always eager to learn and grow in the field.',
                    image: 'Rafael_About/Rafael_Barajas.jpg'
                }
            ]
        };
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
            this.currentView = memberId;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        goHome() {
            this.currentView = 'home';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
}).mount('#app');
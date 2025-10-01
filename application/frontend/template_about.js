// import './style_comp/template_about.css';

export default {
    name: "TeamMemberPage",
    props: ["member"],
    template: `
        <div class="background-shapes">
                    <div class="shape shape-1"></div>
                    <div class="shape shape-2"></div>
                    <div class="shape shape-3"></div>
                    <div class="shape shape-4"></div>
                </div>

                <div class="container">
                    <header class="header">
                        <div class="header-content">
                            <div class="profile-image">
                                <div class="image-wrapper">
                                    <img src="member.image" alt="member.name" />
                                    <div class="image-overlay">
                                        <i class="fas fa-camera"></i>
                                    </div>
                                </div>
                            </div>
                            <div class="header-text">
                                <h1 class="name">
                                    <span class="name-text">{{member.name}}</span>
                                    <span class="name-underline"></span>
                                </h1>
                                <p class="title">
                                    <i class="fas fa-code"></i>
                                    SFSU CS STUDENT
                                </p>
                                <div class="social-links">
                                    <a href="https://www.linkedin.com/in/weng-li-en/" class="social-link"><i class="fab fa-linkedin"></i></a>
                                </div>
                            </div>
                        </div>
                        <div class="scroll-indicator">
                            <i class="fas fa-chevron-down"></i>
                        </div>
                    </header>

                    <main class="main-content">
                        <section class="about-section">
                            <div class="section-header">
                                <h2><i class="fas fa-user"></i>About me</h2>
                                <div class="section-line"></div>
                            </div>
                            <div class="about-content">
                                <div class="intro-card">
                                    <p class="intro">
                                        {{member.description}}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section class="skills-section">
                            <div class="section-header">
                                <h2><i class="fas fa-cogs"></i>Skills</h2>
                                <div class="section-line"></div>
                            </div>
                            <div class="skills-container">
                                <div class="skills-grid">
                                    <div class="skill-item">
                                        <div class="skill-header">
                                            <div class="skill-icon">
                                                <i class="fab fa-html5"></i>
                                            </div>
                                            <h3>Frontend</h3>
                                        </div>
                                        <div class="skill-bars">
                                            <div class="skill-bar">
                                                <span class="skill-name">HTML & CSS</span>
                                                <div class="progress">
                                                    <div class="progress-bar" data-width="95%"></div>
                                                </div>
                                            </div>
                                            <div class="skill-bar">
                                                <span class="skill-name">JavaScript</span>
                                                <div class="progress">
                                                    <div class="progress-bar" data-width="90%"></div>
                                                </div>
                                            </div>
                                            <div class="skill-bar">
                                                <span class="skill-name">React.js</span>
                                                <div class="progress">
                                                    <div class="progress-bar" data-width="85%"></div>
                                                </div>
                                            </div>
                                            <div class="skill-bar">
                                                <span class="skill-name">Vue.js</span>
                                                <div class="progress">
                                                    <div class="progress-bar" data-width="80%"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="skill-item">
                                        <div class="skill-header">
                                            <div class="skill-icon">
                                                <i class="fas fa-palette"></i>
                                            </div>
                                            <h3>Design Tools</h3>
                                        </div>
                                        <div class="skill-tags">
                                            <span class="skill-tag">Adobe Photoshop</span>
                                            <span class="skill-tag">Figma</span>
                                            <span class="skill-tag">Sketch</span>
                                            <span class="skill-tag">Adobe XD</span>
                                        </div>
                                    </div>
                                    <div class="skill-item">
                                        <div class="skill-header">
                                            <div class="skill-icon">
                                                <i class="fas fa-tools"></i>
                                            </div>
                                            <h3>Development Tools</h3>
                                        </div>
                                        <div class="skill-tags">
                                            <span class="skill-tag">Git & GitHub</span>
                                            <span class="skill-tag">VS Code</span>
                                            <span class="skill-tag">Node.js</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section class="experience-section">
                            <div class="section-header">
                                <h2><i class="fas fa-briefcase"></i>Experience</h2>
                                <div class="section-line"></div>
                            </div>
                            <div class="timeline">
                                <div class="timeline-item">
                                    <div class="timeline-marker">
                                        <i class="fas fa-laptop-code"></i>
                                    </div>
                                    <div class="timeline-content">
                                        <div class="timeline-header">
                                            <h3>Web developer</h3>
                                            <span class="timeline-date">2024/1/ - now</span>
                                        </div>
                                        <p class="description">
                                            Set up my own personal website
                                        </p>
                                        <div class="achievement-tags">
                                            <span class="achievement-tag">UI/UX</span>
                                            <span class="achievement-tag">Optimization</span>
                                            <span class="achievement-tag">API Integration</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="timeline-item">
                                    <div class="timeline-marker">
                                        <i class="fas fa-laptop-code"></i>
                                    </div>
                                    <div class="timeline-content">
                                        <div class="timeline-header">
                                            <h3>Apple Campus Ambassador</h3>
                                            <span class="timeline-date">2025/6/ - 2025/8/</span>
                                        </div>
                                        <p class="description">
                                            Help Apple to promote their products and services to the customers
                                        </p>
                                        <div class="achievement-tags">
                                            <span class="achievement-tag">Customer Service</span>
                                            <span class="achievement-tag">Teamwork</span>
                                            <span class="achievement-tag">Problem Solving</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section class="education-section">
                            <div class="section-header">
                                <h2><i class="fas fa-graduation-cap"></i>Education</h2>
                                <div class="section-line"></div>
                            </div>
                            <div class="education-card">
                                <div class="education-icon">
                                    <i class="fas fa-university"></i>
                                </div>
                                <div class="education-content">
                                    <h3>Computer Science</h3>
                                    <p class="school">
                                        <i class="fas fa-map-marker-alt"></i>
                                        San Francisco State University
                                    </p>
                                    <p class="education-date">
                                        <i class="fas fa-calendar-alt"></i>
                                        2024/9/ - 2026/6/
                                    </p>
                                    <p class="description">
                                        Major in Computer Science, specializing in software development and algorithm design.
                                        Participated in multiple team projects.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section class="contact-section">
                            <div class="section-header">
                                <h2><i class="fas fa-envelope"></i>Contact</h2>
                                <div class="section-line"></div>
                            </div>
                        </section>
                    </main>

                    <footer class="footer">
                        <p>&copy; 2025 Ian Weng. All rights reserved.</p>
                    </footer>

                </div>
        </div>
  `
};
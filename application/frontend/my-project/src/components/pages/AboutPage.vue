<script setup>
import Nav from '../Nav.vue';
import Footer from '../cards/Footer.vue';
import { ref } from 'vue';

const teamMembers = [
  { name: 'Aaron Chai', role: 'Developer', goal: 'Cybersecurity', email: 'achai@sfsu.edu', photo: '/team/aaron.jpg',
    bio: 'A CS student at SFSU. His goal is to work in Cybersecurity. Enjoys going out with friends and taking care of his guinea pigs.' },
  { name: 'Doris Tsai', role: 'Developer', goal: 'Software Development', email: 'stsai@sfsu.edu', photo: '/team/doris.jpg',
    bio: 'A senior CS student at SFSU. She has a dog named Gordon who keeps her company.' },
  { name: 'Gurtej Sangha', role: 'Developer', goal: 'Full Stack Developer', email: 'gsangha@sfsu.edu', photo: '/team/gurtej.jpg',
    bio: 'Passionate about sports, loves soccer and volleyball. Enjoys anime, guitar, and singing. Originally from India.' },
  { name: 'Ian Weng', role: 'Front-end Lead', goal: 'Front-end Development', email: 'ian921030@gmail.com', photo: '/team/ian.jpg',
    bio: 'A front-end engineer who loves technology. Enjoys creating beautiful UIs while continuously learning new technologies.',
    linkedin: 'https://www.linkedin.com/in/weng-li-en/', github: 'https://github.com/IannnWENG' },
  { name: 'Marco Lee', role: 'Team Lead', goal: 'Software Engineering', email: 'mlee@sfsu.edu', photo: '/team/marco.jpg',
    bio: 'Based in San Francisco, passionate about building innovative software solutions.' },
  { name: 'Rafael Barajas', role: 'Developer', goal: 'AI Developer', email: 'rbarajasmendoza@mail.sfsu.edu', photo: '/team/rafael.jpg',
    bio: 'Pursuing a career in AI. Loves Mexican food, nature, and playing guitars.' },
  { name: 'Ryan Quach', role: 'Developer', goal: 'Software Development', email: 'rquach2@sfsu.edu', photo: '/team/ryan.jpg',
    bio: 'A CS student at SFSU, dedicated to learning and growing in software development.' }
];

const selectedMember = ref(null);
function openModal(member) { selectedMember.value = member; }
function closeModal() { selectedMember.value = null; }
</script>

<template>
  <div class="about-page">
    <Nav />

    <!-- Hero Section -->
    <section class="hero">
      <h1>Meet Our Team</h1>
      <div class="divider"><span>🐊</span></div>
    </section>

    <!-- Team Section -->
    <section class="team">
      <h2>Our Developers</h2>
      <p class="subtitle">A dedicated team of SFSU Computer Science students building the future of peer tutoring</p>
      
      <div class="grid">
        <div v-for="member in teamMembers" :key="member.email" class="card" @click="openModal(member)">
          <div class="img-wrap">
            <img :src="member.photo" :alt="member.name" />
            <span class="overlay">View Profile</span>
          </div>
          <div class="info">
            <h3>{{ member.name }}</h3>
            <span class="badge">{{ member.role }}</span>
            <p>{{ member.goal }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="selectedMember" class="modal-bg" @click="closeModal">
        <div class="modal" @click.stop>
          <button class="close" @click="closeModal">×</button>
          <div class="modal-head">
            <img :src="selectedMember.photo" :alt="selectedMember.name" />
            <div>
              <h2>{{ selectedMember.name }}</h2>
              <span>{{ selectedMember.role }}</span>
            </div>
          </div>
          <div class="modal-body">
            <p>{{ selectedMember.bio }}</p>
            <div class="detail"><span>Career Goal</span><strong>{{ selectedMember.goal }}</strong></div>
            <div class="detail"><span>Email</span><a :href="'mailto:' + selectedMember.email">{{ selectedMember.email }}</a></div>
            <div v-if="selectedMember.linkedin || selectedMember.github" class="links">
              <a v-if="selectedMember.linkedin" :href="selectedMember.linkedin" target="_blank">LinkedIn</a>
              <a v-if="selectedMember.github" :href="selectedMember.github" target="_blank">GitHub</a>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <Footer />
  </div>
</template>

<style scoped>
/* Hero */
.hero {
  min-height: 45vh;
  background: linear-gradient(135deg, #253d2c, #0f1a13);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 3rem 2rem;
  color: #fff;
}
.hero h1 {
  font-size: 3rem;
  margin: 0 0 1rem;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}
.hero p {
  font-size: 1.2rem;
  color: rgba(232, 245, 233, 0.9);
  max-width: 600px;
  margin: 0 0 1.5rem;
}
.divider {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.divider::before, .divider::after {
  content: '';
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, transparent, #4ade80);
}
.divider::after { background: linear-gradient(90deg, #4ade80, transparent); }
.divider span { font-size: 1.8rem; }

/* Team */
.team {
  padding: 4rem 5vw;
  background: #fafdf8;
  text-align: center;
}
.team h2 {
  font-size: 2.2rem;
  color: #253d2c;
  margin: 0 0 0.5rem;
}
.team .subtitle {
  color: #5a7d64;
  margin: 0 auto 3rem;
  max-width: 550px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
  max-width: 1300px;
  margin: 0 auto;
}

/* Cards */
.card {
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(37, 61, 44, 0.08);
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}
.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 10px 30px rgba(37, 61, 44, 0.12);
}
.img-wrap {
  position: relative;
  height: 240px;
  overflow: hidden;
}
.img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}
.card:hover .img-wrap img { transform: scale(1.05); }
.overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(37, 61, 44, 0.85), transparent 60%);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 1rem;
  color: #fff;
  font-weight: 600;
  font-size: 0.85rem;
  opacity: 0;
  transition: opacity 0.3s;
}
.card:hover .overlay { opacity: 1; }
.info { padding: 1.2rem; }
.info h3 {
  font-size: 1.15rem;
  color: #253d2c;
  margin: 0 0 0.4rem;
}
.badge {
  display: inline-block;
  background: linear-gradient(135deg, #253d2c, #3a5a42);
  color: #d6e8d8;
  font-size: 0.7rem;
  padding: 0.2rem 0.6rem;
  border-radius: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.5rem;
}
.info p {
  font-size: 0.85rem;
  color: #5a7d64;
  margin: 0;
}

/* Modal */
.modal-bg {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1.5rem;
  backdrop-filter: blur(3px);
}
.modal {
  background: #fff;
  border-radius: 16px;
  max-width: 420px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  position: relative;
  animation: slideIn 0.25s ease;
}
@keyframes slideIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
.close {
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  width: 32px;
  height: 32px;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  font-size: 1.3rem;
  color: #fff;
  cursor: pointer;
  z-index: 10;
}
.close:hover { background: rgba(255, 255, 255, 0.3); }
.modal-head {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #253d2c, #3a5a42);
  border-radius: 16px 16px 0 0;
}
.modal-head img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.25);
}
.modal-head h2 {
  color: #fff;
  font-size: 1.3rem;
  margin: 0 0 0.3rem;
}
.modal-head span {
  background: rgba(74, 222, 128, 0.2);
  color: #4ade80;
  font-size: 0.75rem;
  padding: 0.2rem 0.6rem;
  border-radius: 10px;
}
.modal-body { padding: 1.5rem; }
.modal-body > p {
  color: #4a6b52;
  line-height: 1.6;
  margin: 0 0 1.2rem;
  font-size: 0.95rem;
}
.detail {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.6rem;
  background: #f8faf8;
  border-radius: 6px;
  margin-bottom: 0.6rem;
  font-size: 0.85rem;
}
.detail span { color: #6b8f74; }
.detail strong, .detail a { color: #253d2c; font-weight: 600; }
.detail a { color: #15803d; text-decoration: none; }
.detail a:hover { text-decoration: underline; }
.links {
  display: flex;
  gap: 0.8rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e8f0e8;
}
.links a {
  flex: 1;
  text-align: center;
  padding: 0.6rem;
  background: #f0f7f0;
  color: #253d2c;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.85rem;
  transition: all 0.2s;
}
.links a:hover { background: #253d2c; color: #fff; }

/* Responsive */
@media (max-width: 768px) {
  .hero h1 { font-size: 2.2rem; }
  .hero p { font-size: 1rem; }
  .team h2 { font-size: 1.8rem; }
  .grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
  .modal-head { flex-direction: column; text-align: center; }
  .links { flex-direction: column; }
}
@media (max-width: 480px) {
  .team { padding: 2.5rem 4vw; }
  .divider::before, .divider::after { width: 35px; }
}
</style>

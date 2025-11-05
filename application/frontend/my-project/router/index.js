import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '../src/components/pages/HomePage.vue';
import PageStudFindTutor from '../src/components/pages/PageStudFindTutor.vue';


const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/find-tutor', name: 'findTutor', component: PageStudFindTutor },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
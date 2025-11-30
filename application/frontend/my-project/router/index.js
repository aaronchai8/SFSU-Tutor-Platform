import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../src/components/pages/HomePage.vue'
import PageStudFindTutor from '../src/components/pages/Student/PageStudFindTutor.vue'
import LoginPage from '../src/components/pages/SignUp/LoginPage.vue'
import RegisterPage from '../src/components/pages/SignUp/RegisterPage.vue'
import TutorDashboard from '../src/components/pages/Tutor/TutorDashboard.vue'
import AdminRequestPage from '../src/components/pages/Admin/AdminRequestPage.vue'
import ApplyPage from '../src/components/pages/ApplyPage.vue'
import CompletedSession from '../src/components/pages/Sessions/CompletedSession.vue'
import ActiveSession from '../src/components/pages/Sessions/ActiveSession.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/find-tutor', name: 'findTutor', component: PageStudFindTutor },
  { path: '/login', name: 'login', component: LoginPage },
  { path: '/register', name: 'register', component: RegisterPage },
  { path: '/logout', name: 'logout', redirect: '/' },
  { path: '/tutor/dashboard', name: 'tutorDashboard', component: TutorDashboard },
  { path: '/admin-request', name: 'adminRequest', component: AdminRequestPage },
  { path: '/apply', name: 'ApplyTutor', component: ApplyPage },
  { path: '/sessions/completed', name: 'completedSessions', component: CompletedSession },
  { path: '/sessions/active', name: 'activeSessions', component: ActiveSession }
]


const router = createRouter({
  history: createWebHistory(),
  routes
})


//protect routes that require authentication
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const isAuthenticated = !!token

  // If accessing login or register page and already logged in, redirect to home page
  if ((to.name === 'login' || to.name === 'register') && isAuthenticated) {
    next('/')
    return
  }

 if (to.name === 'logout') {
    localStorage.removeItem('token')
    next()
    return
  }
 

  next()
})

export default router

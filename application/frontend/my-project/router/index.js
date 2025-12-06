import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../src/components/pages/HomePage.vue'
import LoginPage from '../src/components/pages/SignUp/LoginPage.vue'
import RegisterPage from '../src/components/pages/SignUp/RegisterPage.vue'
import TutorPage from '../src/components/pages/Tutor/TutorPage.vue'
import AdminRequestPage from '../src/components/pages/Admin/AdminRequestPage.vue'
import ApplyPage from '../src/components/pages/ApplyPage.vue'
import StudentPage from '../src/components/pages/Student/StudentPage.vue'
import ActiveSessions from '../src/components/pages/Sessions/ActiveSession.vue'
import CompletedSessions from '../src/components/pages/Sessions/CompletedSession.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/student/page', name: 'studentpage', component: StudentPage },
  { path: '/login', name: 'login', component: LoginPage },
  { path: '/register', name: 'register', component: RegisterPage },
  { path: '/tutor/page', name: 'tutorpage', component: TutorPage },
  { path: '/admin/page', name: 'adminpage', component: AdminRequestPage, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/apply', name: 'ApplyTutor', component: ApplyPage, meta: { requiresAuth: true, roles: ['student'] } },
  { path: '/sessions/active', name: 'activesessions', component: ActiveSessions },
  { path: '/sessions/completed', name: 'completedsessions', component: CompletedSessions }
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

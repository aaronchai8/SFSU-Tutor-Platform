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
import PageStudFindTutor from '../src/components/pages/Student/PageStudFindTutor.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },

  { path: '/login', name: 'login', component: LoginPage },
  { path: '/register', name: 'register', component: RegisterPage },

  // Protects student page
  { 
    path: '/student/page', 
    name: 'studentpage', 
    component: StudentPage,
    meta: { requiresAuth: true }
  },

  // Protects tutor page
  { 
    path: '/tutor/page', 
    name: 'tutorpage', 
    component: TutorPage, 
    meta: { requiresAuth: true, roles: ['tutor'] } 
  },

  // Protect admin page
  { 
    path: '/admin/page', 
    name: 'adminpage', 
    component: AdminRequestPage,
    meta: { requiresAuth: true, roles: ['admin'] }
  },

  // Apply page (student only)
  { 
    path: '/apply', 
    name: 'ApplyTutor', 
    component: ApplyPage, 
    meta: { requiresAuth: true, roles: ['student'] } 
  },
  
    // Sessions (UNPROTECTED for now)
  { path: '/sessions/active', name: 'activesessions', component: ActiveSessions },
  { path: '/sessions/completed', name: 'completedsessions', component: CompletedSessions },

  // Search Page
  { path: '/find-tutor', name: 'findTutor', component: PageStudFindTutor }
]

export const routerOptions = {
  history: createWebHistory(),
  routes
}

const router = createRouter(routerOptions)

// Route protection logic
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const role = (localStorage.getItem('role') || 'student').toLowerCase()
  const isAuthenticated = !!token

  // Cannot access login/register if already logged in
  if ((to.name === 'login' || to.name === 'register') && isAuthenticated) {
    return next('/')
  }

  // Logout handler
  if (to.name === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    return next('/login')
  }

  // Must be authenticated for restricted routes
  if (to.meta.requiresAuth && !isAuthenticated) {
    return next('/login')
  }

  // Must have correct role
  if (to.meta.roles && !to.meta.roles.includes(role)) {
    return next('/')
  }

  next()
})

export default router

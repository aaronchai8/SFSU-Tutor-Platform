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
import SearchMain from '../src/components/pages/NonUsers/NewUser.vue'
import AboutPage from '../src/components/pages/AboutPage.vue'
import TutorOpenPosts from '../src/components/pages/Tutor/TutorOpenPosts.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/about', name: 'about', component: AboutPage },

  { path: '/login', name: 'login', component: LoginPage },
  { path: '/register', name: 'register', component: RegisterPage },
  { path: '/search', name: 'searchmain', component: SearchMain },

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

  // Protects tutor open posts page
  {
  path: '/tutor/open-posts',
  name: 'tutoropenposts',
  component: TutorOpenPosts,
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
  { path: '/sessions/completed', name: 'completedsessions', component: CompletedSessions }
]

export const routerOptions = {
  history: createWebHistory(),
  routes
}

const router = createRouter(routerOptions)

// Route protection logic
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const isAuthenticated = !!token

  // get role from stored user object 
  let role = 'student'
  try {
    const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
    role = (storedUser.role || 'student').toLowerCase()
  } catch (e) {
    role = 'student'
  }

  // Cannot access login/register if already logged in
  if ((to.name === 'login' || to.name === 'register') && isAuthenticated) {
    return next('/')
  }

  // Logout handler
  if (to.name === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('user') // clear stored user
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


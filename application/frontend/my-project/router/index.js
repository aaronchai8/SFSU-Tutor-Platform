import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../src/components/pages/HomePage.vue'
import PageStudFindTutor from '../src/components/pages/PageStudFindTutor.vue'
import LoginPage from '../src/components/pages/LoginPage.vue'
import RegisterPage from '../src/components/pages/RegisterPage.vue'
import TutorDashboardPage from '../src/components/pages/TutorDashboardPage.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/find-tutor', name: 'findTutor', component: PageStudFindTutor },
  { path: '/login', name: 'login', component: LoginPage },
  { path: '/register', name: 'register', component: RegisterPage },
  {
    path: '/tutor',
    name: 'tutorDashboard',
    component: TutorDashboardPage,
    // Temporarily disable auth/role checks
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const isAuthenticated = !!token

  if ((to.name === 'login' || to.name === 'register') && isAuthenticated) {
    next('/')
    return
  }

  // Temporarily disable auth/role checks so the tutor page stays accessible
  // if (to.meta?.requiresAuth && !isAuthenticated) {
  //   next({ name: 'login', query: { redirect: to.fullPath } })
  //   return
  // }

  // if (to.meta?.roles && to.meta.roles.length) {
  //   const userRaw = localStorage.getItem('user')
  //   let userRoles = []
  //   try {
  //     const user = userRaw ? JSON.parse(userRaw) : null
  //     if (Array.isArray(user?.roles)) {
  //       userRoles = user.roles
  //     } else if (user?.role) {
  //       userRoles = [user.role]
  //     }
  //   } catch (error) {
  //     console.warn('Failed to parse user from localStorage', error)
  //   }

  //   const hasRole = userRoles.some(role => to.meta.roles.includes(role))
  //   if (!hasRole) {
  //     next('/')
  //     return
  //   }
  // }

  next()
})

export default router
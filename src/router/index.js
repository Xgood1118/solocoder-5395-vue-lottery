import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Manage from '../views/Manage.vue'
import History from '../views/History.vue'
import Settings from '../views/Settings.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/manage', name: 'Manage', component: Manage },
  { path: '/history', name: 'History', component: History },
  { path: '/settings', name: 'Settings', component: Settings }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router

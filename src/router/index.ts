import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import CreatePage from '@/pages/CreatePage.vue'
import GalleryPage from '@/pages/GalleryPage.vue'
import CulturePage from '@/pages/CulturePage.vue'
import CommunityPage from '@/pages/CommunityPage.vue'
import CompetitionPage from '@/pages/CompetitionPage.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
  },
  {
    path: '/create',
    name: 'create',
    component: CreatePage,
  },
  {
    path: '/create/:fold',
    name: 'createWithFold',
    component: CreatePage,
    props: true,
  },
  {
    path: '/gallery',
    name: 'gallery',
    component: GalleryPage,
  },
  {
    path: '/culture',
    name: 'culture',
    component: CulturePage,
  },
  {
    path: '/community',
    name: 'community',
    component: CommunityPage,
  },
  {
    path: '/competition',
    name: 'competition',
    component: CompetitionPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router

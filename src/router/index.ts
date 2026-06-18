import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import CreatePage from '@/pages/CreatePage.vue'
import GalleryPage from '@/pages/GalleryPage.vue'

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
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router

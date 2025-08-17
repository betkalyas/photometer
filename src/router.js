import { createRouter, createWebHistory } from 'vue-router';
import LandingPage from './components/LandingPage.vue';
import Dashboard from './components/Dashboard.vue';
import DashboardHome from './components/DashboardHome.vue';


import Canvas from './components/Canvas.vue';

const routes = [
  {
    path: '/',
    name: 'Landing',
    component: LandingPage,
  },
  {
    path: '/app',
    component: Dashboard,
    redirect: '/app/home',
    children: [
      {
        path: 'home',
        name: 'DashboardHome',
        component: DashboardHome,
      },
      {
        path: 'canvas',
        name: 'Canvas',
        component: Canvas,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
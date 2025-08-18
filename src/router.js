import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    name: 'Landing',
    component: () => import('./components/LandingPage.vue'),
  },
  {
    path: '/app',
    component: () => import('./components/Dashboard.vue'),
    redirect: '/app/home',
    children: [
      {
        path: 'home',
        name: 'DashboardHome',
        component: () => import('./components/DashboardHome.vue'),
      },
      {
        path: 'dashboard',
        name: 'DashboardPage',
        component: () => import('./components/DashboardPage.vue'),
      },
      {
        path: 'chlore',
        name: 'ChlorePage',
        component: () => import('./components/ChlorePage.vue'),
      },
      {
        path: 'metrics',
        name: 'MetricsPage',
        component: () => import('./components/MetricsPage.vue'),
      },
      {
        path: 'settings',
        name: 'SettingsPage',
        component: () => import('./components/SettingsPage.vue'),
      },
      {
        path: 'canvas',
        name: 'Canvas',
        component: () => import('./components/Canvas.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
import { SHOW_PLANS } from '@/config/app.js'
const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/pages/LandingPage.vue') },
      {
        path: 'auth',
        name: 'auth',
        component: () => import('@/pages/AuthPage.vue'),
        meta: { guestOnly: true }
      },
      {
        path: 'reset-password',
        name: 'reset-password',
        component: () => import('@/pages/ResetPasswordPage.vue')
      },
      {
        path: 'library',
        name: 'library',
        component: () => import('@/pages/LibraryPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'play/:slug',
        name: 'play',
        component: () => import('@/pages/PlayPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'account',
        name: 'account',
        component: () => import('@/pages/AccountPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'community',
        name: 'community',
        component: () => import('@/pages/CommunityPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'pricing',
        alias: 'perks',
        name: 'pricing',
        component: () => import('@/pages/PricingPage.vue'),
        // плановете са скрити → само бонусите, на /perks
        beforeEnter: (to) => (!SHOW_PLANS && to.path.startsWith('/pricing') ? { path: '/perks', hash: to.hash } : true)
      },
      { path: 'bugs', name: 'bugs', component: () => import('@/pages/BugReportPage.vue') },
      { path: 'terms', name: 'terms', component: () => import('@/pages/TermsPage.vue') },
      { path: 'privacy', name: 'privacy', component: () => import('@/pages/PrivacyPage.vue') },
      // Game Book Studio – засега само за админ
      {
        path: 'studio',
        name: 'studio',
        component: () => import('@/pages/StudioPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      // реклама + планове за автори – засега преглед само за admin
      {
        path: 'studio/plans',
        name: 'studio-plans',
        component: () => import('@/pages/StudioPlansPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      // ръководството е публично – линкът може да се споделя
      { path: 'studio/guide', name: 'studio-guide', component: () => import('@/pages/BuilderGuidePage.vue') },
      {
        path: 'studio/:id/print',
        name: 'studio-print',
        component: () => import('@/pages/StudioPrintPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'studio/:id',
        name: 'studio-editor',
        component: () => import('@/pages/StudioEditorPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true, fullscreen: true }
      },
      // книги-игри от Studio: всеки влязъл (видимостта се проверява в базата)
      {
        path: 'read/:id',
        name: 'read',
        component: () => import('@/pages/ReadPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'admin',
        name: 'admin',
        component: () => import('@/pages/AdminPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      }
    ]
  },

  // Сертификат по линк – самостоятелна страница за печат (без менюто на сайта)
  {
    path: '/certificate/:id',
    name: 'certificate',
    component: () => import('@/pages/CertificatePage.vue')
  },

  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue')
  }
]

export default routes

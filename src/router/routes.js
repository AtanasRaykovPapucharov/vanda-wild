import { SHOW_DEDICATION } from 'src/config'
// the cover is the first page everyone sees: it comes with the main file, one download less
import TitlePage from 'pages/TitlePage.vue'

const routes = [
  { path: '/', name: 'title', component: TitlePage },
  {
    path: '/game',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'story', component: () => import('pages/StoryPage.vue') },
      { path: 'map', name: 'map', component: () => import('pages/MapPage.vue') },
      { path: 'lessons', name: 'lessons', component: () => import('pages/LessonsPage.vue') },
      { path: 'lessons/:id', name: 'lesson', component: () => import('pages/LessonPage.vue'), props: true },
      { path: 'course', name: 'course', component: () => import('pages/CoursePage.vue') },
      { path: 'course/:id', name: 'course-lesson', component: () => import('pages/CourseLessonPage.vue'), props: true },
      { path: 'sketchbook', name: 'sketchbook', component: () => import('pages/SketchbookPage.vue') },
      { path: 'gallery', name: 'gallery', component: () => import('pages/GalleryPage.vue') },
      { path: 'progress', name: 'progress', component: () => import('pages/ProgressPage.vue') },
      { path: 'studio', name: 'studio', component: () => import('pages/StudioPage.vue') },
      {
        path: 'studio/:tool(mixer|palette|values|grid|perspective|proportions|portfolio)',
        name: 'studio-tool',
        component: () => import('pages/StudioToolPage.vue'),
        props: true
      },
      SHOW_DEDICATION
        ? { path: 'dedication', name: 'dedication', component: () => import('pages/DedicationPage.vue') }
        : { path: 'dedication', name: 'dedication', redirect: { name: 'story' } }
    ]
  },
  { path: '/:catchAll(.*)*', redirect: '/' }
]

export default routes

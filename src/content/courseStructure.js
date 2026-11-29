// ─────────────────────────────────────────────────────────────
//  Drawing course: language-independent structure.
//  Follows the progression of "Drawing for the Absolute Beginner"
//  (Mark & Mary Willenbrink, North Light Books, 2006); all texts
//  are original retellings in ./course/{bg,en,es}.js
// ─────────────────────────────────────────────────────────────
export const COURSE_MODULES = [
  { id: 'm0', icon: 'inventory_2', lessons: ['pencils', 'paper'] },
  { id: 'm1', icon: 'gesture', lessons: ['grip', 'structural', 'values-sketch', 'contour-sketch'] },
  { id: 'm2', icon: 'architecture', lessons: ['shapes', 'proportions', 'persp1', 'persp2', 'atmosphere', 'ellipses'] },
  { id: 'm3', icon: 'contrast', lessons: ['contrast', 'strokes', 'light'] },
  { id: 'm4', icon: 'forest', lessons: ['nature', 'textures', 'animals', 'figure', 'face'] },
  { id: 'm5', icon: 'grid_on', lessons: ['arranging', 'elements'] },
  { id: 'm6', icon: 'brush', lessons: ['still-life', 'landscape'] }
]

/** skill = which of Jasmine's skills grows; tool = interactive widget; answers = correct quiz option per question */
export const COURSE_LESSONS = [
  { id: 'pencils', skill: 'line', tool: 'grades', answers: [2] },
  { id: 'paper', skill: 'composition', answers: [1] },
  { id: 'grip', skill: 'line', answers: [1] },
  { id: 'structural', skill: 'composition', answers: [1] },
  { id: 'values-sketch', skill: 'light', tool: 'squint', answers: [1] },
  { id: 'contour-sketch', skill: 'line', answers: [0] },
  { id: 'shapes', skill: 'composition', answers: [1] },
  { id: 'proportions', skill: 'composition', answers: [1] },
  { id: 'persp1', skill: 'composition', tool: 'persp1', answers: [1] },
  { id: 'persp2', skill: 'composition', tool: 'persp2', answers: [1] },
  { id: 'atmosphere', skill: 'light', answers: [1] },
  { id: 'ellipses', skill: 'line', tool: 'ellipse', answers: [1] },
  { id: 'contrast', skill: 'light', tool: 'relative', answers: [0] },
  { id: 'strokes', skill: 'light', tool: 'hatching', answers: [1] },
  { id: 'light', skill: 'light', tool: 'sphere', answers: [1] },
  { id: 'nature', skill: 'line', answers: [1] },
  { id: 'textures', skill: 'courage', answers: [1] },
  { id: 'animals', skill: 'line', answers: [1] },
  { id: 'figure', skill: 'composition', tool: 'figure', answers: [1] },
  { id: 'face', skill: 'light', tool: 'face', answers: [0] },
  { id: 'arranging', skill: 'composition', tool: 'thirds', answers: [0] },
  { id: 'elements', skill: 'composition', answers: [1] },
  { id: 'still-life', skill: 'light', answers: [1] },
  { id: 'landscape', skill: 'courage', answers: [1] }
].map(l => ({ ...l, module: COURSE_MODULES.find(m => m.lessons.includes(l.id)).id }))

export const courseLessonById = Object.fromEntries(COURSE_LESSONS.map(l => [l.id, l]))
export const COURSE_XP = { read: 2, task: 4, quiz: 3 }

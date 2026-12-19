// ─────────────────────────────────────────────────────────────
//  Language-independent structure of the gamebook.
//  All texts live in ./bg.js, ./en.js, ./es.js (same keys).
// ─────────────────────────────────────────────────────────────
import horseDove from 'src/assets/paintings/horse-dove.webp'
import nightBathing from 'src/assets/paintings/night-bathing.webp'
import townSong from 'src/assets/paintings/town-song.webp'
import luteGirl from 'src/assets/paintings/lute-girl.webp'
import tightrope from 'src/assets/paintings/tightrope.webp'
import guardedChild from 'src/assets/paintings/guarded-child.webp'
import stGeorge from 'src/assets/paintings/st-george.webp'
import girlCoins from 'src/assets/paintings/girl-coins.webp'
import tangoWoman from 'src/assets/paintings/tango-woman.webp'
import redTango from 'src/assets/paintings/red-tango.webp'
import fireMare from 'src/assets/paintings/fire-mare.webp'
import boatAngel from 'src/assets/paintings/boat-angel.webp'
import blueViolin from 'src/assets/paintings/blue-violin.webp'

export const START_NODE = 'start'

/** Jasmine's five drawing skills */
export const SKILLS = ['line', 'light', 'color', 'composition', 'courage']
export const SKILL_ICONS = {
  line: 'gesture',
  light: 'wb_sunny',
  color: 'palette',
  composition: 'grid_on',
  courage: 'local_fire_department'
}
/** total XP needed for level 1..5 */
export const XP_LEVELS = [10, 25, 45, 70, 100]
export const MAX_LEVEL = XP_LEVELS.length

/** Vanda's bonus on her own dice checks, years of mountains, paint and stubbornness */
export const VANDA_BONUS = 3

/** Perks (abilities) Jasmine unlocks. Each gives +1 on dice checks of its skill. */
export const PERKS = [
  { id: 'eye', icon: 'visibility', skill: 'line', level: 2 },
  { id: 'squint', icon: 'contrast', skill: 'light', level: 2 },
  { id: 'warmcool', icon: 'thermostat', skill: 'color', level: 2 },
  { id: 'eyepath', icon: 'route', skill: 'composition', level: 2 },
  { id: 'brave', icon: 'pan_tool', skill: 'courage', level: 2 },
  { id: 'breath', icon: 'air', skill: 'line', lesson: 'ink' },
  { id: 'master', icon: 'workspace_premium', all: 3 }
]

export const PAINTINGS = [
  { id: 'horse-dove', src: horseDove, tone: 'red' },
  { id: 'night-bathing', src: nightBathing, tone: 'blue' },
  { id: 'girl-coins', src: girlCoins, tone: 'red' },
  { id: 'red-tango', src: redTango, tone: 'red' },
  { id: 'town-song', src: townSong, tone: 'ochre' },
  { id: 'lute-girl', src: luteGirl, tone: 'ink' },
  { id: 'guarded-child', src: guardedChild, tone: 'ochre' },
  { id: 'tightrope', src: tightrope, tone: 'red' },
  { id: 'st-george', src: stGeorge, tone: 'blue', star: true },
  { id: 'tango-woman', src: tangoWoman, tone: 'blue' },
  { id: 'fire-mare', src: fireMare, tone: 'red' },
  { id: 'boat-angel', src: boatAngel, tone: 'blue' },
  { id: 'blue-violin', src: blueViolin, tone: 'blue' }
]
export const paintingById = Object.fromEntries(PAINTINGS.map(p => [p.id, p]))

export const ITEMS = {
  sketchbook: 'menu_book',
  pencil: 'edit',
  charcoal: 'brush',
  scarf: 'checkroom',
  flyer: 'music_note',
  inkbrush: 'draw',
  iconcard: 'auto_awesome',
  grandmabook: 'auto_stories',
  rose: 'local_florist'
}

/** Map of Samodivets, coordinates on a 1000×700 SVG */
export const LOCATIONS = [
  { id: 'camp', x: 250, y: 500, icon: 'cabin' },
  { id: 'square', x: 500, y: 470, icon: 'schedule' },
  { id: 'chitalishte', x: 610, y: 535, icon: 'museum' },
  { id: 'lake', x: 395, y: 610, icon: 'water' },
  { id: 'forest', x: 165, y: 345, icon: 'forest' },
  { id: 'ravine', x: 315, y: 300, icon: 'landslide' },
  { id: 'ridge', x: 745, y: 265, icon: 'cottage' },
  { id: 'meadow', x: 860, y: 430, icon: 'grass' },
  { id: 'rocks', x: 370, y: 165, icon: 'terrain' },
  { id: 'monastery', x: 560, y: 82, icon: 'church' }
]
export const TRAILS = [
  ['camp', 'forest'], ['forest', 'ravine'], ['ravine', 'ridge'], ['camp', 'square'],
  ['square', 'chitalishte'], ['square', 'lake'], ['square', 'ridge'], ['ridge', 'meadow'],
  ['ridge', 'rocks'], ['rocks', 'monastery'], ['meadow', 'monastery'], ['forest', 'rocks']
]

/** Lessons: skill they train, reference painting, quiz answers (index of the correct option) */
export const LESSONS = [
  { id: 'contour', skill: 'line', ref: 'horse-dove', answers: [1, 2] },
  { id: 'gesture', skill: 'line', ref: 'tango-woman', answers: [0, 2] },
  { id: 'values', skill: 'light', ref: 'lute-girl', answers: [2, 0] },
  { id: 'warmcool', skill: 'color', ref: 'night-bathing', answers: [1, 1] },
  { id: 'eyepath', skill: 'composition', ref: 'red-tango', answers: [0, 2] },
  { id: 'collage', skill: 'courage', ref: 'town-song', answers: [2, 1] },
  { id: 'portrait', skill: 'light', ref: 'guarded-child', answers: [1, 0] },
  { id: 'ink', skill: 'line', ref: 'tightrope', answers: [0, 1] },
  { id: 'icon', skill: 'color', ref: 'st-george', answers: [2, 2] },
  { id: 'exhibit', skill: 'composition', ref: 'girl-coins', answers: [1, 0] }
]
export const lessonById = Object.fromEntries(LESSONS.map(l => [l.id, l]))
export const LESSON_XP = { read: 3, task: 6, quiz: 6 }

export const ENDINGS = ['postcard', 'tokyo', 'tango', 'golden']
export const CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 8]

/*
  Node schema
  ───────────
  pov:   'j' (Jasmine) | 'v' (Vanda)
  ch:    chapter number
  loc:   location id (marks it visited on the map)
  art:   painting id shown in the scene (also reveals it in the gallery)
  fx:    effects applied when the node is entered
          { xp:{skill:n}, bond:n, coins:n, item:'id', flag:'id'|[ids], lesson:'id', reveal:[ids] }
  choices: [{ id, to, fx, req, dice }]
          req:  { skill:{courage:1}, bond:n, flag:'id', item:'id' }
          dice: { skill:'line' | who:'vanda', target:n, ok:'node', ko:'node' }
  hub:   { options:[{ loc, to }], min:n, exit:'node' }
  ending:'id'
*/
export const NODES = {
  // ── Chapter 1 · The bowl of hills ──────────────────────────
  start: {
    pov: 'j', ch: 1, loc: 'camp',
    choices: [
      { id: 'a', to: 'sketch_town', fx: { xp: { line: 3 } } },
      { id: 'b', to: 'kids', fx: { flag: 'heard_legend' } }
    ]
  },
  sketch_town: {
    pov: 'j', ch: 1, loc: 'camp',
    choices: [{ id: 'a', to: 'hike', fx: { xp: { courage: 2 } } }]
  },
  kids: {
    pov: 'j', ch: 1, loc: 'camp',
    choices: [{ id: 'a', to: 'hike', fx: { xp: { courage: 2 } } }]
  },
  hike: {
    pov: 'j', ch: 1, loc: 'forest', art: 'horse-dove',
    choices: [
      { id: 'a', to: 'lost', fx: { xp: { courage: 3 } } },
      { id: 'b', dice: { skill: 'line', target: 7, ok: 'sketch_ok', ko: 'sketch_fail' } }
    ]
  },
  sketch_ok: {
    pov: 'j', ch: 1, loc: 'forest', fx: { xp: { line: 5 } },
    choices: [{ id: 'a', to: 'lost' }]
  },
  sketch_fail: {
    pov: 'j', ch: 1, loc: 'forest', fx: { xp: { line: 2, courage: 2 } },
    choices: [{ id: 'a', to: 'lost' }]
  },
  lost: {
    pov: 'j', ch: 1, loc: 'ravine',
    choices: [
      { id: 'a', to: 'rescue', fx: { flag: 'shouted', xp: { courage: 3 } } },
      { id: 'b', to: 'rescue', fx: { flag: 'hid' } }
    ]
  },

  // ── Chapter 2 · The Wild One ───────────────────────────────
  rescue: {
    pov: 'v', ch: 2, loc: 'ridge',
    choices: [
      { id: 'a', dice: { who: 'vanda', target: 8, ok: 'rescue_ok', ko: 'rescue_hard' } },
      { id: 'b', to: 'meet', fx: { bond: 5, flag: 'mecho' } }
    ]
  },
  rescue_ok: {
    pov: 'v', ch: 2, loc: 'ravine',
    choices: [{ id: 'a', to: 'meet' }]
  },
  rescue_hard: {
    pov: 'v', ch: 2, loc: 'ravine', fx: { bond: 3, flag: 'vanda_hurt' },
    choices: [{ id: 'a', to: 'meet' }]
  },
  meet: {
    pov: 'j', ch: 2, loc: 'ravine', fx: { item: 'scarf', bond: 5 },
    choices: [{ id: 'a', to: 'house' }]
  },
  house: {
    pov: 'j', ch: 2, loc: 'ridge', art: 'st-george', fx: { reveal: ['horse-dove'] },
    choices: [
      { id: 'a', to: 'horse_story' },
      { id: 'b', to: 'first_lesson', fx: { xp: { courage: 4 }, bond: 5, flag: 'showed_sketch' } },
      { id: 'c', to: 'first_lesson', fx: { xp: { line: 2 } } }
    ]
  },
  horse_story: {
    pov: 'v', ch: 2, loc: 'ridge', art: 'horse-dove', fx: { bond: 8 },
    choices: [{ id: 'a', to: 'first_lesson' }]
  },
  first_lesson: {
    pov: 'v', ch: 2, loc: 'ridge', fx: { lesson: 'contour', item: 'charcoal', xp: { line: 3 } },
    choices: [{ id: 'a', to: 'morning' }]
  },
  morning: {
    pov: 'j', ch: 2, loc: 'ridge',
    choices: [{ id: 'a', to: 'camp_forbid' }]
  },

  // ── Chapter 3 · The ban ────────────────────────────────────
  camp_forbid: {
    pov: 'j', ch: 3, loc: 'camp',
    choices: [
      { id: 'a', to: 'obey' },
      { id: 'b', dice: { skill: 'courage', target: 7, ok: 'sneak_ok', ko: 'sneak_caught' } },
      { id: 'c', to: 'mom_letter', req: { skill: { courage: 1 } } }
    ]
  },
  obey: {
    pov: 'j', ch: 3, loc: 'camp',
    choices: [
      { id: 'a', to: 'end_postcard' },
      { id: 'b', to: 'sneak_ok', fx: { xp: { courage: 3 } } }
    ]
  },
  end_postcard: { pov: 'j', ch: 8, loc: 'camp', ending: 'postcard' },
  sneak_ok: {
    pov: 'j', ch: 3, loc: 'ridge', fx: { xp: { courage: 4 } },
    choices: [{ id: 'a', to: 'ridge' }]
  },
  sneak_caught: {
    pov: 'j', ch: 3, loc: 'camp', fx: { flag: 'bobi_ally', xp: { line: 2, courage: 2 } },
    choices: [{ id: 'a', to: 'ridge' }]
  },
  mom_letter: {
    pov: 'j', ch: 3, loc: 'camp', fx: { flag: 'permission', bond: 3, xp: { courage: 3 } },
    choices: [{ id: 'a', to: 'ridge' }]
  },
  ridge: {
    pov: 'v', ch: 3, loc: 'ridge', art: 'girl-coins', fx: { lesson: 'gesture', bond: 5 },
    choices: [{ id: 'a', to: 'hub' }]
  },

  // ── Chapter 4 · Summer on the ridge (map hub) ──────────────
  hub: {
    pov: 'j', ch: 4, loc: 'ridge',
    hub: {
      options: [
        { loc: 'lake', to: 'lake' },
        { loc: 'square', to: 'square' },
        { loc: 'chitalishte', to: 'chitalishte' },
        { loc: 'ridge', to: 'kitchen' },
        { loc: 'meadow', to: 'mare' }
      ],
      min: 3,
      exit: 'letter'
    }
  },
  lake: {
    pov: 'v', ch: 4, loc: 'lake', art: 'night-bathing', fx: { lesson: 'warmcool' },
    choices: [
      { id: 'a', to: 'hub', fx: { bond: 6 } },
      { id: 'b', to: 'hub', fx: { xp: { color: 5 } } }
    ]
  },
  square: {
    pov: 'j', ch: 4, loc: 'square', art: 'red-tango', fx: { lesson: 'eyepath', item: 'flyer', flag: 'met_mateo' },
    choices: [
      { id: 'a', to: 'hub', fx: { bond: 4, flag: 'told_vanda' } },
      { id: 'b', to: 'hub', fx: { xp: { composition: 5 } } }
    ]
  },
  chitalishte: {
    pov: 'v', ch: 4, loc: 'chitalishte', art: 'town-song', fx: { lesson: 'collage', flag: 'exhibition_offer' },
    choices: [
      { id: 'a', to: 'hub', fx: { xp: { courage: 2 } } },
      { id: 'b', to: 'hub', fx: { bond: 6, flag: 'maybe_exhibit' } }
    ]
  },
  kitchen: {
    pov: 'v', ch: 4, loc: 'ridge', art: 'lute-girl', fx: { lesson: 'values' },
    choices: [
      { id: 'a', to: 'hub', fx: { bond: 6, xp: { courage: 3 } } },
      { id: 'b', to: 'hub', fx: { xp: { light: 5 } } }
    ]
  },

  // the red mare called Vanda Wild: when Vanda rides her, they become one
  mare: {
    pov: 'j', ch: 4, loc: 'meadow',
    choices: [
      { id: 'a', to: 'mare_ride', fx: { bond: 3 } },
      { id: 'b', to: 'mare_ride', fx: { xp: { line: 3 } } }
    ]
  },
  mare_ride: {
    pov: 'v', ch: 4, loc: 'meadow', art: 'fire-mare', fx: { flag: 'rode_mare', xp: { courage: 2 } },
    choices: [
      { id: 'a', to: 'hub', fx: { bond: 6 } },
      { id: 'b', to: 'hub', fx: { xp: { color: 5 } } }
    ]
  },

  // ── Chapter 5 · A parcel from Japan ────────────────────────
  letter: {
    pov: 'v', ch: 5, loc: 'ridge', art: 'guarded-child', fx: { lesson: 'portrait' },
    choices: [
      { id: 'a', to: 'ink', fx: { bond: 5 } },
      { id: 'b', to: 'alone' }
    ]
  },
  alone: {
    pov: 'v', ch: 5, loc: 'ridge', art: 'blue-violin', fx: { bond: 4, xp: { courage: 3, light: 2 } },
    choices: [{ id: 'a', to: 'ink' }]
  },
  ink: {
    pov: 'j', ch: 5, loc: 'ridge', art: 'tightrope', fx: { lesson: 'ink', item: 'inkbrush', bond: 5, xp: { line: 3 } },
    choices: [{ id: 'a', to: 'trip_plan' }]
  },

  // ── Chapter 6 · The Cloud Monastery ────────────────────────
  trip_plan: {
    pov: 'j', ch: 6, loc: 'ridge',
    choices: [
      { id: 'a', to: 'route_rocks' },
      { id: 'b', to: 'route_forest' }
    ]
  },
  route_rocks: {
    pov: 'v', ch: 6, loc: 'rocks',
    choices: [{ id: 'a', dice: { skill: 'courage', target: 8, ok: 'eagle', ko: 'fog' } }]
  },
  eagle: {
    pov: 'j', ch: 6, loc: 'rocks', fx: { xp: { courage: 5, line: 3 } },
    choices: [{ id: 'a', to: 'monastery' }]
  },
  fog: {
    pov: 'v', ch: 6, loc: 'rocks', fx: { bond: 6, xp: { courage: 2 } },
    choices: [{ id: 'a', to: 'monastery' }]
  },
  route_forest: {
    pov: 'j', ch: 6, loc: 'meadow', art: 'horse-dove', fx: { xp: { line: 4 }, bond: 3, coins: 1 },
    choices: [{ id: 'a', to: 'monastery' }]
  },
  monastery: {
    pov: 'j', ch: 6, loc: 'monastery', fx: { lesson: 'icon' },
    choices: [{ id: 'a', dice: { skill: 'line', target: 9, ok: 'icon_ok', ko: 'icon_heart' } }]
  },
  icon_ok: {
    pov: 'j', ch: 6, loc: 'monastery', fx: { xp: { line: 4, light: 3 }, item: 'iconcard' },
    choices: [{ id: 'a', to: 'grandma' }]
  },
  icon_heart: {
    pov: 'j', ch: 6, loc: 'monastery', fx: { xp: { courage: 5 }, item: 'iconcard' },
    choices: [{ id: 'a', to: 'grandma' }]
  },
  grandma: {
    pov: 'v', ch: 6, loc: 'monastery', fx: { item: 'grandmabook', flag: 'grandma' },
    choices: [
      { id: 'a', to: 'return', fx: { flag: 'sisters_msg', bond: 4 } },
      { id: 'b', to: 'return', fx: { bond: 2 } }
    ]
  },
  return: {
    pov: 'j', ch: 6, loc: 'rocks', art: 'boat-angel', fx: { bond: 5 },
    choices: [{ id: 'a', to: 'prep' }]
  },

  // ── Chapter 7 · Red on Blue ────────────────────────────────
  prep: {
    pov: 'j', ch: 7, loc: 'chitalishte', fx: { lesson: 'exhibit' },
    choices: [
      { id: 'a', fx: { flag: 'jp_horse' }, dice: { skill: 'line', target: 9, ok: 'paint_ok', ko: 'paint_rough' } },
      { id: 'b', fx: { flag: 'jp_portrait' }, dice: { skill: 'light', target: 9, ok: 'paint_ok', ko: 'paint_rough' } },
      { id: 'c', fx: { flag: 'jp_town' }, dice: { skill: 'composition', target: 9, ok: 'paint_ok', ko: 'paint_rough' } }
    ]
  },
  paint_ok: {
    pov: 'j', ch: 7, loc: 'ridge', fx: { flag: 'jp_good', xp: { courage: 4 } },
    choices: [{ id: 'a', to: 'missing' }]
  },
  paint_rough: {
    pov: 'j', ch: 7, loc: 'ridge', fx: { xp: { courage: 6 }, bond: 3 },
    choices: [{ id: 'a', to: 'missing' }]
  },
  missing: {
    pov: 'v', ch: 7, loc: 'ridge',
    choices: [
      { id: 'a', to: 'confront' },
      { id: 'b', to: 'search' }
    ]
  },
  confront: {
    pov: 'v', ch: 7, loc: 'square', fx: { flag: 'confronted' },
    choices: [{ id: 'a', to: 'found' }]
  },
  search: {
    pov: 'j', ch: 7, loc: 'ridge',
    choices: [{ id: 'a', dice: { skill: 'line', target: 7, ok: 'found', ko: 'confront' } }]
  },
  found: {
    pov: 'v', ch: 7, loc: 'ridge', art: 'st-george', fx: { bond: 4 },
    choices: [{ id: 'a', to: 'milonga' }]
  },
  milonga: {
    pov: 'v', ch: 7, loc: 'square', art: 'red-tango',
    choices: [
      { id: 'a', to: 'opening', fx: { flag: 'danced', item: 'rose' } },
      { id: 'b', to: 'opening', fx: { bond: 5, xp: { line: 3, composition: 3 } } }
    ]
  },
  opening: {
    pov: 'j', ch: 7, loc: 'chitalishte', art: 'tango-woman',
    fx: { reveal: ['horse-dove', 'night-bathing', 'girl-coins', 'red-tango', 'town-song', 'lute-girl', 'guarded-child', 'tightrope', 'st-george', 'tango-woman', 'fire-mare', 'boat-angel', 'blue-violin'] },
    choices: [{ id: 'a', to: 'offer' }]
  },
  offer: {
    pov: 'v', ch: 7, loc: 'chitalishte', art: 'st-george',
    choices: [
      { id: 'a', to: 'end_tokyo' },
      { id: 'b', to: 'end_tango' },
      { id: 'c', to: 'end_golden', req: { bond: 60, flag: 'sisters_msg' } }
    ]
  },

  // ── Epilogue · endings ─────────────────────────────────────
  end_tokyo: { pov: 'j', ch: 8, loc: 'ridge', art: 'tightrope', ending: 'tokyo' },
  end_tango: { pov: 'j', ch: 8, loc: 'square', art: 'tango-woman', ending: 'tango' },
  end_golden: { pov: 'j', ch: 8, loc: 'chitalishte', art: 'st-george', ending: 'golden' }
}

/** "the path of the eye": where a viewer's eye usually travels across each painting
 *  (x, y from 0 to 1 over the picture), drawn on demand in the painting viewer */
export const EYE_PATHS = {
  'horse-dove': [[0.6, 0.24], [0.28, 0.24], [0.5, 0.4], [0.45, 0.74], [0.6, 0.3]],
  'night-bathing': [[0.08, 0.12], [0.72, 0.2], [0.27, 0.28], [0.18, 0.52], [0.5, 0.86], [0.74, 0.32]],
  'town-song': [[0.36, 0.26], [0.46, 0.5], [0.5, 0.76], [0.82, 0.56], [0.62, 0.22]],
  'lute-girl': [[0.36, 0.13], [0.75, 0.3], [0.42, 0.42], [0.4, 0.72], [0.82, 0.46], [0.86, 0.12]],
  tightrope: [[0.36, 0.2], [0.8, 0.5], [0.45, 0.76], [0.2, 0.5]],
  'guarded-child': [[0.45, 0.42], [0.48, 0.56], [0.82, 0.2], [0.12, 0.2], [0.45, 0.4]],
  'st-george': [[0.6, 0.1], [0.62, 0.55], [0.66, 0.86], [0.3, 0.56], [0.58, 0.14]],
  'girl-coins': [[0.48, 0.12], [0.48, 0.55], [0.5, 0.76], [0.2, 0.45], [0.47, 0.14]],
  'tango-woman': [[0.44, 0.12], [0.75, 0.25], [0.4, 0.64], [0.6, 0.86], [0.46, 0.16]],
  'red-tango': [[0.6, 0.15], [0.56, 0.5], [0.15, 0.6], [0.45, 0.86], [0.62, 0.2]],
  'fire-mare': [[0.45, 0.08], [0.45, 0.45], [0.45, 0.62], [0.5, 0.94], [0.86, 0.4]],
  'boat-angel': [[0.4, 0.12], [0.4, 0.33], [0.15, 0.38], [0.55, 0.66], [0.72, 0.45], [0.82, 0.15]],
  'blue-violin': [[0.5, 0.33], [0.6, 0.6], [0.2, 0.5], [0.36, 0.85], [0.8, 0.2]]
}

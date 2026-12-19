// Starts downloading the story of the reader's language right away, in parallel with
// the Game Book Hub sign-in check (boot/gbh.js), instead of after it.
import { loadContent } from 'src/content'
import { loadCourse } from 'src/content/course'

export default () => {
  let l = 'bg'
  try { l = JSON.parse(localStorage.getItem('vanda-wild:meta:v1') || '{}').locale || 'bg' } catch (e) { /* bg */ }
  loadContent(l).catch(() => {})
  loadCourse(l).catch(() => {})
}

// Quiet sound in the background, made in the browser with the Web Audio API
// (no recordings, so nothing to download and no rights to clear):
// rain, a summer night on the ridge, and the stove crackling in Vanda's kitchen.
import { ref } from 'vue'

export const AMBIENCES = ['off', 'auto', 'rain', 'night', 'fire']
// which pages sound like what when "auto" is chosen
const AUTO = {
  rain: ['lost', 'rescue', 'rescue_ok', 'rescue_hard', 'meet', 'fog'],
  fire: ['house', 'horse_story', 'first_lesson', 'kitchen', 'alone', 'ink', 'letter', 'ridge'],
  night: ['lake', 'return', 'milonga', 'sneak_ok', 'found', 'confront', 'search', 'missing', 'route_forest', 'mare', 'mare_ride']
}
export function autoFor (nodeId) {
  for (const [k, list] of Object.entries(AUTO)) if (list.includes(nodeId)) return k
  return 'off'
}

export const playing = ref('off')
let ctx = null
let master = null
let current = null // { kind, out: GainNode, stop() }

function audio () {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
    // browsers start audio only after a touch or a click
    const wake = () => { if (ctx.state === 'suspended') ctx.resume() }
    window.addEventListener('pointerdown', wake, { passive: true })
    window.addEventListener('keydown', wake)
  }
  return ctx
}

function noiseBuffer (c, kind = 'white', seconds = 4) {
  const len = c.sampleRate * seconds
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 } else d[i] = w
  }
  return buf
}
function loop (c, buf) { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; return s }
function filter (c, type, freq, q = 0.7) { const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f }
function gain (c, v) { const g = c.createGain(); g.gain.value = v; return g }

const makers = {
  rain (c, out) {
    const nodes = []
    const hiss = loop(c, noiseBuffer(c)); const lp = filter(c, 'lowpass', 2600); const hp = filter(c, 'highpass', 500); const g = gain(c, 0.35)
    hiss.connect(hp).connect(lp).connect(g).connect(out); hiss.start(); nodes.push(hiss)
    const rumble = loop(c, noiseBuffer(c, 'brown')); const g2 = gain(c, 0.5)
    rumble.connect(filter(c, 'lowpass', 300)).connect(g2).connect(out); rumble.start(); nodes.push(rumble)
    // single drops on leaves and on the roof
    const drops = setInterval(() => {
      const n = 1 + Math.floor(Math.random() * 3)
      for (let i = 0; i < n; i++) {
        const t = c.currentTime + Math.random() * 0.25
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(1800 + Math.random() * 2200, t); o.frequency.exponentialRampToValueAtTime(400, t + 0.05)
        const e = gain(c, 0); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.05, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
        o.connect(e).connect(out); o.start(t); o.stop(t + 0.08)
      }
    }, 140)
    return () => { clearInterval(drops); nodes.forEach(n => n.stop()) }
  },
  night (c, out) {
    const nodes = []
    // wind over the ridge, rising and falling
    const wind = loop(c, noiseBuffer(c, 'brown')); const bp = filter(c, 'bandpass', 500, 0.6); const g = gain(c, 0.55)
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07; const lg = gain(c, 300); lfo.connect(lg).connect(bp.frequency); lfo.start(); nodes.push(lfo)
    wind.connect(bp).connect(g).connect(out); wind.start(); nodes.push(wind)
    // crickets: short trains of high chirps
    const chirp = setInterval(() => {
      const base = c.currentTime + Math.random() * 0.4
      const f = 4200 + Math.random() * 600
      for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
        const t = base + i * 0.045
        const o = c.createOscillator(); o.frequency.value = f
        const e = gain(c, 0); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(0.018, t + 0.008); e.gain.linearRampToValueAtTime(0, t + 0.03)
        o.connect(e).connect(out); o.start(t); o.stop(t + 0.04)
      }
    }, 900)
    return () => { clearInterval(chirp); nodes.forEach(n => n.stop()) }
  },
  fire (c, out) {
    const nodes = []
    const roar = loop(c, noiseBuffer(c, 'brown')); const g = gain(c, 0.6)
    roar.connect(filter(c, 'lowpass', 420)).connect(g).connect(out); roar.start(); nodes.push(roar)
    const crackle = setInterval(() => {
      if (Math.random() < 0.35) return
      const t = c.currentTime + Math.random() * 0.1
      const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 'white', 0.05)
      const e = gain(c, 0); e.gain.setValueAtTime(0.12 + Math.random() * 0.25, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.01 + Math.random() * 0.04)
      src.connect(filter(c, 'highpass', 1500 + Math.random() * 3000)).connect(e).connect(out); src.start(t)
    }, 120)
    return () => { clearInterval(crackle); nodes.forEach(n => n.stop()) }
  }
}

export function setVolume (v) {
  if (master) master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), ctx.currentTime, 0.1)
}

/** play one ambience ('rain' | 'night' | 'fire'), or 'off'; fades between them */
export function play (kind, volume = 0.5) {
  if (kind === playing.value) return
  const c = audio()
  if (!c) return
  if (c.state === 'suspended') c.resume()
  setVolume(volume)
  if (current) {
    const old = current
    old.out.gain.setTargetAtTime(0, c.currentTime, 0.6)
    setTimeout(() => { old.stop(); old.out.disconnect() }, 2500)
    current = null
  }
  playing.value = kind
  if (!makers[kind]) return
  const out = gain(c, 0)
  out.connect(master)
  out.gain.setTargetAtTime(1, c.currentTime, 0.8)
  const stopFn = makers[kind](c, out)
  current = { kind, out, stop: stopFn }
}
